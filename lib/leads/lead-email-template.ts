/**
 * Editable wording of the /leads info email (E3). Pure (no database), safe in client components.
 * Only these nine fields can be edited from HQ Control. The prices line, contact line, unsubscribe
 * line and footer stay fixed in code (info-email.ts, lib/email.ts).
 * Placeholders: {business}, {city}, {category}; reviewLine may also use {rating} and {reviews}.
 */
import { AI_RECEPTIONIST } from "@/lib/pricing";

export const LEAD_EMAIL_TEMPLATE_KEYS = [
  "subjectWebsite",
  "subjectAi",
  "subjectBoth",
  "intro",
  "reviewLine",
  "generalLine",
  "websiteBlock",
  "aiBlock",
  "closing",
] as const;
export type LeadEmailTemplateKey = (typeof LEAD_EMAIL_TEMPLATE_KEYS)[number];
export type LeadEmailTemplateFields = Record<LeadEmailTemplateKey, string>;

export const LEAD_EMAIL_SUBJECT_MAX = 120;
export const LEAD_EMAIL_FIELD_MAX = 600;

/** reviewLine is only used at or above both of these. */
export const REVIEW_LINE_MIN_RATING = 4.3;
export const REVIEW_LINE_MIN_REVIEWS = 10;

/** Fields added later: a saved template (or an older editor) without them gets the defaults. */
const OPTIONAL_KEYS: readonly LeadEmailTemplateKey[] = ["reviewLine", "generalLine"];

export const DEFAULT_LEAD_EMAIL_TEMPLATE: LeadEmailTemplateFields = {
  subjectWebsite: "A website and online booking for {business}",
  subjectAi: "An AI receptionist for {business}",
  subjectBoth: "A website and AI receptionist for {business}",
  intro: [
    "Hi,",
    "My name is Kimmi, from Bookfront. We tried calling {business} today and couldn't reach the owner. Could you please pass this on to them?",
  ].join("\n\n"),
  reviewLine:
    "I saw {business} has {rating} stars from {reviews} Google reviews. That's a reputation people trust, and it's worth making sure the calls it brings in get answered.",
  generalLine: "I came across {business} while looking at {category} businesses in {city}.",
  websiteBlock: [
    "Website or booking system",
    "Many people look up a business on their phone, often after hours. A clean custom website with built-in booking can help them check your services, and people can book when it suits them. You fill in one short form and our team does the setup.",
    "See examples: https://bookfront.ca/demos",
  ].join("\n"),
  aiBlock: [
    "Custom AI receptionist",
    `Calls in rush hours, evenings and weekends can land in voicemail, and some new callers try the next place. As backup phone support in the hours you choose, it can help so fewer callers end up in voicemail. It takes up to ${AI_RECEPTIONIST.simultaneousCalls} calls at once, answers common questions, books appointments or takes a message.`,
    "How it works: https://bookfront.ca/ai-receptionist",
  ].join("\n"),
  closing: "Thank you,\nKimmi\nBookfront",
};

const BANNED = ["day or night", "24/7", "24x7", "always on", "every call", "never miss", "guarantee"];

export type TemplateCheck =
  | { ok: true; fields: LeadEmailTemplateFields }
  | { ok: false; error: string; field?: LeadEmailTemplateKey };

const norm = (s: string) => s.replace(/\r\n?/g, "\n").trim();

