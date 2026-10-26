/**
 * SMS copy for the booking lifecycle (confirmation, reminders, reschedule, cancel, review).
 * Pure and tenant-agnostic: pass the shop name + already-formatted local time. DST-correct
 * formatting of `whenText` is the caller's job (the booking/time layer, tenant IANA zone).
 * WEB-012 sends these via Twilio; the Royal Fades demo is the first to use them.
 * Canadian spelling; kept short to stay within an SMS segment where possible.
 */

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

function serviceWithWho(service: string, staffName?: string): string {
  return staffName ? `${service} with ${staffName}` : service;
}

function manageLine(manageUrl?: string): string {
  return manageUrl ? `\nChange or cancel: ${manageUrl}` : "";
}

export function bookingConfirmationSms(b: BookingSms): string {
  // The confirmation is usually the first message a customer gets, so it carries the opt-out line.
  return `Booked! ${serviceWithWho(b.service, b.staffName)} at ${b.shopName}\n${b.whenText}.${manageLine(b.manageUrl)}\nReply STOP to opt out.`;
}

export function reminderDayBeforeSms(b: BookingSms): string {
  return `Reminder: ${b.service} at ${b.shopName} tomorrow, ${b.whenText}.${manageLine(b.manageUrl)}`;
}

export function reminderMorningSms(b: BookingSms): string {
  return `See you today at ${b.shopName} — ${b.service}, ${b.whenText}.`;
}

export function rescheduleConfirmationSms(b: BookingSms): string {
  return `Updated! ${b.service} at ${b.shopName} is now ${b.whenText}.${manageLine(b.manageUrl)}`;
}

export function cancellationConfirmationSms(b: BookingSms): string {
  return `Cancelled: ${b.service} at ${b.shopName} on ${b.whenText}. Book again anytime.`;
}

export function reviewRequestSms(b: { shopName: string; reviewUrl?: string }): string {
  return `Thanks for visiting ${b.shopName}! A quick review helps us a lot${b.reviewUrl ? `: ${b.reviewUrl}` : "."}`;
}
