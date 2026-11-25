/**
 * The demo shop's server side: slots, bookings, texts and the reminder run. Server only.
 * Cal.com is the calendar of record; Supabase holds the booking and its text history; Twilio
 * sends the texts. Each piece can fail without losing the booking:
 * - Cal.com down: slots come from the fixed hours, and the booking is flagged for a manual add.
 * - Twilio down or the person opted out: the booking stands; the log records why no text went.
 */
import { after } from "next/server";
import { calBook, calCancel, calReschedule, calSlots } from "@/lib/demo-shop/calcom";
import {
  APPT_30_MIN,
  DEMO_SHOP,
  appointmentTypeOf,
  bookedText,
  cancelledText,
  confirmedText,
  dueReminder,
  firstNameOf,
  previewText,
  reminderText,
  rescheduledText,
  whenText,
  type AppointmentType,
  type BookingLocale,
  type BookingStatus,
  type ReminderKind,
  type TextContext,
} from "@/lib/demo-shop/reminders";
import { bookable, dateInZone, fallbackSlots, withoutOverlaps } from "@/lib/demo-shop/slots";
import { CUSTOMER_REPLY_TO, buildCustomerEmail, buildIcs, type CustomerEmailKind } from "@/lib/demo-shop/customer-email";
import { dbCount, dbInsert, dbSelect, dbUpdate } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { displayPhone, providerForType, sendDemoSms } from "@/lib/sms";
import { createShortLink, extendShortLink, shortDisplay } from "@/lib/short-links";
import { addDays } from "@/lib/time/local";

export interface DemoBooking {
  id: string;
  token: string;
  name: string;
  phone: string;
  email: string;
  sms_consent: boolean;
  starts_at: string;
  status: BookingStatus;
  cal_uid: string | null;
  reminders_sent: string[];
  previews_sent: number;
  short_code?: string | null;
  /** Absent on rows written before migration 0007. Those are 15-minute calls. */
  appointment_type?: AppointmentType | null;
  locale?: BookingLocale | null;
  created_at: string;
}

/** Cost guards for a public form that sends real texts. */
const LIMITS = {
  activePerPhone: 2,
  newPerPhonePerDay: 3,
  textsPerDay: 300,
  previewsPerBooking: 3,
};

const TOKEN = /^[a-f0-9]{20}$/;
const enc = encodeURIComponent;

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
}

export function manageUrl(token: string): string {
  return `${appUrl()}/d/${token}`;
}

/** A short link stays live until two days after the booking's time. */
const linkExpiry = (b: Pick<DemoBooking, "starts_at">) => new Date(new Date(b.starts_at).getTime() + 2 * 86_400_000);

/** The link shown in this booking's texts: bookfront.ca/b/<code>, made once. Falls back to the full link if the database can't. */
async function textLink(b: DemoBooking): Promise<string> {
  if (b.short_code) return shortDisplay(b.short_code);
  try {
    const code = await createShortLink(manageUrl(b.token), linkExpiry(b));
    await dbUpdate("demo_bookings", `id=eq.${b.id}`, { short_code: code });
    b.short_code = code;
    return shortDisplay(code);
  } catch (err) {
    console.error("[demo-shop] short link failed", err);
    return manageUrl(b.token);
  }
}

function typeOf(b: Pick<DemoBooking, "appointment_type">): AppointmentType {
  return appointmentTypeOf(b.appointment_type);
}

/** French and Spanish apply to the 30-minute appointment. The 15-minute call stays in English. */
function localeOf(b: Pick<DemoBooking, "appointment_type" | "locale">): BookingLocale {
  if (typeOf(b) !== "appt_30") return "en";
  return b.locale === "fr" || b.locale === "es" ? b.locale : "en";
}

function eventSlug(type: AppointmentType): string {
  if (type === "appt_30") return process.env.CAL_APPT_30_SLUG?.trim() || "";
  return DEMO_SHOP.calEventSlug;
}

