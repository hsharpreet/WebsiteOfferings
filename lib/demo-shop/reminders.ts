/**
 * The Bookfront demo shop: a free 15-minute call (Twilio) and a 30-minute sample appointment (VoIP.ms).
 * This file is pure (no network, no env reads): what the shop is, which reminder is due, and the
 * exact words of every text. Texts are in Bookfront's own name. The 15-minute call uses the
 * toll-free number Twilio has verified (docs/19). The 30-minute appointment uses the 403 number.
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

/** The 30-minute sample appointment. Its own slots; texts go through VoIP.ms. */
export const APPT_30_MIN = 30;

export type AppointmentType = "call_15" | "appt_30";
export type BookingLocale = "en" | "fr" | "es";

export function appointmentTypeOf(value: string | null | undefined): AppointmentType {
  return value === "appt_30" ? "appt_30" : "call_15";
}

/** The exact consent wording beside the box on /demo-shop. Optional and never pre-ticked. */
export const DEMO_SMS_CONSENT =
  "Text me a confirmation, any change and reminders about this booking from Bookfront (Tru Agentic AI Inc.) on behalf of this demo shop. " +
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

/** "5:00 PM", or French Canadian "17 h" / "17 h 30". English stays on the 12-hour clock. */
export function clockText(at: Date, timeZone: string, locale: BookingLocale = "en"): string {
  if (locale !== "fr") {
    return new Intl.DateTimeFormat(locale === "es" ? "es-US" : "en-US", {
      timeZone,
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(at);
  }
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0") % 24;
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return minute === 0 ? `${hour} h` : `${hour} h ${String(minute).padStart(2, "0")}`;
}

/** "Mon, Nov 16 at 5:15 PM" in Alberta time. French and Spanish are for the 30-minute appointment. */
export function whenText(at: Date, timeZone: string = DEMO_SHOP.timeZone, locale: BookingLocale = "en"): string {
  if (locale === "en") {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(at);
    const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true }).format(at);
    return `${date.replace(/\.(?=,|\s|$)/g, "")} at ${time}`;
  }
  const tag = locale === "fr" ? "fr-CA" : "es-CA";
  const date = new Intl.DateTimeFormat(tag, { timeZone, weekday: "short", month: "short", day: "numeric" })
    .format(at)
    .replace(/\.(?=,|\s|$)/g, "");
  const join = locale === "fr" ? "à" : "a las";
  return `${date} ${join} ${clockText(at, timeZone, locale)}`;
}

// ── The texts ────────────────────────────────────────────────────────
// Every text starts "Bookfront: <business name>." and ends with the STOP line (WEB-043). The
// business is a demo, so the words say who is really behind it. Kept near one 160-character text.
const STOP = "Reply STOP to opt out.";
const HEAD = `Bookfront: ${DEMO_SHOP.name}.`;

export interface TextContext {
  firstName: string;
  when: string;
  /** The short link shown in a text, e.g. bookfront.ca/b/x7k2p (no https://). */
  url: string;
  confirmed: boolean;
  /** Omitted means the 15-minute call, whose English wording must stay as it is. */
  type?: AppointmentType;
  /** Used only for the 30-minute appointment. The 15-minute call stays in English. */
  locale?: BookingLocale;
}

/** The 15-minute call is always the English word "booking". The 30-minute sample names the length. */
function wording(c: Pick<TextContext, "type" | "locale">): { noun: string; lang: BookingLocale } {
  if (c.type !== "appt_30") return { noun: "booking", lang: "en" };
  const lang = c.locale === "fr" || c.locale === "es" ? c.locale : "en";
  const noun = lang === "fr" ? "rendez-vous de 30 min" : lang === "es" ? "cita de 30 min" : "30-min appointment";
  return { noun, lang };
}

function askLine(confirmed: boolean, lang: BookingLocale): string {
  if (lang === "fr") return confirmed ? "Modifier ou annuler" : "Confirmer ou modifier";
  if (lang === "es") return confirmed ? "Cambie o cancele" : "Confirme o cambie";
  return confirmed ? "Change or cancel" : "Confirm or change";
}

export function firstNameOf(fullName: string): string {
  return fullName.trim().split(/\s+/)[0]?.slice(0, 30) ?? "";
}

