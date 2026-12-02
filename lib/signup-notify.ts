import { requestNumber } from "@/lib/signup-sms";
import { AI_RECEPTIONIST as AI, PROMO_CODES, TEAM_MEMBERS, clampTeamMembers, matchPromoCodeWord } from "@/lib/pricing";

/**
 * Extra team members paid for in a booking-plan checkout session (metadata `team_members`).
 * Returns undefined for plans without per-member billing (`website_basic`, `ai_only`) or missing metadata.
 */
export function paidTeamExtrasFromMetadata(metadata?: Record<string, string> | null): number | undefined {
  if (!metadata) return undefined;
  const plan = metadata.plan ?? "";
  if (plan === "website_basic" || plan === "ai_only") return undefined;
  return clampTeamMembers(metadata.team_members ?? 0);
}

/** Total team members covered by a paid booking-plan session (1 included + paid extras), or undefined if N/A. */
export function paidTeamTotalFromMetadata(metadata?: Record<string, string> | null): number | undefined {
  const extra = paidTeamExtrasFromMetadata(metadata);
  return extra === undefined ? undefined : TEAM_MEMBERS.included + extra;
}

/**
 * Turns a paid Stripe Checkout Session into the sign-up record we email to ourselves and send to
 * the tracker (a spreadsheet, through SIGNUP_WEBHOOK_URL). Pure: no network, no env reads.
 * The field names here are the tracker's column names, so keep them stable.
 */
export interface PaidSession {
  id: string;
  created: number;
  livemode: boolean;
  amount_total: number | null;
  currency: string | null;
  customer?: string | { id: string } | null;
  customer_details?: { email?: string | null } | null;
  customer_email?: string | null;
  subscription?: string | { id: string } | null;
  metadata?: Record<string, string> | null;
}

export interface SignupRecord {
  date: string;
  mode: "live" | "test";
  business_name: string;
  business_type: string;
  owner_name: string;
  email: string;
  phone: string;
  sms_opt_in: string;
  city: string;
  address: string;
  ordered: string;
  delivery: string;
  domain: string;
  languages: string;
  instagram: string;
  tax_info: string;
  referrer: string;
  code: string;
  paid_today: string;
  first_monthly_charge: string;
  notes: string;
  stripe_customer: string;
  stripe_subscription: string;
  stripe_session: string;
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? ""));

/** A calendar date in Alberta time, e.g. "2026-11-13". */
function albertaDate(epochSeconds: number): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton", year: "numeric", month: "2-digit", day: "2-digit" })
    .format(new Date(epochSeconds * 1000));
}

/** The same day next month (clamped), as an Alberta "YYYY-MM-DD": the second monthly charge (ADR 0020). */
function albertaNextMonth(epochSeconds: number): string {
  const [y, m, d] = albertaDate(epochSeconds).split("-").map(Number);
  const ny = m === 12 ? y + 1 : y;
  const nm = m === 12 ? 1 : m + 1;
  const last = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return `${ny}-${String(nm).padStart(2, "0")}-${String(Math.min(d, last)).padStart(2, "0")}`;
}

/**
 * What a saved `ordered` text contains, decided without relying on exact product names. The record keeps
 * no plan key, only this display text, and rows saved before the r37 rename use the old names
 * ("Business website", "Business Website + Text Reminders", ...). Case-insensitive, covers old, new, FR and ES.
 */
export function orderedKinds(ordered: string): { website: boolean; ai: boolean; prepaid: boolean } {
  return {
    website: /web\s?site|sitio web|site web/i.test(ordered),
    ai: /receptionist|recepcionista|r[ée]ceptionniste/i.test(ordered),
    prepaid: /months? prepaid/i.test(ordered),
  };
}