async function textContext(b: DemoBooking): Promise<TextContext> {
  const locale = localeOf(b);
  return {
    firstName: firstNameOf(b.name),
    when: whenText(new Date(b.starts_at), DEMO_SHOP.timeZone, locale),
    url: await textLink(b),
    confirmed: b.status === "confirmed",
    type: typeOf(b),
    locale,
  };
}

// ── Slots ────────────────────────────────────────────────────────────
/** 30-minute times: the Cal.com event when CAL_APPT_30_SLUG is set, otherwise our own hours. */
async function openAppt30Slots(now: Date): Promise<{ slots: string[]; source: "calendar" | "fixed-hours" }> {
  const from = dateInZone(now, DEMO_SHOP.timeZone);
  const to = addDays(from, DEMO_SHOP.horizonDays);
  const slug = eventSlug("appt_30");
  if (slug) {
    const live = await calSlots(from, to, slug);
    if (live) return { slots: bookable(live, now), source: "calendar" };
  }
  const since = enc(now.toISOString());
  const withType = await dbSelect<{ starts_at: string; appointment_type?: string | null }>(
    "demo_bookings",
    `status=neq.cancelled&starts_at=gte.${since}&select=starts_at,appointment_type`,
  ).catch(() => null);
  const rows = withType ?? (await dbSelect<{ starts_at: string }>(
    "demo_bookings",
    `status=neq.cancelled&starts_at=gte.${since}&select=starts_at`,
  ).catch(() => [])).map((row) => ({ starts_at: row.starts_at, appointment_type: "call_15" as const }));
  const grid = fallbackSlots(from, to, [], APPT_30_MIN);
  const taken = rows.map((row) => ({
    startIso: row.starts_at,
    durationMin: row.appointment_type === "appt_30" ? APPT_30_MIN : DEMO_SHOP.durationMin,
  }));
  return { slots: bookable(withoutOverlaps(grid, APPT_30_MIN, taken), now), source: "fixed-hours" };
}

export async function openSlots(now: Date = new Date(), type: AppointmentType = "call_15"): Promise<{ slots: string[]; source: "calendar" | "fixed-hours" }> {
  if (type === "appt_30") return openAppt30Slots(now);
  const from = dateInZone(now, DEMO_SHOP.timeZone);
  const to = addDays(from, DEMO_SHOP.horizonDays);
  const live = await calSlots(from, to);
  if (live) return { slots: bookable(live, now), source: "calendar" };
  const taken = await dbSelect<{ starts_at: string }>(
    "demo_bookings",
    `status=neq.cancelled&starts_at=gte.${enc(now.toISOString())}&select=starts_at`,
  ).catch(() => []);
  return { slots: bookable(fallbackSlots(from, to, taken.map((t) => t.starts_at)), now), source: "fixed-hours" };
}

// ── After the response ───────────────────────────────────────────────
/**
 * Runs slow side effects (texts, owner emails) once the visitor has their answer. Uses Next's
 * after() so the self-hosted Node server keeps the work alive; outside a request (tests, scripts)
 * it just starts the work. A failure here is logged and never undoes a booking.
 */
export function runAfterResponse(label: string, work: () => Promise<unknown>): void {
  const safe = async () => {
    try {
      await work();
    } catch (err) {
      console.error(`[demo-shop] ${label} failed`, err);
    }
  };
  try {
    after(safe);
  } catch {
    void safe();
  }
}

/** Confirmation email to the person who booked (WEB-079). Not gated by text consent: it is a receipt for their own booking. */
async function emailCustomer(b: DemoBooking, kind: CustomerEmailKind): Promise<boolean> {
  if (!b.email) return false;
  const locale = localeOf(b);
  const type = typeOf(b);
  const link = kind === "cancelled" ? `${appUrl()}/demo-shop` : manageUrl(b.token);
  const { subject, text: body } = buildCustomerEmail({ kind, name: b.name, startsAt: b.starts_at, type, locale, manageUrl: link });
  const attachments =
    kind === "cancelled"
      ? undefined
      : [{ filename: "appointment.ics", content: Buffer.from(buildIcs({ uid: b.token, startsAt: b.starts_at, type, locale, manageUrl: link, sequence: kind === "rescheduled" ? Math.floor(Date.now() / 1000) : 0 })).toString("base64") }];
  return sendEmail({ to: [b.email], replyTo: CUSTOMER_REPLY_TO, subject, text: body, attachments });
}

