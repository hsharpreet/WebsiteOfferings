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

/** The exact opt-in box on the sign-up form, also shown on /messaging for carrier review. */
export const BOOKFRONT_SMS_OPT_IN =
  `Text me updates about my sign-up from Bookfront (${PRICING.legalName}) at ${PRICING.phoneDisplay}: ` +
  "request received, details still needed, and when my site or AI line goes live. " +
  "Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. " +
  "Optional, not needed to sign up.";

// ── 1. Bookfront's own texts (sign-up and account updates) ──────────

export interface SignupSms {
  businessName: string;
  /** Link to the onboarding form, the live site, or the change. */
  url?: string;
}

function fromBookfront(body: string): string {
  return `${BOOKFRONT_SENDER}: ${body}`;
}

function linkLine(url?: string): string {
  return url ? ` ${url}` : "";
}

export function requestReceivedSms(s: SignupSms): string {
  // The first text a person gets, so it carries the rates + opt-out line.
  return fromBookfront(
    `Thanks, we received your request for ${s.businessName}. We'll email your next steps within 1 business day. ${OPT_OUT}`,
  );
}

export function detailsNeededSms(s: SignupSms): string {
  return fromBookfront(
    `To start building ${s.businessName}, please add your services and hours:${linkLine(s.url)}`,
  );
}

export function goLiveSms(s: SignupSms): string {
  return fromBookfront(`${s.businessName} is live!${linkLine(s.url)} Questions? Email ${PRICING.email}`);
}

export function changeDoneSms(s: SignupSms): string {
  return fromBookfront(`Your change request for ${s.businessName} is done. Take a look:${linkLine(s.url)}`);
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