export function buildSignupRecord(session: PaidSession): SignupRecord {
  const m = session.metadata ?? {};
  const addons = (m.addons ?? "").split(",").filter(Boolean);
  const website = m.plan !== "ai_only";
  const ai = !website || addons.includes("ai_receptionist");
  const team = Number(m.team_members ?? "0");
  const prepaid = Number(m.prepaid_months ?? "0");

  const ordered = [
    !website ? "" : m.plan === "website_basic" ? "Custom Website" : "Custom Website + Booking",
    website && m.plan !== "website_basic" && team > 0 ? `${team} extra team member${team > 1 ? "s" : ""}` : "",
    ai ? "Custom AI Receptionist" : "",
    !website && addons.includes("ai_booking") ? "Phone bookings with text confirmations" : "",
    ai && addons.includes("ai_premium") ? "Premium AI model" : "",
    m.delivery === "priority" ? "Priority delivery" : "",
    m.domain === "managed" ? "Managed .ca domain" : "",
    prepaid > 0 ? `${prepaid} months prepaid` : "",
  ].filter(Boolean).join(" + ");

  const domain =
    m.domain === "managed" ? `Register for them: ${m.wanted_domain || "(name not given)"}`
    : m.domain === "own" ? `Connect their own: ${m.own_domain || "(not given)"}`
    : website ? "Free bookfront.ca address" : "";

  const trialDays = Number(m.trial_days ?? "");
  return {
    date: albertaDate(session.created),
    mode: session.livemode ? "live" : "test",
    business_name: m.business_name ?? "",
    business_type: m.business_type ?? "",
    owner_name: m.owner_name ?? "",
    email: session.customer_details?.email ?? session.customer_email ?? "",
    phone: m.phone ?? "",
    sms_opt_in: m.sms_opt_in ?? "",
    city: m.city ?? "",
    address: m.address ?? "",
    ordered,
    delivery: m.delivery ?? "",
    domain,
    languages: m.languages ?? "",
    instagram: m.instagram ?? "",
    tax_info: m.tax_info ?? "",
    referrer: m.referrer ?? "",
    code: (m.promo_code ?? "").trim() || (m.christmas === "yes" ? PROMO_CODES.legacyPrepaid : ""),
    paid_today: `${((session.amount_total ?? 0) / 100).toFixed(2)} ${(session.currency ?? "cad").toUpperCase()}`,
    // Since ADR 0021 the checkout records the date (month 13 for a CHRISTMAS prepaid year). Checkouts
    // before 2026-11-17 had a trial; between then and ADR 0021 the first month was paid today.
    first_monthly_charge: /^\d{4}-\d{2}-\d{2}$/.test(m.first_monthly_charge ?? "")
      ? (m.first_monthly_charge as string)
      : Number.isFinite(trialDays) && trialDays > 0 ? albertaDate(session.created + trialDays * 86400) : albertaNextMonth(session.created),
    notes: `${m.notes ?? ""}${m.notes_2 ?? ""}`,
    stripe_customer: idOf(session.customer),
    stripe_subscription: idOf(session.subscription),
    stripe_session: session.id,
  };
}

const LABELS: [keyof SignupRecord, string][] = [
  ["business_name", "Business"],
  ["business_type", "Type"],
  ["owner_name", "Owner"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["sms_opt_in", "Agreed to texts"],
  ["city", "City"],
  ["address", "Address"],
  ["ordered", "Ordered"],
  ["delivery", "Delivery"],
  ["domain", "Web address"],
  ["languages", "Languages"],
  ["instagram", "Instagram"],
  ["tax_info", "Tax number to show"],
  ["referrer", "Referred by"],
  ["code", "Code"],
  ["paid_today", "Paid today"],
  ["first_monthly_charge", "Next monthly charge"],
  ["notes", "Notes"],
  ["stripe_customer", "Stripe customer"],
  ["stripe_subscription", "Stripe subscription"],
];

/** One subject for both emails about a customer (paid, then build details), so the inbox shows them as one conversation. */
export function customerSubject(record: Pick<SignupRecord, "mode" | "business_name" | "email">): string {
  return `${record.mode === "test" ? "[TEST] " : ""}New customer: ${record.business_name || record.email}`;
}

/** How a value reads in an email. The record itself keeps the raw value for the tracker. */
function shown(key: keyof SignupRecord, value: string): string {
  if (key === "business_type") return value.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase());
  if (key === "languages") return value.split(",").map((s) => s.trim()).filter(Boolean).join(", ");
  if (key === "phone") {
    const d = value.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : value;
  }
  return value;
}

/** The sign-up as "Label: value" lines, empty fields left out. */
export function signupLines(record: SignupRecord): string[] {
  return LABELS.filter(([key]) => record[key] !== "").map(([key, label]) => `${label}: ${shown(key, record[key])}`);
}

export function buildSignupEmail(record: SignupRecord): { subject: string; text: string } {
  const test = record.mode === "test" ? "[TEST] " : "";
  const hasAI = orderedKinds(record.ordered).ai;
  const promo = matchPromoCodeWord(record.code);
  const aiMinutesLine = !hasAI
    ? []
    : promo
      ? [`AI minutes: ${AI.baseMinutes} + ${AI.bonusMinutes} bonus with ${record.code.trim() || promo.code} (${AI.baseMinutes + AI.bonusMinutes} min/mo)`]
      : [`AI minutes: ${AI.baseMinutes} min/mo`];
  return {
    subject: customerSubject(record),
    text: [
      `${test}A new customer paid on ${record.date}: ${record.ordered}, ${record.paid_today}.`,
      "Their build details (business type, location, website options, team, hours and services) follow in a second email with this same subject. That one repeats everything below, so it is the one to keep.",
      "",
      `Request number: ${requestNumber(record.stripe_session)}`,
      ...signupLines(record),
      ...aiMinutesLine,
    ].join("\n"),
  };
}
