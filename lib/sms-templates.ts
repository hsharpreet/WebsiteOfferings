/**
 * SMS copy. Two senders, never mixed (Twilio rejection 30474/30506, 2026-11-04):
 *
 * 1. Bookfront's own texts to people who sign up on bookfront.ca. Sent from the Bookfront
 *    toll-free number, registered to Tru Agentic AI Inc. Every one starts with "Bookfront:".
 * 2. A shop's booking texts to its own clients. Each shop is the sender, from its own number and
 *    its own registration, so every one starts with the shop's name. Never sent from the
 *    Bookfront number. WEB-012 wires the sending.
 *
 * Pure: pass names and already-formatted local times. DST-correct formatting of `whenText` is the
 * caller's job (the booking/time layer, tenant IANA zone). Canadian spelling; kept short to stay
 * within an SMS segment where possible.
 */
import { PRICING } from "@/lib/pricing";

export const BOOKFRONT_SENDER = "Bookfront";

const OPT_OUT = "Msg & data rates may apply. Reply STOP to opt out, HELP for help.";

/**
 * The exact opt-in box on step 2 (Contact) of the sign-up form (bookfront.ca/request). Optional and
 * never pre-ticked. Twilio reads this word for word, so change it only with docs/19.
 */
export const BOOKFRONT_SMS_OPT_IN =
  `Text me updates about my sign-up from Bookfront (${PRICING.legalName}) at ${PRICING.phoneDisplay}: ` +
  "request received, details still needed, and when my site goes live. " +
  "Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. " +
  "Optional, not needed to sign up.";

/** Sent once, right after someone ticks the box (the "opt-in confirmation" on the Twilio form). */
export const BOOKFRONT_OPT_IN_CONFIRMATION =
  "Bookfront: You're signed up for text updates about your Bookfront website request. " +
  `Msg frequency varies. ${OPT_OUT}`;

/** Reply to HELP. */
export const BOOKFRONT_HELP_REPLY =
  `Bookfront: For help, email ${PRICING.email} or visit bookfront.ca. Reply STOP to opt out.`;

/** Reply to STOP. */
export const BOOKFRONT_STOP_REPLY =
  "Bookfront: You're unsubscribed and won't get more texts. Reply START to opt back in.";

// ── 1. Bookfront's own texts (sign-up and account updates) ──────────
// Only about the person's own Bookfront website. Never names another business (Twilio 30506).

const STOP_ONLY = "Reply STOP to opt out.";

function fromBookfront(body: string): string {
  return `${BOOKFRONT_SENDER}: ${body}`;
}

export function requestReceivedSms(s: { firstName?: string }): string {
  // The first text a person gets, so it carries the rates + opt-out line.
  const name = s.firstName?.trim();
  return fromBookfront(
    `Thanks${name ? ` ${name}` : ""}, we received your website request. We'll email next steps within 1 business day. ${OPT_OUT}`,
  );
}

export function detailsNeededSms(s: { url: string }): string {
  return fromBookfront(`To start building your website, please add your services and hours: ${s.url}. ${STOP_ONLY}`);
}

export function goLiveSms(): string {
  return fromBookfront(`Your Bookfront website is live! Questions? Email ${PRICING.email}. ${STOP_ONLY}`);
}

export function changeDoneSms(): string {
  return fromBookfront(`The change you asked for on your Bookfront website is done. Questions? Email ${PRICING.email}. ${STOP_ONLY}`);
}

// ── 2. A shop's booking texts (sent as the shop, from the shop's number) ──

export interface BookingSms {
  shopName: string;
  /** Service name, e.g. "Fresh fade". */
  service: string;
  /** Pre-formatted local date/time, e.g. "Tue Oct 27, 2:00 pm". */
  whenText: string;
  /** Barber/staff name, when the booking is with a specific person. */
  staffName?: string;
  /** Link to reschedule or cancel (from the confirmation). */
  manageUrl?: string;
}

function fromShop(shopName: string, body: string): string {
  return `${shopName}: ${body}`;
}

function serviceWithWho(service: string, staffName?: string): string {
  return staffName ? `${service} with ${staffName}` : service;
}

function manageLine(manageUrl?: string): string {
  return manageUrl ? `\nManage or cancel: ${manageUrl}` : "";
}

export function bookingConfirmationSms(b: BookingSms): string {
  // Usually the first text a client gets, so it carries the rates + opt-out line.
  return fromShop(
    b.shopName,
    `Your ${serviceWithWho(b.service, b.staffName)} is booked for ${b.whenText}.` +
      `${manageLine(b.manageUrl)}\n${OPT_OUT}`,
  );
}

export function reminderDayBeforeSms(b: BookingSms): string {
  return fromShop(b.shopName, `Reminder: your ${b.service} is tomorrow, ${b.whenText}.${manageLine(b.manageUrl)}`);
}

export function reminderMorningSms(b: BookingSms): string {
  return fromShop(b.shopName, `See you today: ${b.service}, ${b.whenText}.`);
}

export function rescheduleConfirmationSms(b: BookingSms): string {
  return fromShop(b.shopName, `Your ${b.service} has moved to ${b.whenText}.${manageLine(b.manageUrl)}`);
}

export function cancellationConfirmationSms(b: BookingSms): string {
  return fromShop(b.shopName, `Your ${b.service} on ${b.whenText} is cancelled. Book again anytime.`);
}

export function reviewRequestSms(b: { shopName: string; reviewUrl?: string }): string {
  return fromShop(
    b.shopName,
    `Thanks for visiting! A quick review helps us a lot${b.reviewUrl ? `: ${b.reviewUrl}` : "."}`,
  );
}