// ── Texts ────────────────────────────────────────────────────────────
/** `body` is built lazily so no short link is made for a text that will not go out. */
async function text(b: DemoBooking, kind: string, build: (c: TextContext) => string): Promise<boolean> {
  if (!b.sms_consent) return false;
  // Someone who replied STOP to our VoIP.ms number is never texted, whatever the booking says.
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const [stopped, sentToday] = await Promise.all([
    dbCount("sms_optouts", `phone=eq.${enc(b.phone)}`).catch(() => 0),
    dbCount("sms_log", `ok=is.true&created_at=gte.${enc(since)}`).catch(() => 0),
  ]);
  if (stopped > 0) return false;
  const type = typeOf(b);
  const body = build(await textContext(b));
  const result = sentToday >= LIMITS.textsPerDay ? { ok: false, error: "daily_cap" } : await sendDemoSms(b.phone, body, type);
  await dbInsert("sms_log", {
    booking_id: b.id,
    kind,
    to_phone: b.phone,
    body,
    provider: providerForType(type),
    twilio_sid: "sid" in result ? (result.sid ?? null) : null,
    ok: result.ok,
    error: result.error ?? null,
  }).catch((err) => console.error("[demo-shop] sms_log failed", err));
  // 21610 = the person replied STOP. Respect it: no further texts for this booking.
  if (result.error === "21610") {
    await dbUpdate("demo_bookings", `id=eq.${b.id}`, { sms_consent: false, updated_at: new Date().toISOString() }).catch(() => undefined);
  }
  return result.ok;
}

// ── Booking ──────────────────────────────────────────────────────────
export type BookError = "slot_taken" | "too_many" | "unavailable";