export function bookedText(c: TextContext): string {
  const { noun, lang } = wording(c);
  if (lang === "fr") return `${HEAD} Bonjour ${c.firstName}, votre ${noun} est confirmé pour ${c.when}. Confirmer ou modifier : ${c.url} ${STOP}`;
  if (lang === "es") return `${HEAD} Hola ${c.firstName}, su ${noun} está confirmada para ${c.when}. Confirme o cambie: ${c.url} ${STOP}`;
  return `${HEAD} Hi ${c.firstName}, your ${noun} is confirmed for ${c.when}. Confirm or change: ${c.url} ${STOP}`;
}

/** The 3-day text asks for a yes or no. The 1-day text asks again only if there is still no answer. */
export function reminderText(kind: ReminderKind, c: TextContext): string {
  const { noun, lang } = wording(c);
  const ask = askLine(c.confirmed, lang);
  if (lang === "fr") {
    if (kind === "7d") return `${HEAD} Votre ${noun} est dans une semaine, ${c.when}. ${ask} : ${c.url} ${STOP}`;
    if (kind === "3d") return `${HEAD} Votre ${noun} est dans 3 jours, ${c.when}. ${ask} : ${c.url} ${STOP}`;
    return `${HEAD} Rappel : votre ${noun} est demain, ${c.when}. ${ask} : ${c.url} ${STOP}`;
  }
  if (lang === "es") {
    if (kind === "7d") return `${HEAD} Su ${noun} es en una semana, ${c.when}. ${ask}: ${c.url} ${STOP}`;
    if (kind === "3d") return `${HEAD} Su ${noun} es en 3 días, ${c.when}. ${ask}: ${c.url} ${STOP}`;
    return `${HEAD} Recordatorio: su ${noun} es mañana, ${c.when}. ${ask}: ${c.url} ${STOP}`;
  }
  if (kind === "7d") return `${HEAD} Your ${noun} is in one week, ${c.when}. ${ask}: ${c.url} ${STOP}`;
  if (kind === "3d") return `${HEAD} Your ${noun} is in 3 days, ${c.when}. ${ask}: ${c.url} ${STOP}`;
  return `${HEAD} Reminder: your ${noun} is tomorrow, ${c.when}. ${ask}: ${c.url} ${STOP}`;
}

export function confirmedText(c: TextContext): string {
  const { lang } = wording(c);
  if (lang === "fr") return `${HEAD} Merci ${c.firstName}, c'est confirmé pour ${c.when}. Modifier ou annuler : ${c.url} ${STOP}`;
  if (lang === "es") return `${HEAD} Gracias ${c.firstName}, está confirmada para ${c.when}. Cambie o cancele: ${c.url} ${STOP}`;
  return `${HEAD} Thanks ${c.firstName}, you're confirmed for ${c.when}. Change or cancel: ${c.url} ${STOP}`;
}

export function rescheduledText(c: TextContext): string {
  const { noun, lang } = wording(c);
  if (lang === "fr") return `${HEAD} Bonjour ${c.firstName}, votre ${noun} est déplacé au ${c.when}. Confirmer ou modifier : ${c.url} ${STOP}`;
  if (lang === "es") return `${HEAD} Hola ${c.firstName}, su ${noun} se movió al ${c.when}. Confirme o cambie: ${c.url} ${STOP}`;
  return `${HEAD} Hi ${c.firstName}, your ${noun} has moved to ${c.when}. Confirm or change: ${c.url} ${STOP}`;
}

export function cancelledText(c: Pick<TextContext, "when" | "firstName" | "type" | "locale">): string {
  const { noun, lang } = wording(c);
  if (lang === "fr") return `${HEAD} Bonjour ${c.firstName}, votre ${noun} du ${c.when} est annulé. Réservez de nouveau : bookfront.ca/demo-shop ${STOP}`;
  if (lang === "es") return `${HEAD} Hola ${c.firstName}, su ${noun} del ${c.when} está cancelada. Reserve de nuevo: bookfront.ca/demo-shop ${STOP}`;
  return `${HEAD} Hi ${c.firstName}, your ${noun} for ${c.when} is cancelled. Book again: bookfront.ca/demo-shop ${STOP}`;
}

/** A reminder sent on request from the manage page, so a visitor can see it without waiting days. */
export function previewText(kind: ReminderKind, c: TextContext): string {
  const { lang } = wording(c);
  const label = kind === "7d" ? "7-day" : kind === "3d" ? "3-day" : "1-day";
  const stamp =
    lang === "fr" ? `(Aperçu du rappel ${label})`
    : lang === "es" ? `(Vista previa del recordatorio ${label})`
    : `(Preview of your ${label} reminder)`;
  return reminderText(kind, c).replace(HEAD, `${HEAD} ${stamp}`);
}
