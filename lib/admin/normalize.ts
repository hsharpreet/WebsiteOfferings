/**
 * Pure normalization and pricing-inference helpers for the admin portal (WEB-081).
 * Keeps old pre-r37 signup rows mapped to canonical PLAN_NAMES, parses CAD amounts,
 * computes Alberta calendar boundaries, and builds default RefundInput values.
 */
import {
  CHRISTMAS_PREPAID_MONTHS,
  PLAN_NAMES,
  computeQuote,
  matchPromoCodeWord,
  type Plan,
  type PromoCodeId,
} from "@/lib/pricing";
import { orderedKinds, type SignupRecord } from "@/lib/signup-notify";
import type { RefundInput } from "@/lib/admin/refund";
import type { CustomerStatusTone, StripeCustomerSummary } from "@/lib/admin/types";

const ALBERTA_ZONE = "America/Edmonton";

const round2 = (n: number): number => Math.round(n * 100) / 100;

/** Calendar date in Alberta time as YYYY-MM-DD. */
export function albertaDate(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ALBERTA_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** Parses an ISO string into an Alberta YYYY-MM-DD date, falling back to today's date if invalid. */
export function albertaDateFromIso(iso: string, fallback: Date = new Date()): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? albertaDate(fallback) : albertaDate(d);
}

/** First instant (UTC Date) of the current Alberta calendar month. */
export function startOfAlbertaMonth(now: Date = new Date()): Date {
  const [y, m] = albertaDate(now).split("-").map(Number);
  // Conservative UTC start: 00:00 America/Edmonton is UTC-6 or UTC-7, so YYYY-MM-01T06:00:00Z / 07:00:00Z.
  // Use Intl offset detection cleanly via Date comparison.
  const approx = new Date(Date.UTC(y, m - 1, 1, 7, 0, 0));
  const check = albertaDate(approx);
  if (check === `${y}-${String(m).padStart(2, "0")}-01`) {
    // Step back 1 hour if still day 1 (UTC-6 / MDT or permanent CST)
    const earlier = new Date(approx.getTime() - 3_600_000);
    return albertaDate(earlier) === check ? earlier : approx;
  }
  return approx;
}

/**
 * Normalizes any saved `record.ordered` string (including pre-r37 names like
 * "Business website" or "Business Website + Text Reminders") to the canonical PLAN_NAMES.
 */
export function normalizePlanName(ordered: string | undefined | null): string {
  const raw = (ordered ?? "").trim();
  if (!raw) return PLAN_NAMES.booking;

  const parts = raw.split(/\s*\+\s*/).map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const lower = part.toLowerCase();

    // Handle legacy "Business Website + Text Reminders" split across two "+" tokens
    if (
      (lower === "business website" || lower === "website" || lower === "simple website") &&
      parts[i + 1] &&
      /booking|text reminder|r[ée]servation|reserva/i.test(parts[i + 1])
    ) {
      out.push(PLAN_NAMES.booking);
      i += 1;
      continue;
    }

    if (/^custom website\s*\+\s*booking$/i.test(part) || /website.*booking|booking website|text reminders/i.test(lower)) {
      out.push(PLAN_NAMES.booking);
      continue;
    }
    if (/^(custom website|business website|simple website|website only|website)$/i.test(part)) {
      out.push(PLAN_NAMES.basic);
      continue;
    }
    if (/^(custom\s+)?ai\s+receptionist$/i.test(part)) {
      out.push(PLAN_NAMES.ai);
      continue;
    }
    out.push(part);
  }

  return [...new Set(out)].join(" + ");
}

/** Parses "1024.00 CAD" or "$550.00" into a finite CAD number (0 on failure). */
export function parsePaidTodayCad(paidToday: string | undefined | null): number {
  if (!paidToday) return 0;
  const cleaned = paidToday.replace(/,/g, "");
  const m = /(\d+(?:\.\d+)?)/.exec(cleaned);
  if (!m) return 0;
  const n = Number(m[1]);
  return Number.isFinite(n) ? round2(n) : 0;
}