export async function createBooking(input: {
  name: string;
  phone: string;
  email: string;
  smsConsent: boolean;
  startIso: string;
  appointmentType?: AppointmentType;
  locale?: BookingLocale;
}): Promise<{ booking: DemoBooking; texted: boolean } | { error: BookError }> {
  const now = new Date();
  const type: AppointmentType = input.appointmentType === "appt_30" ? "appt_30" : "call_15";
  const locale: BookingLocale = type === "appt_30" && (input.locale === "fr" || input.locale === "es") ? input.locale : "en";
  const since = new Date(now.getTime() - 86_400_000).toISOString();
  // The guard counts and the slot list do not depend on each other, so they run together.
  const [active, recent, { slots, source }] = await Promise.all([
    dbCount("demo_bookings", `phone=eq.${enc(input.phone)}&status=neq.cancelled&starts_at=gte.${enc(now.toISOString())}`),
    dbCount("demo_bookings", `phone=eq.${enc(input.phone)}&created_at=gte.${enc(since)}`),
    openSlots(now, type),
  ]);
  if (active >= LIMITS.activePerPhone || recent >= LIMITS.newPerPhonePerDay) return { error: "too_many" };
  if (!slots.includes(new Date(input.startIso).toISOString())) return { error: "slot_taken" };

  // The calendar first: if Cal.com refuses the time, nothing else happens.
  const slug = eventSlug(type);
  const cal = source === "calendar" ? await calBook({ startIso: input.startIso, name: input.name, email: input.email, phone: input.phone, eventTypeSlug: slug || undefined }) : null;
  if (source === "calendar" && !cal) return { error: "slot_taken" };

  let booking: DemoBooking;
  try {
    // The 15-minute call omits the new columns so a database that has not run migration 0007 still books.
    const row: Record<string, unknown> = {
      name: input.name,
      phone: input.phone,
      email: input.email,
      sms_consent: input.smsConsent,
      sms_consent_at: input.smsConsent ? now.toISOString() : null,
      starts_at: input.startIso,
      cal_uid: cal?.uid ?? null,
    };
    if (type === "appt_30") {
      row.appointment_type = "appt_30";
      row.locale = locale;
    }
    booking = await dbInsert<DemoBooking>("demo_bookings", row);
  } catch (err) {
    console.error("[demo-shop] booking not saved", err);
    if (cal) await calCancel(cal.uid);
    return { error: "unavailable" };
  }
  booking = { ...booking, appointment_type: booking.appointment_type ?? type, locale: booking.locale ?? locale };

  const when = whenText(new Date(booking.starts_at));
  const calendarLine = cal
    ? `On your Cal.com calendar: yes (${cal.meetingUrl || "no meeting link"})`
    : type === "appt_30"
      ? "On your Cal.com calendar: no. Set CAL_APPT_30_SLUG to put this 30-minute appointment on the calendar. Until then it uses our own times."
      : "On your Cal.com calendar: NO. Cal.com could not be reached, add this call by hand.";
  // The visitor is answered now; the text and the owner email follow (each guarded and logged).
  runAfterResponse("booking text", () => text(booking, "booked", bookedText));
  runAfterResponse("booking customer email", () => emailCustomer(booking, "booked"));
  runAfterResponse("booking email", () =>
    sendEmail({
      to: notifyRecipients(),
      replyTo: booking.email,
      subject: type === "appt_30" ? `Demo shop 30-min appointment: ${booking.name}, ${when}` : `Demo shop booking: ${booking.name}, ${when}`,
      text: [
        type === "appt_30"
          ? `${booking.name} booked a 30-minute appointment in the demo shop. Texts go through VoIP.ms (403 number).`
          : `${booking.name} booked a free 15-minute call in the demo shop.`,
        "",
        `When: ${when} (Alberta time)`,
        `Phone: ${displayPhone(booking.phone)}`,
        `Email: ${booking.email}`,
        `Agreed to texts: ${booking.sms_consent ? "yes" : "no"}`,
        calendarLine,
        `Their manage link: ${manageUrl(booking.token)}`,
      ].join("\n"),
    }),
  );
  // "texted" now means "a text is on its way": true when they agreed to texts.
  return { booking, texted: booking.sms_consent };
}

export async function findBooking(token: string): Promise<DemoBooking | null> {
  if (!TOKEN.test(token)) return null;
  const rows = await dbSelect<DemoBooking>("demo_bookings", `token=eq.${token}&select=*`);
  return rows[0] ?? null;
}

async function save(b: DemoBooking, patch: Partial<DemoBooking>): Promise<DemoBooking> {
  const rows = await dbUpdate<DemoBooking>("demo_bookings", `id=eq.${b.id}`, { ...patch, updated_at: new Date().toISOString() });
  return rows[0] ?? { ...b, ...patch };
}

const isOver = (b: DemoBooking, now: Date) => new Date(b.starts_at) <= now;

export type ManageError = "not_found" | "closed" | "slot_taken" | "limit";

export async function confirmBooking(token: string): Promise<{ booking: DemoBooking } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  if (b.status === "cancelled" || isOver(b, new Date())) return { error: "closed" };
  if (b.status === "confirmed") return { booking: b };
  const booking = await save(b, { status: "confirmed" });
  runAfterResponse("confirm text", () => text(booking, "confirmed", confirmedText));
  return { booking };
}

export async function cancelBooking(token: string): Promise<{ booking: DemoBooking } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  if (b.status === "cancelled") return { booking: b };
  if (isOver(b, new Date())) return { error: "closed" };
  if (b.cal_uid) await calCancel(b.cal_uid);
  const booking = await save(b, { status: "cancelled" });
  const what = typeOf(b) === "appt_30" ? "30-minute appointment" : "call";
  runAfterResponse("cancel text", () => text(booking, "cancelled", cancelledText));
  runAfterResponse("cancel customer email", () => emailCustomer(booking, "cancelled"));
  runAfterResponse("cancel email", () =>
    sendEmail({
      to: notifyRecipients(),
      subject: `Demo shop: ${b.name} cancelled ${whenText(new Date(b.starts_at))}`,
      text: `${b.name} (${displayPhone(b.phone)}, ${b.email}) cancelled their ${what} on ${whenText(new Date(b.starts_at))}. No more reminders will be sent.`,
    }),
  );
  return { booking };
}

