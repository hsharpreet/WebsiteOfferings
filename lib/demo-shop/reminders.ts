/**
 * The Bookfront demo shop: one host (Harpreet), one service (a free 15-minute call), real texts.
 * This file is pure (no network, no env reads): what the shop is, which reminder is due, and the
 * exact words of every text. Texts are in Bookfront's own name, from Bookfront's own number,
 * the only sender Twilio has verified (docs/19).
 */

export const DEMO_SHOP = {
  name: "Bookfront Demo Shop",
  host: "Harpreet",
  hostTitle: "Founder, Bookfront",
  service: "Free 15-minute call",
  durationMin: 15,
  timeZone: "America/Edmonton",
  /** Harpreet's public Cal.com event; its availability is the shop's availability. */
  calUsername: "harpreet-singh-qs7u6a",
  calEventSlug: "15min",
  /** Used only when Cal.com cannot be reached. Weekday 0 = Sunday. Minutes from midnight, Alberta time. */
  fallbackHours: {
    1: [17 * 60, 19 * 60],
    2: [17 * 60, 19 * 60],
    3: [17 * 60, 19 * 60],
    4: [17 * 60, 19 * 60],
    5: [17 * 60, 19 * 60],
    6: [10 * 60, 14 * 60],
  } as Record<number, [number, number]>,
  /** How far ahead the shop takes bookings. */
  horizonDays: 21,
  /** The shortest notice for a booking, in minutes. */
  leadMinutes: 60,
} as const;

/** The exact consent wording beside the box on /demo-shop. Optional and never pre-ticked. */
export const DEMO_SMS_CONSENT =
  "Text me a confirmation and reminders about this call from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650. " +
  "Up to 6 texts for this booking. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional: you can book without it.";

export type ReminderKind = "7d" | "3d" | "1d";

/** Reminders, longest notice first. */
export const REMINDERS: { kind: ReminderKind; days: number }[] = [
  { kind: "7d", days: 7 },
  { kind: "3d", days: 3 },
  { kind: "1d", days: 1 },
];

export type BookingStatus = "booked" | "confirmed" | "cancelled";

export interface ReminderInput {
  startsAt: Date;
  createdAt: Date;
  status: BookingStatus;
  smsConsent: boolean;
  remindersSent: string[];
}

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/**
 * Which reminder to text now, and which kinds to record as handled.
 * - Nothing after a cancellation, without consent, or once the call has started.
 * - A reminder applies only if the booking was made at least an hour before its moment
 *   (someone booking two days ahead gets the 1-day reminder, not the 3-day or 7-day one).
 * - If several are due at once (the scheduler was down), only the nearest one is sent.
 */
export function dueReminder(b: ReminderInput, now: Date): { send: ReminderKind | null; mark: ReminderKind[] } {
  if (b.status === "cancelled" || !b.smsConsent || now >= b.startsAt) return { send: null, mark: [] };
  const due = REMINDERS.filter(({ kind, days }) => {
    const at = b.startsAt.getTime() - days * DAY;
    return !b.remindersSent.includes(kind) && now.getTime() >= at;
  });
  if (due.length === 0) return { send: null, mark: [] };
  const nearest = due[due.length - 1];
  const applies = b.createdAt.getTime() <= b.startsAt.getTime() - nearest.days * DAY - HOUR;
  return { send: applies ? nearest.kind : null, mark: due.map((d) => d.kind) };
}

/** When each reminder will go out for a booking, for the "what happens next" list. Past or skipped ones are left out. */
export function reminderPlan(startsAt: Date, createdAt: Date): { kind: ReminderKind; at: Date }[] {
  return REMINDERS.map(({ kind, days }) => ({ kind, at: new Date(startsAt.getTime() - days * DAY) })).filter(
    ({ at }) => createdAt.getTime() <= at.getTime() - HOUR,
  );
}

/** "Mon, Nov 16 at 5:15 PM" in Alberta time. */
export function whenText(at: Date, timeZone: string = DEMO_SHOP.timeZone): string {
  const date = new Intl.DateTimeFormat("en-CA", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(at);
  const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(at);
  return `${date.replace(/\.(?=,|\s|$)/g, "")} at ${time}`;
}

// ── The texts ────────────────────────────────────────────────────────
const STOP = "Reply STOP to opt out.";
const FIRST_TEXT_FOOTER = "Msg & data rates may apply. Reply STOP to opt out, HELP for help.";
const call = `call with ${DEMO_SHOP.host}`;

export interface TextContext {
  firstName: string;
  when: string;
  /** The short manage link, e.g. https://bookfront.ca/d/ab12… */
  url: string;
  confirmed: boolean;
}

export function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0]?.slice(0, 30) ?? "";
}

export function bookedText(c: TextContext): string {
  return `Bookfront: Hi ${c.firstName}, your free 15-min ${call} is booked for ${c.when}. Change or cancel: ${c.url}\n${FIRST_TEXT_FOOTER}`;
}

/** The 3-day text asks for a yes or no. The 1-day text asks again only if there is still no answer. */
export function reminderText(kind: ReminderKind, c: TextContext): string {
  if (kind === "7d") return `Bookfront: Your ${call} is in one week, ${c.when}. Change or cancel: ${c.url}\n${STOP}`;
  if (kind === "3d") {
    return c.confirmed
      ? `Bookfront: Your ${call} is in 3 days, ${c.when}. Change or cancel: ${c.url}\n${STOP}`
      : `Bookfront: Your ${call} is in 3 days, ${c.when}. Still coming? Tap to confirm or change: ${c.url}\n${STOP}`;
  }
  return c.confirmed
    ? `Bookfront: Reminder: your ${call} is tomorrow, ${c.when}. See you then. Change or cancel: ${c.url}\n${STOP}`
    : `Bookfront: Your ${call} is tomorrow, ${c.when}. Please tap to confirm or change: ${c.url}\n${STOP}`;
}

export function confirmedText(c: TextContext): string {
  return `Bookfront: Thanks ${c.firstName}, you're confirmed for ${c.when}. Change or cancel: ${c.url}\n${STOP}`;
}

export function rescheduledText(c: TextContext): string {
  return `Bookfront: Your ${call} has moved to ${c.when}. Change or cancel: ${c.url}\n${STOP}`;
}

export function cancelledText(c: Pick<TextContext, "when">): string {
  return `Bookfront: Your ${call} on ${c.when} is cancelled. You won't get any more reminders. Book again anytime at bookfront.ca/demo-shop`;
}

/** A reminder sent on request from the manage page, so a visitor can see it without waiting days. */
export function previewText(kind: ReminderKind, c: TextContext): string {
  const label = kind === "7d" ? "7-day" : kind === "3d" ? "3-day" : "1-day";
  return reminderText(kind, c).replace("Bookfront: ", `Bookfront (preview of your ${label} reminder): `);
}
