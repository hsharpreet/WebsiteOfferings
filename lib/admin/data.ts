/**
 * Server-side data aggregator for the /admin portal (WEB-081).
 * Reads Supabase tables (service-role via lib/db.ts) and enriches customers with read-only Stripe summaries.
 * No money moves, no Stripe writes, no database writes.
 */
import { DbError, dbSelect, isDbConfigured } from "@/lib/db";
import { normalisePhone } from "@/lib/sms";
import { requestNumber } from "@/lib/signup-sms";
import {
  albertaDate,
  albertaDateFromIso,
  buildRefundDefaults,
  deriveCustomerStatus,
  inferPlanSpecs,
  isCanceledStripeStatus,
  normalizePlanName,
  parsePaidTodayCad,
  startOfAlbertaMonth,
  stripeDashboardCustomerUrl,
} from "@/lib/admin/normalize";
import {
  configuredStripeMode,
  readStripeCustomerSummary,
  type ReadOnlyStripeClient,
} from "@/lib/admin/stripe";
import type {
  AdminCustomerDetail,
  AdminCustomerSummary,
  AdminInsights,
  AdminOverviewResponse,
  CallListStatsRow,
  DemoBookingRow,
  OnboardingRow,
  SignupRow,
  SmsLogRow,
  SmsOptoutRow,
  StripeCustomerSummary,
  TimelineEvent,
} from "@/lib/admin/types";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const STRIPE_ENRICH_LIMIT = 50;
const STRIPE_BATCH_SIZE = 5;

const round2 = (n: number): number => Math.round(n * 100) / 100;

function isMissingTable(err: unknown): boolean {
  if (!(err instanceof DbError)) return false;
  if (err.status === 404) return true;
  const body = err.body.toLowerCase();
  return body.includes("pgrst205") || body.includes("42p01") || body.includes("could not find the table");
}

async function safeSelect<T>(table: string, query: string): Promise<T[]> {
  try {
    return await dbSelect<T>(table, query);
  } catch (err) {
    if (isMissingTable(err)) return [];
    console.error(`[admin] select ${table} failed`, err);
    return [];
  }
}

async function mapBatched<T, R>(items: T[], batchSize: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out: R[] = [];
  for (let i = 0; i < items.length; i += batchSize) {
    const chunk = items.slice(i, i + batchSize);
    const part = await Promise.all(chunk.map(fn));
    out.push(...part);
  }
  return out;
}

function unenrichedStripe(mode: "live" | "test", customerId?: string | null): StripeCustomerSummary {
  return {
    available: false,
    source: "unconfigured",
    subscriptionStatus: null,
    lastPaymentDate: null,
    lastPaymentAmountCad: null,
    lastPaymentId: null,
    nextChargeDate: null,
    nextChargeAmountCad: null,
    recurringMonthlyCad: null,
    dashboardCustomerUrl: stripeDashboardCustomerUrl(mode, customerId),
    dashboardPaymentUrl: null,
    payments: [],
  };
}