/** Strict check used for HQ saves. Every field is required except reviewLine and generalLine. */
export function validateLeadEmailTemplate(value: unknown): TemplateCheck {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "leadEmailTemplate must be an object with the wording fields." };
  }
  const input = value as Record<string, unknown>;
  const fields = {} as LeadEmailTemplateFields;
  for (const key of LEAD_EMAIL_TEMPLATE_KEYS) {
    const raw = input[key] === undefined && OPTIONAL_KEYS.includes(key) ? DEFAULT_LEAD_EMAIL_TEMPLATE[key] : input[key];
    if (typeof raw !== "string") return { ok: false, field: key, error: `${key} must be text.` };
    const text = norm(raw);
    const isSubject = key.startsWith("subject");
    const max = isSubject ? LEAD_EMAIL_SUBJECT_MAX : LEAD_EMAIL_FIELD_MAX;
    if (!text) return { ok: false, field: key, error: `${key} cannot be empty.` };
    if (text.length > max) return { ok: false, field: key, error: `${key} is over ${max} characters.` };
    if (isSubject && /[\r\n]/.test(text)) return { ok: false, field: key, error: `${key} cannot have line breaks.` };
    if (/[<>]/.test(text)) return { ok: false, field: key, error: `${key} must be plain text (no < or >).` };
    const allowed = key === "reviewLine" ? /\{(business|city|category|rating|reviews)\}/g : /\{(business|city|category)\}/g;
    if (/[{}]/.test(text.replace(allowed, ""))) {
      const list = key === "reviewLine" ? "{business}, {city}, {category}, {rating} and {reviews}" : "{business}, {city} and {category}";
      return { ok: false, field: key, error: `${key} can only use the ${list} placeholders.` };
    }
    if (isSubject && !text.includes("{business}")) {
      return { ok: false, field: key, error: `${key} must include {business}.` };
    }
    const lower = text.toLowerCase();
    const hit = BANNED.find((phrase) => lower.includes(phrase));
    if (hit) return { ok: false, field: key, error: `${key} cannot say "${hit}" (we do not promise that).` };
    fields[key] = text;
  }
  return { ok: true, fields };
}

/** Lenient read: a stored value that is missing or fails validation means "use the defaults". */
export function parseStoredLeadEmailTemplate(value: unknown): LeadEmailTemplateFields | null {
  let v = value;
  if (typeof v === "string") {
    try {
      v = JSON.parse(v);
    } catch {
      return null;
    }
  }
  if (v !== null && typeof v === "object" && !Array.isArray(v)) {
    // An older saved subject without the business name gets the default subject; the rest is kept.
    const patched = { ...(v as Record<string, unknown>) };
    for (const key of ["subjectWebsite", "subjectAi", "subjectBoth"] as const) {
      const subject = patched[key];
      if (typeof subject === "string" && !subject.includes("{business}")) patched[key] = DEFAULT_LEAD_EMAIL_TEMPLATE[key];
    }
    v = patched;
  }
  const check = validateLeadEmailTemplate(v);
  return check.ok ? check.fields : null;
}

/** What we know about a lead; the field names match the call_list table. */
export interface LeadEmailFacts {
  name: string;
  category?: string | null;
  city?: string | null;
  rating?: number | null;
  review_count?: number | null;
}

const clean = (value: string | null | undefined) => (value ?? "").replace(/\s+/g, " ").trim().slice(0, 100);

/** "Auto_repair shop" -> "auto repair", so "{category} businesses" reads naturally. */
function friendlyCategory(category: string | null | undefined): string {
  const plain = clean(category?.replace(/_/g, " ")).toLowerCase();
  return plain.replace(/ (shop|company|business|service|services|clinic|studio)$/, "") || "local";
}

/** Picks reviewLine or generalLine. Numbers are only ever the lead's own. */
export function leadEmailLine(lead: LeadEmailFacts, template: LeadEmailTemplateFields): string {
  const great =
    Number(lead.rating) >= REVIEW_LINE_MIN_RATING && Number(lead.review_count) >= REVIEW_LINE_MIN_REVIEWS;
  return great ? template.reviewLine : template.generalLine;
}

/** Fills every placeholder in one pass, so a value is never expanded a second time. */
export function fillLeadEmail(text: string, lead: LeadEmailFacts): string {
  const values: Record<string, string> = {
    business: clean(lead.name) || "your business",
    city: clean(lead.city) || "your area",
    category: friendlyCategory(lead.category),
    rating: lead.rating == null ? "" : Number(lead.rating).toFixed(1),
    reviews: lead.review_count == null ? "" : String(lead.review_count),
  };
  return text.replace(/\{(business|city|category|rating|reviews)\}/g, (_, key: string) => values[key]);
}