export interface InferredPlanSpecs {
  plan: Plan;
  hasAi: boolean;
  teamMembers: number;
  priority: boolean;
  managedDomain: boolean;
  christmas: boolean;
  promoCode: PromoCodeId | null;
  billingMode: "monthly" | "prepaid_year";
  prepaidMonths: number;
  setupPaidCad: number;
  priorityPaidCad: number;
  prepaidPaidCad: number;
  monthlyRegularCad: number;
  monthlyPayableCad: number;
  includedTextsMonthly: number;
  includedMinutesMonthly: number;
}

/**
 * Infers structured plan pricing and allowances from a saved `SignupRecord`.
 * Uses `computeQuote()` from `lib/pricing.ts` as the single source of truth.
 */
export function inferPlanSpecs(record: Partial<SignupRecord> | null | undefined): InferredPlanSpecs {
  const ordered = record?.ordered ?? "";
  const normalized = normalizePlanName(ordered);
  const kinds = orderedKinds(ordered);
  const hasBooking =
    /booking|text reminder|r[ée]servation|reserva/i.test(ordered) ||
    normalized.includes(PLAN_NAMES.booking);

  const plan: Plan = !kinds.website && kinds.ai
    ? "ai_only"
    : hasBooking
      ? "website"
      : "website_basic";

  const hasAi = plan === "ai_only" || kinds.ai;
  const teamMatch = /(\d+)\s+extra\s+team\s+member/i.exec(ordered);
  const teamMembers = plan === "website" && teamMatch ? Number(teamMatch[1]) || 0 : 0;
  const priority = (record?.delivery ?? "").toLowerCase() === "priority" || /priority/i.test(ordered);
  const managedDomain =
    /^register for them/i.test(record?.domain ?? "") || /managed\s+\.ca\s+domain/i.test(ordered);
  const promo = matchPromoCodeWord(record?.code ?? "");
  const christmas = promo !== null;
  const prepaidMatch = /(\d+)\s+months?\s+prepaid/i.exec(ordered);
  const isPrepaidYear = Boolean(prepaidMatch && Number(prepaidMatch[1]) > 1) || Boolean(promo?.prepaid);
  const billingMode: "monthly" | "prepaid_year" = isPrepaidYear ? "prepaid_year" : "monthly";

  const prepaidMonths = prepaidMatch
    ? Math.max(1, Number(prepaidMatch[1]) || 1)
    : promo?.prepaid
      ? CHRISTMAS_PREPAID_MONTHS
      : promo?.kind === "monthly_50"
        ? 0
        : 1;

  const quote = computeQuote({
    plan,
    addons: hasAi && plan !== "ai_only" ? ["ai_receptionist"] : [],
    delivery: priority ? "priority" : "standard",
    domain: managedDomain ? "managed" : "subdomain",
    teamMembers,
    code: promo?.code ?? "",
    now: 0, // Evaluate code rates deterministically for historical orders
  });

  const priorityLine = quote.allDueNowLines.find((l) => l.key === "priority");
  const priorityPaidCad = priorityLine ? priorityLine.payable : 0;
  const setupPaidCad = round2(Math.max(0, quote.dueNowPayable - priorityPaidCad));
  // For monthly_50 (prepaidMonths === 0), month 1 is still paid today (refundable within 7 days, not prorated after 7 days).
  const prepaidPaidCad = round2(quote.monthlyPayable * (prepaidMonths > 0 ? prepaidMonths : 1));

  return {
    plan,
    hasAi,
    teamMembers,
    priority,
    managedDomain,
    christmas,
    promoCode: promo?.code ?? null,
    billingMode,
    prepaidMonths,
    setupPaidCad,
    priorityPaidCad,
    prepaidPaidCad,
    monthlyRegularCad: quote.monthlyLater,
    monthlyPayableCad: quote.monthlyPayable,
    includedTextsMonthly: quote.textsMonthly,
    includedMinutesMonthly: quote.aiMinutesMonthly,
  };
}