/** Pure builder turning a signup row + onboarding/optout/Stripe data into an AdminCustomerSummary. */
export function buildCustomerSummary(
  row: SignupRow,
  stripe: StripeCustomerSummary,
  onboardingReceived: boolean,
  optedOutPhones: Set<string>,
  now: Date = new Date(),
): AdminCustomerSummary {
  const rec = row.record ?? {};
  const specs = inferPlanSpecs(rec);
  const phone = normalisePhone(rec.phone ?? "") ?? (rec.phone ?? "").trim();
  const smsOptedOut = Boolean(phone && optedOutPhones.has(phone));
  const { status, tone } = deriveCustomerStatus(stripe, onboardingReceived, specs.billingMode === "prepaid_year");
  const paidTodayCad = parsePaidTodayCad(rec.paid_today);

  const canceled = isCanceledStripeStatus(stripe.subscriptionStatus);
  const monthlyEstimateCad = canceled
    ? 0
    : stripe.recurringMonthlyCad !== null && stripe.recurringMonthlyCad > 0
      ? stripe.recurringMonthlyCad
      : specs.monthlyPayableCad;

  const signupDate =
    rec.date && /^\d{4}-\d{2}-\d{2}$/.test(rec.date)
      ? rec.date
      : albertaDateFromIso(row.created_at, now);

  const nextChargeFallback =
    rec.first_monthly_charge && /^\d{4}-\d{2}-\d{2}$/.test(rec.first_monthly_charge)
      ? rec.first_monthly_charge
      : null;

  const enrichedStripe: StripeCustomerSummary = {
    ...stripe,
    nextChargeDate: stripe.nextChargeDate ?? nextChargeFallback,
    nextChargeAmountCad:
      stripe.nextChargeAmountCad ??
      (nextChargeFallback && !canceled
        ? specs.billingMode === "prepaid_year"
          ? specs.monthlyRegularCad
          : specs.monthlyPayableCad
        : null),
  };

  return {
    id: row.id,
    requestNumber: requestNumber(row.stripe_session),
    mode: row.mode === "test" ? "test" : "live",
    ownerName: (rec.owner_name ?? "").trim(),
    businessName: (row.business_name || rec.business_name || "").trim() || "(Unnamed business)",
    email: (row.email || rec.email || "").trim(),
    phone: (rec.phone ?? "").trim(),
    planDisplay: normalizePlanName(rec.ordered),
    code: (rec.code ?? "").trim(),
    billingMode: specs.billingMode,
    status,
    statusTone: tone,
    signupDate,
    createdAt: row.created_at,
    paidTodayCad,
    monthlyEstimateCad: round2(monthlyEstimateCad),
    includedTextsMonthly: canceled ? 0 : specs.includedTextsMonthly,
    includedMinutesMonthly: canceled ? 0 : specs.includedMinutesMonthly,
    prepaidMonths: specs.prepaidMonths,
    onboardingReceived,
    smsOptIn: rec.sms_opt_in === "yes",
    smsOptedOut,
    stripe: enrichedStripe,
  };
}

/** Pure insights aggregator across customers, SMS log, demo bookings, and call list. */
export function buildAdminInsights(args: {
  customers: AdminCustomerSummary[];
  smsThisMonth: SmsLogRow[];
  demoBookings: DemoBookingRow[];
  callList: CallListStatsRow[];
  callAttemptsCount: number;
  stripeMode: "live" | "test" | null;
  now?: Date;
}): AdminInsights {
  const now = args.now ?? new Date();
  const monthStart = startOfAlbertaMonth(now);
  const weekStartMs = now.getTime() - 7 * 86_400_000;
  const nowMs = now.getTime();
  const monthPrefix = albertaDate(now).slice(0, 7); // YYYY-MM

  const liveCustomers = args.customers.filter((c) => c.mode === "live");
  const testSignupsTotal = args.customers.length - liveCustomers.length;

  const signupsThisWeek = liveCustomers.filter((c) => new Date(c.createdAt).getTime() >= weekStartMs).length;
  const signupsThisMonth = liveCustomers.filter(
    (c) => c.signupDate.startsWith(monthPrefix) || new Date(c.createdAt) >= monthStart,
  ).length;

  const activeCustomersList = liveCustomers.filter((c) => c.statusTone !== "canceled");
  const mrrEstimateCad = round2(activeCustomersList.reduce((sum, c) => sum + c.monthlyEstimateCad, 0));
  const textsIncludedThisMonth = activeCustomersList.reduce((sum, c) => sum + c.includedTextsMonthly, 0);

  const textsSentThisMonth = args.smsThisMonth.filter(
    (row) => row.ok && !row.kind.startsWith("inbound_"),
  ).length;

  const nonCancelledDemos = args.demoBookings.filter((b) => b.status !== "cancelled");
  const demoBookingsThisMonth = nonCancelledDemos.filter((b) => new Date(b.created_at) >= monthStart).length;
  const demoBookingsUpcoming = nonCancelledDemos.filter((b) => new Date(b.starts_at).getTime() >= nowMs).length;

  const leadsCalled = args.callList.filter((l) => l.last_called_at !== null || l.status !== "new").length;

  return {
    signupsThisWeek,
    signupsThisMonth,
    signupsTotal: liveCustomers.length,
    testSignupsTotal,
    mrrEstimateCad,
    activeCustomers: activeCustomersList.length,
    textsSentThisMonth,
    textsIncludedThisMonth,
    demoBookingsThisMonth,
    demoBookingsUpcoming,
    demoBookingsTotal: nonCancelledDemos.length,
    leadsCalled,
    leadsTotal: args.callList.length,
    callAttemptsTotal: args.callAttemptsCount,
    stripeConfigured: args.stripeMode !== null,
    stripeMode: args.stripeMode,
  };
}

