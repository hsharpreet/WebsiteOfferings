/**
 * One `intake.json` per client: what the customer sent after paying (OnboardingDetails) plus the
 * gap fields from docs/playbook/INTAKE.md (logo, photos, palette, phone, closed dates, booking
 * rules, tagline, reviews, Cal.com link, text sender). Pure: no network, no env reads.
 * `parseIntake` takes untrusted JSON, trims, caps, drops bad values and fills defaults, and
 * returns what is still missing so Harry can ask for it.
 */

import { cleanOnboarding, onboardingProblems, type OnboardingDetails } from "@/lib/onboarding-details";
import { isPaletteId, type PaletteId } from "./palettes";
import { cleanGoogleReviewUrl } from "./review-url";

export type Plan = "website" | "booking" | "ai";
const PLANS = new Set<Plan>(["website", "booking", "ai"]);

export interface IntakeReview {
  name: string;
  text: string;
  rating: number;
}

export interface BookingRules {
  /** Minutes between clients. */
  bufferMin: number;
  /** How many days ahead a client can book. */
  maxDaysAhead: number;
  /** Shortest notice for a new booking, in hours. */
  minNoticeHours: number;
  /** Cancel or reschedule notice, in hours (default 4). */
  cancelNoticeHours: number;
  walkInsWelcome: boolean;
  /** Clients pay in the shop by default; we take no card data. */
  payOnline: boolean;
}

export interface ClientIntake extends OnboardingDetails {
  /** URL slug, `a-z`, `0-9` and hyphens. Derived from the business name when blank. */
  slug: string;
  plan: Plan;
  /** Short form for the logo line. Falls back to the business name. */
  wordmark: string;
  /** Public phone customers call; AI plan: also the forward-to number. */
  phone: string;
  /** `phone` as E.164 (+1 default for 10 digits), or "" when it cannot be read. */
  phoneE164: string;
  facebook: string;
  googleBusiness: string;
  existingSite: string;
  /** Service name (lower case) -> one-line description. */
  serviceBlurbs: Record<string, string>;
  /** Team member name (lower case) -> role. */
  roles: Record<string, string>;
  /** ISO local dates (YYYY-MM-DD) the shop is closed. */
  closedDates: string[];
  booking: BookingRules;
  /** Path under public/clients/<slug>/, or "" for a text wordmark. */
  logo: string;
  photos: string[];
  palette: PaletteId | "";
  /** Brand colour (hex) the client gave, if any; checked for contrast before use. */
  brandColour: string;
  feelWords: string[];
  tagline: string;
  reviews: IntakeReview[];
  /** The client's Cal.com event link (B and AI plans). */
  bookingUrl: string;
  /** Name shown as the sender of booking texts. */
  smsSenderName: string;
  /** Google review link (https), or "" for no after-visit review text. */
  googleReviewUrl: string;
  /** Written yes to texting their clients from a number in the shop's name. */
  smsConsent: boolean;
  /** Google Calendar to sync to, or "" for our calendar view. */
  calendarEmail: string;
  /** AI plan: number to forward to when the AI cannot help; "" = take a message. */
  aiForwardNumber: string;
  /** AI plan: after hours. Default is to say closed and still book (D-011). */
  afterHours: "closed-and-book" | "message" | "forward";
  /** Own domain: who holds the registrar login, and may we change DNS. */
  dnsHolder: string;
  dnsConsent: boolean;
}

export interface ParsedIntake {
  intake: ClientIntake;
  /** What is still missing for the chosen plan, in plain words. Empty when ready to build. */
  problems: string[];
}

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const obj = (v: unknown): Record<string, unknown> => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const num = (v: unknown, min: number, max: number, fallback: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const isRealDate = (d: string) => ISO_DATE.test(d) && new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) === d;

