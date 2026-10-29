/**
 * SMS copy for the booking lifecycle (confirmation, reminders, reschedule, cancel, review).
 * Pure and tenant-agnostic: pass the shop name + already-formatted local time. DST-correct
 * formatting of `whenText` is the caller's job (the booking/time layer, tenant IANA zone).
 * WEB-012 sends these via Twilio from the Bookfront toll-free number.
 *
 * Every message starts with "Bookfront:" — the registered sender on the toll-free verification
 * (Tru Agentic AI Inc.). Carriers require the opted-in business to be identified in each text;
 * the shop name stays in the body as the appointment's location.
 * Canadian spelling; kept short to stay within an SMS segment where possible.
 */

export const SMS_SENDER = "Bookfront";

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

function fromBookfront(body: string): string {
  return `${SMS_SENDER}: ${body}`;
}

function serviceWithWho(service: string, staffName?: string): string {
  return staffName ? `${service} with ${staffName}` : service;
}

function manageLine(manageUrl?: string): string {
  return manageUrl ? `\nManage or cancel: ${manageUrl}` : "";
}

export function bookingConfirmationSms(b: BookingSms): string {
  // Usually the first text a customer gets, so it carries the rates + opt-out line.
  return fromBookfront(
    `Your ${serviceWithWho(b.service, b.staffName)} at ${b.shopName} is booked for ${b.whenText}.` +
      `${manageLine(b.manageUrl)}\nMsg & data rates may apply. Reply STOP to opt out, HELP for help.`,
  );
}

export function reminderDayBeforeSms(b: BookingSms): string {
  return fromBookfront(`Reminder: your ${b.service} at ${b.shopName} is tomorrow, ${b.whenText}.${manageLine(b.manageUrl)}`);
}

export function reminderMorningSms(b: BookingSms): string {
  return fromBookfront(`See you today at ${b.shopName}: ${b.service}, ${b.whenText}.`);
}

export function rescheduleConfirmationSms(b: BookingSms): string {
  return fromBookfront(`Your ${b.service} at ${b.shopName} has moved to ${b.whenText}.${manageLine(b.manageUrl)}`);
}

export function cancellationConfirmationSms(b: BookingSms): string {
  return fromBookfront(`Your ${b.service} at ${b.shopName} on ${b.whenText} is cancelled. Book again anytime.`);
}

export function reviewRequestSms(b: { shopName: string; reviewUrl?: string }): string {
  return fromBookfront(
    `Thanks for visiting ${b.shopName}! A quick review helps them a lot${b.reviewUrl ? `: ${b.reviewUrl}` : "."}`,
  );
}