/** Pure chronological timeline builder for one customer (newest first). */
export function buildCustomerTimeline(args: {
  row: SignupRow;
  summary: AdminCustomerSummary;
  onboardings: OnboardingRow[];
  smsRows: SmsLogRow[];
  optouts: SmsOptoutRow[];
}): TimelineEvent[] {
  const { row, summary, onboardings, smsRows, optouts } = args;
  const rec = row.record ?? {};
  const events: TimelineEvent[] = [];

  const billingLabel = summary.billingMode === "prepaid_year" ? "Prepaid year" : "Monthly";
  events.push({
    id: `order:${row.id}`,
    at: row.created_at,
    kind: "order",
    title: `Signed up (${summary.requestNumber})`,
    detail: `${summary.planDisplay} · ${billingLabel}${summary.code ? ` · Code: ${summary.code}` : ""}`,
    meta: rec.paid_today ? `Paid today: ${rec.paid_today}` : undefined,
    ok: true,
    url: summary.stripe.dashboardCustomerUrl ?? undefined,
  });

  for (const ob of onboardings) {
    const details = ob.details ?? {};
    const team = Array.isArray(details.team) ? details.team.length : 0;
    const services = Array.isArray(details.services) ? details.services.length : 0;
    const bits = [
      team > 0 ? `${team} team member${team === 1 ? "" : "s"}` : "",
      services > 0 ? `${services} service${services === 1 ? "" : "s"}` : "",
      typeof details.city === "string" && details.city ? details.city : "",
    ].filter(Boolean);
    events.push({
      id: `onboarding:${ob.id}`,
      at: ob.created_at,
      kind: "onboarding",
      title: "Build details submitted (/onboarding)",
      detail: bits.length > 0 ? bits.join(" · ") : "Business details received",
      ok: true,
    });
  }

  if (summary.stripe.payments.length > 0) {
    for (const p of summary.stripe.payments) {
      events.push({
        id: `payment:${p.id}`,
        at: p.date,
        kind: "payment",
        title: `Stripe payment · $${p.amountCad.toFixed(2)} ${p.currency}`,
        detail: `${p.description} (${p.status.replace(/_/g, " ")})`,
        meta: p.id,
        ok: p.status === "succeeded",
        url: p.dashboardUrl,
      });
    }
  } else if (summary.paidTodayCad > 0) {
    events.push({
      id: `payment-record:${row.id}`,
      at: row.created_at,
      kind: "payment",
      title: `Checkout payment · $${summary.paidTodayCad.toFixed(2)} CAD`,
      detail:
        summary.stripe.source === "skipped_mode"
          ? "Recorded at sign-up (Stripe key is in the other mode)"
          : "Recorded at sign-up (live Stripe lookup unavailable)",
      meta: row.stripe_session,
      ok: true,
      url: summary.stripe.dashboardCustomerUrl ?? undefined,
    });
  }

  for (const sms of smsRows) {
    const providerLabel = (sms.provider || "twilio").toUpperCase();
    if (sms.kind === "inbound_stop") {
      events.push({
        id: `sms:${sms.id}`,
        at: sms.created_at,
        kind: "opt_out",
        title: `Texted STOP (${providerLabel})`,
        detail: sms.body,
        meta: sms.twilio_sid ?? undefined,
        ok: true,
      });
    } else if (sms.kind === "inbound_start") {
      events.push({
        id: `sms:${sms.id}`,
        at: sms.created_at,
        kind: "opt_in",
        title: `Texted START (${providerLabel})`,
        detail: sms.body,
        meta: sms.twilio_sid ?? undefined,
        ok: true,
      });
    } else if (sms.kind.startsWith("inbound_")) {
      const label = sms.kind === "inbound_help" ? "Texted HELP" : "Reply received";
      events.push({
        id: `sms:${sms.id}`,
        at: sms.created_at,
        kind: "sms_in",
        title: `${label} (${providerLabel})`,
        detail: sms.body,
        meta: sms.twilio_sid ?? undefined,
        ok: true,
      });
    } else {
      const kindLabel = sms.kind.replace(/_/g, " ");
      events.push({
        id: `sms:${sms.id}`,
        at: sms.created_at,
        kind: "sms_out",
        title: sms.ok ? `Text sent · ${kindLabel} (${providerLabel})` : `Text failed · ${kindLabel} (${providerLabel})`,
        detail: sms.body,
        meta: sms.error ? `Error: ${sms.error}` : sms.twilio_sid ?? undefined,
        ok: sms.ok,
      });
    }
  }

  for (const opt of optouts) {
    events.push({
      id: `optout:${opt.phone}:${opt.created_at}`,
      at: opt.created_at,
      kind: "opt_out",
      title: "Opted out of SMS (sms_optouts)",
      detail: `${opt.phone} is blocked from automated texts until they reply START.`,
      ok: true,
    });
  }

  return events.sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime());
}

