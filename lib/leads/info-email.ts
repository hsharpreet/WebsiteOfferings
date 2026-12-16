/**
 * The info email a caller sends from /leads (WEB-146).
 * OWNER: to change the wording, edit the text in this file only. The preview on /leads and the
 * email that is sent are both built here. Our name and a link to our contact details are
 * added underneath automatically (appendEmailFooter in lib/email.ts); no street address is printed. Safe to import in client components.
 */
import { CANCEL, PRICING } from "@/lib/pricing";
import {
  DEFAULT_LEAD_EMAIL_TEMPLATE,
  fillLeadEmail,
  leadEmailLine,
  type LeadEmailFacts,
  type LeadEmailTemplateFields,
} from "@/lib/leads/lead-email-template";
import { leadEmailHtml } from "@/lib/leads/lead-email-html";

export const LEAD_EMAIL_INTERESTS = ["website", "ai"] as const;
export type LeadEmailInterest = (typeof LEAD_EMAIL_INTERESTS)[number];

export const LEAD_EMAIL_INTEREST_LABEL: Record<LeadEmailInterest, string> = {
  website: "Website or booking system",
  ai: "Custom AI receptionist",
};

export const LEAD_EMAIL_ADDRESS = "hello@bookfront.ca";
export const LEAD_EMAIL_RESEND_DAYS = 7;
export const LEAD_EMAILS_OFF_MESSAGE = "Emails are turned off in the HQ dashboard.";

// ---- Wording ---------------------------------------------------------------

// The editable parts (subject, intro, the two blocks, closing) live in lead-email-template.ts and
// can be changed from HQ Control; the defaults there are used when nothing is saved.

const UNSUBSCRIBE_LINE = "Not interested? Reply STOP or unsubscribe and we won't email again.";

// ---------------------------------------------------------------------------

/** Keeps the known interests only, once each, in a fixed order. */
export function cleanLeadEmailInterests(value: unknown): LeadEmailInterest[] {
  if (!Array.isArray(value)) return [];
  return LEAD_EMAIL_INTERESTS.filter((interest) => value.includes(interest));
}

/** One address, trimmed and lower-cased, or null. Lists and "Name <a@b.ca>" are refused. */
export function cleanLeadEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254) return null;
  return /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[a-z]{2,}$/.test(email) ? email : null;
}

export function leadInfoEmail(
  lead: LeadEmailFacts | string,
  interests: LeadEmailInterest[],
  template: LeadEmailTemplateFields = DEFAULT_LEAD_EMAIL_TEMPLATE,
): { subject: string; text: string; html: string } {
  const facts = typeof lead === "string" ? { name: lead } : lead;
  const fill = (text: string) => fillLeadEmail(text, facts);
  const kind = interests.length > 1 ? "both" : (interests[0] ?? "website");
  const subjectField = { website: template.subjectWebsite, ai: template.subjectAi, both: template.subjectBoth }[kind];
  const blocks: Record<LeadEmailInterest, string> = { website: template.websiteBlock, ai: template.aiBlock };
  const line = leadEmailLine(facts, template);
  const parts = {
    subject: fill(subjectField),
    intro: fill(template.intro),
    personalLine: fill(line),
    blocks: interests.map((interest) => fill(blocks[interest])),
    prices: `Prices: https://bookfront.ca/pricing\nFull refund within ${CANCEL.days} days (conditions on that page).`,
    contact: `Questions? Reply to this email or call ${PRICING.contactPhoneDisplay}.`,
    closing: fill(template.closing),
    unsubscribe: UNSUBSCRIBE_LINE,
  };
  const text = [
    parts.intro,
    parts.personalLine,
    ...parts.blocks,
    parts.prices,
    parts.contact,
    parts.closing,
    parts.unsubscribe,
  ].join("\n\n");
  const review = line === template.reviewLine ? { rating: fill("{rating}"), reviews: fill("{reviews}") } : null;
  const html = leadEmailHtml({ ...parts, business: fill("{business}"), review });
  return { subject: parts.subject, text, html };
}

/** Preview with a made-up lead (4.6 stars from 120 reviews unless overridden). */
export function sampleLeadEmail(
  overrides: Partial<LeadEmailFacts> = {},
  interests: LeadEmailInterest[] = ["website", "ai"],
  template: LeadEmailTemplateFields = DEFAULT_LEAD_EMAIL_TEMPLATE,
): { subject: string; text: string; html: string } {
  const sample = { name: "Maple Barbers", category: "barber shop", city: "Red Deer", rating: 4.6, review_count: 120 };
  return leadInfoEmail({ ...sample, ...overrides }, interests, template);
}

/** "Emailed 10 Dec · Website + AI", dated in Alberta time. */
export function leadEmailedLabel(sentAt: string, interests: LeadEmailInterest[]): string {
  const date = new Date(sentAt);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Edmonton", ...options }).format(date);
  const what = interests.map((i) => (i === "ai" ? "AI" : "Website")).join(" + ");
  return `Emailed ${part({ day: "numeric" })} ${part({ month: "short" })}${what ? ` · ${what}` : ""}`;
}
