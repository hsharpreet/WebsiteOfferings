/**
 * The info email a caller sends from /leads (WEB-146).
 * OWNER: to change the wording, edit the text in this file only. The preview on /leads and the
 * email that is sent are both built here. Our name and mailing address are added underneath
 * automatically (appendEmailFooter in lib/email.ts). Safe to import in client components.
 */
import { AI_RECEPTIONIST, CANCEL, PRICING } from "@/lib/pricing";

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

const SUBJECT: Record<"website" | "ai" | "both", string> = {
  website: "A website and online booking for",
  ai: "An AI receptionist for",
  both: "A website and AI receptionist for",
};

const PARTS: Record<LeadEmailInterest, string> = {
  website: [
    "Website or booking system",
    "We build your website for you, with online booking if you take appointments. You fill in one short form and we do the rest.",
    "See examples: https://bookfront.ca/demos",
  ].join("\n"),
  ai: [
    "Custom AI receptionist",
    `It answers your phone in the hours you choose, handles common questions and books appointments, ${AI_RECEPTIONIST.simultaneousCalls} calls at once.`,
  ].join("\n"),
};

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

export function leadInfoEmail(businessName: string, interests: LeadEmailInterest[]): { subject: string; text: string } {
  const name = businessName.replace(/\s+/g, " ").trim().slice(0, 100) || "your business";
  const kind = interests.length > 1 ? "both" : (interests[0] ?? "website");
  const text = [
    "Hi,",
    `We called ${name} and were given this email address, so here is the information. Could you pass it on to the owner?`,
    "Bookfront helps small businesses in Alberta get found and booked.",
    ...interests.map((interest) => PARTS[interest]),
    `Prices: https://bookfront.ca/pricing\nFull refund within ${CANCEL.days} days (conditions on that page).`,
    `Questions? Reply to this email or call ${PRICING.contactPhoneDisplay}.`,
    "Thank you,\nThe Bookfront team",
    UNSUBSCRIBE_LINE,
  ].join("\n\n");
  return { subject: `${SUBJECT[kind]} ${name}`, text };
}

/** "Emailed 10 Dec · Website + AI", dated in Alberta time. */
export function leadEmailedLabel(sentAt: string, interests: LeadEmailInterest[]): string {
  const date = new Date(sentAt);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Edmonton", ...options }).format(date);
  const what = interests.map((i) => (i === "ai" ? "AI" : "Website")).join(" + ");
  return `Emailed ${part({ day: "numeric" })} ${part({ month: "short" })}${what ? ` · ${what}` : ""}`;
}