/** Loads the full /admin overview (insights + customers list). */
export async function loadAdminOverview(
  now: Date = new Date(),
  stripeClient?: ReadOnlyStripeClient,
): Promise<AdminOverviewResponse> {
  const stripeMode = configuredStripeMode();
  if (!isDbConfigured()) {
    return {
      insights: buildAdminInsights({
        customers: [],
        smsThisMonth: [],
        demoBookings: [],
        callList: [],
        callAttemptsCount: 0,
        stripeMode,
        now,
      }),
      customers: [],
      generatedAt: now.toISOString(),
    };
  }

  const monthStartIso = encodeURIComponent(startOfAlbertaMonth(now).toISOString());

  const [signups, onboardings, smsThisMonth, optouts, demoBookings, callList, callAttempts] = await Promise.all([
    safeSelect<SignupRow>("signups", "select=id,stripe_session,mode,business_name,email,record,created_at&order=created_at.desc&limit=200"),
    safeSelect<OnboardingRow>("onboarding_details", "select=id,stripe_session,business_name,email,created_at&limit=500"),
    safeSelect<SmsLogRow>("sms_log", `created_at=gte.${monthStartIso}&select=id,booking_id,kind,to_phone,body,provider,twilio_sid,ok,error,created_at&limit=5000`),
    safeSelect<SmsOptoutRow>("sms_optouts", "select=phone,created_at&limit=1000"),
    safeSelect<DemoBookingRow>("demo_bookings", "select=id,name,phone,email,starts_at,status,appointment_type,created_at&limit=1000"),
    safeSelect<CallListStatsRow>("call_list", "select=id,status,last_called_at&limit=2000"),
    safeSelect<{ id: string }>("call_attempts", "select=id&limit=5000"),
  ]);

  const onboardingSessions = new Set(onboardings.map((o) => o.stripe_session).filter(Boolean));
  const onboardingEmails = new Set(onboardings.map((o) => o.email.trim().toLowerCase()).filter(Boolean));
  const optedOutPhones = new Set(optouts.map((o) => normalisePhone(o.phone) ?? o.phone));

  const toEnrich = signups.slice(0, STRIPE_ENRICH_LIMIT);
  const rest = signups.slice(STRIPE_ENRICH_LIMIT);

  const enrichedSummaries = await mapBatched(toEnrich, STRIPE_BATCH_SIZE, async (row) => {
    const rec = row.record ?? {};
    const stripe = await readStripeCustomerSummary({
      mode: row.mode === "test" ? "test" : "live",
      customerId: rec.stripe_customer,
      subscriptionId: rec.stripe_subscription,
      paymentLimit: 3,
      client: stripeClient,
    });
    const hasOnboarding =
      onboardingSessions.has(row.stripe_session) ||
      Boolean(row.email && onboardingEmails.has(row.email.trim().toLowerCase()));
    return buildCustomerSummary(row, stripe, hasOnboarding, optedOutPhones, now);
  });

  const restSummaries = rest.map((row) => {
    const rec = row.record ?? {};
    const hasOnboarding =
      onboardingSessions.has(row.stripe_session) ||
      Boolean(row.email && onboardingEmails.has(row.email.trim().toLowerCase()));
    return buildCustomerSummary(
      row,
      unenrichedStripe(row.mode === "test" ? "test" : "live", rec.stripe_customer),
      hasOnboarding,
      optedOutPhones,
      now,
    );
  });

  const customers = [...enrichedSummaries, ...restSummaries];
  const insights = buildAdminInsights({
    customers,
    smsThisMonth,
    demoBookings,
    callList,
    callAttemptsCount: callAttempts.length,
    stripeMode,
    now,
  });

  return {
    insights,
    customers,
    generatedAt: now.toISOString(),
  };
}