/** Builds pre-filled RefundInput for a customer row, defaulting cancelDate to today in Alberta. */
export function buildRefundDefaults(
  record: Partial<SignupRecord> | null | undefined,
  createdAt: string,
  textsSentThisMonth: number,
  now: Date = new Date(),
): RefundInput {
  const specs = inferPlanSpecs(record);
  const orderDate =
    record?.date && /^\d{4}-\d{2}-\d{2}$/.test(record.date)
      ? record.date
      : albertaDateFromIso(createdAt, now);
  const today = albertaDate(now);
  const cancelDate = today >= orderDate ? today : orderDate;

  // If the actual Stripe charge is recorded and differs slightly (e.g. older price list),
  // keep setup/priority and reconcile prepaidPaidCad against paid_today when sensible.
  const paidToday = parsePaidTodayCad(record?.paid_today);
  let setupPaid = specs.setupPaidCad;
  let priorityPaid = specs.priorityPaidCad;
  let prepaidPaid = specs.prepaidPaidCad;

  if (paidToday > 0 && Math.abs(paidToday - (setupPaid + priorityPaid + prepaidPaid)) > 1) {
    const remaining = round2(paidToday - setupPaid - priorityPaid);
    if (remaining >= 0) {
      prepaidPaid = remaining;
    } else {
      setupPaid = round2(Math.min(paidToday, setupPaid));
      priorityPaid = round2(Math.max(0, Math.min(paidToday - setupPaid, priorityPaid)));
      prepaidPaid = round2(Math.max(0, paidToday - setupPaid - priorityPaid));
    }
  }

  return {
    orderDate,
    cancelDate,
    periodStartDate: orderDate,
    setupPaid,
    priorityPaid,
    priorityWorkStarted: true,
    prepaidPaid,
    prepaidMonths: specs.prepaidMonths,
    aiMinutesUsed: 0,
    textsUsed: Math.max(0, textsSentThisMonth),
    includedMinutesMonthly: specs.includedMinutesMonthly,
    includedTextsMonthly: specs.includedTextsMonthly,
    managedDomain: specs.managedDomain,
  };
}

/** Maps Stripe subscription status + local onboarding presence into a clean badge label and tone. */
export function deriveCustomerStatus(
  stripe: Pick<StripeCustomerSummary, "subscriptionStatus">,
  onboardingReceived: boolean,
  christmas: boolean,
): { status: string; tone: CustomerStatusTone } {
  const sub = stripe.subscriptionStatus;
  if (sub === "active") return { status: "Active", tone: "active" };
  if (sub === "trialing") {
    return { status: christmas ? "Active (prepaid year)" : "Trialing", tone: "active" };
  }
  if (sub === "past_due" || sub === "unpaid") return { status: "Payment overdue", tone: "warning" };
  if (sub === "canceled" || sub === "incomplete_expired") return { status: "Cancelled", tone: "canceled" };
  if (sub === "paused") return { status: "Paused", tone: "warning" };
  if (sub === "incomplete") return { status: "Incomplete", tone: "warning" };
  return onboardingReceived
    ? { status: "Paid · details received", tone: "active" }
    : { status: "Paid · awaiting details", tone: "pending" };
}

/** Stripe Dashboard base URL for live vs test mode. */
export function stripeDashboardBase(mode: "live" | "test"): string {
  return mode === "test" ? "https://dashboard.stripe.com/test" : "https://dashboard.stripe.com";
}

/** Safe external Stripe Dashboard link for a customer or specific payment/charge. */
export function stripeDashboardCustomerUrl(mode: "live" | "test", customerId?: string | null): string | null {
  const id = (customerId ?? "").trim();
  if (!/^cus_[A-Za-z0-9]+$/.test(id)) return null;
  return `${stripeDashboardBase(mode)}/customers/${id}`;
}

export function stripeDashboardPaymentUrl(mode: "live" | "test", paymentId?: string | null): string | null {
  const id = (paymentId ?? "").trim();
  if (!/^(pi|ch|py)_[A-Za-z0-9]+$/.test(id)) return null;
  return `${stripeDashboardBase(mode)}/payments/${id}`;
}

/** True for Stripe statuses that should be excluded from active MRR estimates. */
export function isCanceledStripeStatus(status: string | null | undefined): boolean {
  return status === "canceled" || status === "unpaid" || status === "incomplete_expired";
}