/** "Royal Fades & Co." -> "royal-fades-co" (accents folded, so Café -> cafe). */
export function slugify(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

/** "(403) 555-0123" -> "+14035550123"; "" when it is not a readable North American or +E.164 number. */
export function toE164(raw: string): string {
  const s = raw.trim();
  const digits = s.replace(/\D/g, "");
  if (s.startsWith("+")) return digits.length >= 8 && digits.length <= 15 ? `+${digits}` : "";
  if (digits.length === 10) return `+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `+${digits}`;
  return "";
}

function strings(raw: unknown, max: number, count: number): string[] {
  return Array.isArray(raw) ? [...new Set(raw.map((v) => text(v, max)).filter(Boolean))].slice(0, count) : [];
}

function stringMap(raw: unknown, maxValue: number, count: number): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(obj(raw)).slice(0, count)) {
    const key = text(k, 80).toLowerCase();
    const val = text(v, maxValue);
    if (key && val) out[key] = val;
  }
  return out;
}

function url(raw: unknown): string {
  const s = text(raw, 300);
  return /^https?:\/\/\S+$/i.test(s) ? s : "";
}

function cleanReviews(raw: unknown): IntakeReview[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, 12)
    .map((r) => {
      const o = obj(r);
      return { name: text(o.name, 80), text: text(o.text, 500), rating: Math.round(num(o.rating, 1, 5, 5)) };
    })
    .filter((r) => r.name !== "" && r.text !== "");
}

/** Normalises untrusted intake JSON and lists what is still missing for the plan. */
export function parseIntake(raw: unknown): ParsedIntake {
  const o = obj(raw);
  const base = cleanOnboarding(raw);

  const plan: Plan = PLANS.has(o.plan as Plan) ? (o.plan as Plan) : "website";
  const rawSlug = text(o.slug, 60).toLowerCase();
  const slug = SLUG.test(rawSlug) ? rawSlug : slugify(base.businessName);
  const phone = text(o.phone, 40);
  const rules = obj(o.booking);
  const palette = isPaletteId(o.palette) ? o.palette : "";
  const brandColour = HEX.test(text(o.brandColour, 7)) ? text(o.brandColour, 7) : "";
  const afterHours = ["closed-and-book", "message", "forward"].includes(o.afterHours as string)
    ? (o.afterHours as ClientIntake["afterHours"])
    : "closed-and-book";
  const photos = strings(o.photos, 200, 8).filter((p) => !p.includes("..") && !/^[a-z]+:/i.test(p));
  const logo = text(o.logo, 200);
  const calendarEmail = text(o.calendarEmail, 200);
  const forward = text(o.aiForwardNumber, 40);

  const intake: ClientIntake = {
    ...base,
    slug,
    plan,
    wordmark: text(o.wordmark, 40) || base.businessName,
    phone,
    phoneE164: toE164(phone),
    facebook: url(o.facebook),
    googleBusiness: url(o.googleBusiness),
    existingSite: url(o.existingSite),
    serviceBlurbs: stringMap(o.serviceBlurbs, 200, 40),
    roles: stringMap(o.roles, 60, 12),
    closedDates: [...new Set(Array.isArray(o.closedDates) ? o.closedDates.map((d) => text(d, 10)).filter((d) => isRealDate(d)) : [])].sort(),
    booking: {
      bufferMin: Math.round(num(rules.bufferMin, 0, 120, 0)),
      maxDaysAhead: Math.round(num(rules.maxDaysAhead, 1, 365, 60)),
      minNoticeHours: Math.round(num(rules.minNoticeHours, 0, 168, 2)),
      cancelNoticeHours: Math.round(num(rules.cancelNoticeHours, 0, 168, 4)),
      walkInsWelcome: bool(rules.walkInsWelcome, false),
      payOnline: bool(rules.payOnline, false),
    },
    logo: logo.includes("..") || /^[a-z]+:/i.test(logo) ? "" : logo,
    photos,
    palette,
    brandColour,
    feelWords: strings(o.feelWords, 30, 3),
    tagline: text(o.tagline, 120),
    reviews: cleanReviews(o.reviews),
    bookingUrl: url(o.bookingUrl),
    smsSenderName: text(o.smsSenderName, 30),
    googleReviewUrl: cleanGoogleReviewUrl(o.googleReviewUrl),
    smsConsent: bool(o.smsConsent, false),
    calendarEmail: EMAIL.test(calendarEmail) ? calendarEmail : "",
    aiForwardNumber: toE164(forward) ? forward : "",
    afterHours,
    dnsHolder: text(o.dnsHolder, 120),
    dnsConsent: bool(o.dnsConsent, false),
  };

  const problems = onboardingProblems(base);
  if (intake.slug === "") problems.push("Add a business name so a web address can be made.");
  if (intake.phoneE164 === "") problems.push("Add the public phone number customers call.");
  if (intake.palette === "" && intake.brandColour === "") problems.push("Pick a colour combo or give a brand colour.");
  if (text(o.googleReviewUrl, 1) !== "" && intake.googleReviewUrl === "") {
    problems.push("Fix the Google review link: it must be a full https:// address.");
  }
  if (plan !== "website") {
    if (intake.bookingUrl === "") problems.push("Add the Cal.com booking link for this client.");
    if (!intake.smsConsent) problems.push("Get a yes to texting clients from a number in the shop's name.");
    if (intake.smsSenderName === "") problems.push("Add the name to show on booking texts.");
  }
  if (plan === "ai" && intake.afterHours === "forward" && intake.aiForwardNumber === "") problems.push("Add the number to forward to when the AI cannot help.");
  if (base.domainPreference === "own" && !intake.dnsConsent) problems.push("Confirm who holds the domain login and that we may change DNS.");

  return { intake, problems };
}