/** Loads one customer's full detail view, timeline, and pre-filled refund calculator inputs. */
export async function loadAdminCustomerDetail(
  id: string,
  now: Date = new Date(),
  stripeClient?: ReadOnlyStripeClient,
): Promise<AdminCustomerDetail | null> {
  if (!UUID_RE.test(id) || !isDbConfigured()) return null;

  const rows = await safeSelect<SignupRow>(
    "signups",
    `id=eq.${encodeURIComponent(id)}&select=id,stripe_session,mode,business_name,email,record,created_at&limit=1`,
  );
  const row = rows[0];
  if (!row) return null;

  const rec = row.record ?? {};
  const phone = normalisePhone(rec.phone ?? "");
  const enc = encodeURIComponent;

  const [onboardingsBySession, onboardingsByEmail, smsRows, optouts, stripe] = await Promise.all([
    row.stripe_session
      ? safeSelect<OnboardingRow>(
          "onboarding_details",
          `stripe_session=eq.${enc(row.stripe_session)}&select=id,stripe_session,business_name,email,details,created_at&order=created_at.desc&limit=10`,
        )
      : Promise.resolve([] as OnboardingRow[]),
    row.email
      ? safeSelect<OnboardingRow>(
          "onboarding_details",
          `email=ilike.${enc(row.email)}&select=id,stripe_session,business_name,email,details,created_at&order=created_at.desc&limit=10`,
        )
      : Promise.resolve([] as OnboardingRow[]),
    phone
      ? safeSelect<SmsLogRow>(
          "sms_log",
          `to_phone=eq.${enc(phone)}&select=id,booking_id,kind,to_phone,body,provider,twilio_sid,ok,error,created_at&order=created_at.desc&limit=200`,
        )
      : Promise.resolve([] as SmsLogRow[]),
    phone
      ? safeSelect<SmsOptoutRow>("sms_optouts", `phone=eq.${enc(phone)}&select=phone,created_at&limit=5`)
      : Promise.resolve([] as SmsOptoutRow[]),
    readStripeCustomerSummary({
      mode: row.mode === "test" ? "test" : "live",
      customerId: rec.stripe_customer,
      subscriptionId: rec.stripe_subscription,
      paymentLimit: 20,
      client: stripeClient,
    }),
  ]);

  const seenOb = new Set<string>();
  const onboardings: OnboardingRow[] = [];
  for (const ob of [...onboardingsBySession, ...onboardingsByEmail]) {
    if (!seenOb.has(ob.id)) {
      seenOb.add(ob.id);
      onboardings.push(ob);
    }
  }

  const optedOutPhones = new Set(optouts.map((o) => normalisePhone(o.phone) ?? o.phone));
  const summary = buildCustomerSummary(row, stripe, onboardings.length > 0, optedOutPhones, now);
  const monthStart = startOfAlbertaMonth(now);
  const textsSentThisMonth = smsRows.filter(
    (s) => s.ok && !s.kind.startsWith("inbound_") && new Date(s.created_at) >= monthStart,
  ).length;

  const timeline = buildCustomerTimeline({
    row,
    summary,
    onboardings,
    smsRows,
    optouts,
  });

  const refundDefaults = buildRefundDefaults(row.record, row.created_at, textsSentThisMonth, now);
  const stripeDashboardRefundUrl = stripe.dashboardPaymentUrl ?? stripe.dashboardCustomerUrl;

  return {
    customer: summary,
    record: rec,
    refundDefaults,
    textsSentThisMonth,
    timeline,
    stripeDashboardRefundUrl,
  };
}
