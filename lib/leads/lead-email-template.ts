/**
 * Editable wording of the /leads info email (E3). Pure (no database), safe in client components.
 * Only these seven fields can be edited from HQ Control. The prices line, contact line, unsubscribe
 * line, address footer and all links stay fixed in code (info-email.ts, lib/email.ts).
 * Placeholder: {business} only.
 */
import { AI_RECEPTIONIST } from "@/lib/pricing";

export const LEAD_EMAIL_TEMPLATE_KEYS = [
  "subjectWebsite",
  "subjectAi",
  "subjectBoth",
  "intro",
  "websiteBlock",
  "aiBlock",
  "closing",
] as const;
export type LeadEmailTemplateKey = (typeof LEAD_EMAIL_TEMPLATE_KEYS)[number];
export type LeadEmailTemplateFields = Record<LeadEmailTemplateKey, string>;

export const LEAD_EMAIL_SUBJECT_MAX = 120;
export const LEAD_EMAIL_FIELD_MAX = 600;

export const DEFAULT_LEAD_EMAIL_TEMPLATE: LeadEmailTemplateFields = {
  subjectWebsite: "A website and online booking for {business}",
  subjectAi: "An AI receptionist for {business}",
  subjectBoth: "A website and AI receptionist for {business}",
  intro: [
    "Hi,",
    "We called {business} and were given this email address, so here is the information. Could you pass it on to the owner?",
    "Bookfront helps small businesses across Canada get found and booked.",
  ].join("\n\n"),
  websiteBlock: [
    "Website or booking system",
    "We build your website for you, with online booking if you take appointments. You fill in one short form and we do the rest.",
    "See examples: https://bookfront.ca/demos",
  ].join("\n"),
  aiBlock: [
    "Custom AI receptionist",
    `It answers your phone in the hours you choose, handles common questions and books appointments, ${AI_RECEPTIONIST.simultaneousCalls} calls at once.`,
  ].join("\n"),
  closing: "Thank you,\nThe Bookfront team",
};

const BANNED = ["day or night", "24/7", "24x7", "always on", "every call", "never miss"];

export type TemplateCheck =
  | { ok: true; fields: LeadEmailTemplateFields }
  | { ok: false; error: string; field?: LeadEmailTemplateKey };

const norm = (s: string) => s.replace(/\r\n?/g, "\n").trim();

/** Strict check used for HQ saves. Every field is required. */
export function validateLeadEmailTemplate(value: unknown): TemplateCheck {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return { ok: false, error: "leadEmailTemplate must be an object with all seven fields." };
  }
  const input = value as Record<string, unknown>;
  const fields = {} as LeadEmailTemplateFields;
  for (const key of LEAD_EMAIL_TEMPLATE_KEYS) {
    const raw = input[key];
    if (typeof raw !== "string") return { ok: false, field: key, error: `${key} must be text.` };
    const text = norm(raw);
    const isSubject = key.startsWith("subject");
    const max = isSubject ? LEAD_EMAIL_SUBJECT_MAX : LEAD_EMAIL_FIELD_MAX;
    if (!text) return { ok: false, field: key, error: `${key} cannot be empty.` };
    if (text.length > max) return { ok: false, field: key, error: `${key} is over ${max} characters.` };
    if (isSubject && /[\r\n]/.test(text)) return { ok: false, field: key, error: `${key} cannot have line breaks.` };
    if (/[<>]/.test(text)) return { ok: false, field: key, error: `${key} must be plain text (no < or >).` };
    if (/[{}]/.test(text.replace(/\{business\}/g, ""))) {
      return { ok: false, field: key, error: `${key} can only use the {business} placeholder.` };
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
  const check = validateLeadEmailTemplate(v);
  return check.ok ? check.fields : null;
}

export function fillBusiness(text: string, business: string): string {
  return text.replace(/\{business\}/g, () => business);
}