export async function rescheduleBooking(token: string, startIso: string): Promise<{ booking: DemoBooking } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  const now = new Date();
  if (b.status === "cancelled" || isOver(b, now)) return { error: "closed" };
  const { slots, source } = await openSlots(now, typeOf(b));
  const iso = new Date(startIso).toISOString();
  if (!slots.includes(iso)) return { error: "slot_taken" };

  let calUid = b.cal_uid;
  if (source === "calendar") {
    const slug = eventSlug(typeOf(b));
    const moved = b.cal_uid
      ? await calReschedule(b.cal_uid, iso)
      : await calBook({ startIso: iso, name: b.name, email: b.email, phone: b.phone, eventTypeSlug: slug || undefined });
    if (!moved) return { error: "slot_taken" };
    calUid = moved.uid;
  }
  const from = whenText(new Date(b.starts_at));
  // A moved call starts fresh: reminders for the new time, and the new time counts as agreed.
  const booking = await save(b, { starts_at: iso, cal_uid: calUid, status: "confirmed", reminders_sent: [], created_at: now.toISOString() });
  if (booking.short_code) await extendShortLink(booking.short_code, linkExpiry(booking)).catch(() => undefined);
  runAfterResponse("reschedule text", () => text(booking, "rescheduled", rescheduledText));
  runAfterResponse("reschedule customer email", () => emailCustomer(booking, "rescheduled"));
  runAfterResponse("reschedule email", () =>
    sendEmail({
      to: notifyRecipients(),
      subject: `Demo shop: ${b.name} moved to ${whenText(new Date(iso))}`,
      text: `${b.name} (${displayPhone(b.phone)}, ${b.email}) moved their ${typeOf(b) === "appt_30" ? "30-minute appointment" : "call"} from ${from} to ${whenText(new Date(iso))}.`,
    }),
  );
  return { booking };
}

/** Sends one reminder now, on request, so a visitor sees it without waiting days. */
export async function previewReminder(token: string, kind: ReminderKind): Promise<{ booking: DemoBooking; texted: boolean } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  if (b.status === "cancelled" || isOver(b, new Date()) || !b.sms_consent) return { error: "closed" };
  if (b.previews_sent >= LIMITS.previewsPerBooking) return { error: "limit" };
  const booking = await save(b, { previews_sent: b.previews_sent + 1 });
  const texted = await text(booking, `preview_${kind}`, (c) => previewText(kind, c));
  return { booking, texted };
}

// ── The reminder run (every few minutes, from the server's scheduler) ──
export async function runReminders(now: Date = new Date()): Promise<{ checked: number; sent: number }> {
  const rows = await dbSelect<DemoBooking>(
    "demo_bookings",
    `status=neq.cancelled&sms_consent=is.true&starts_at=gt.${enc(now.toISOString())}&starts_at=lte.${enc(new Date(now.getTime() + 8 * 86_400_000).toISOString())}&select=*`,
  );
  let sent = 0;
  for (const b of rows) {
    const { send, mark } = dueReminder(
      { startsAt: new Date(b.starts_at), createdAt: new Date(b.created_at), status: b.status, smsConsent: b.sms_consent, remindersSent: b.reminders_sent },
      now,
    );
    if (mark.length === 0) continue;
    // Record first, then send: a crash between the two skips one reminder instead of repeating it.
    const booking = await save(b, { reminders_sent: [...b.reminders_sent, ...mark] });
    if (send && (await text(booking, `reminder_${send}`, (c) => reminderText(send, c)))) sent += 1;
  }
  return { checked: rows.length, sent };
}
