/**
 * The demo shop's server side: slots, bookings, texts and the reminder run. Server only.
 * Cal.com is the calendar of record; Supabase holds the booking and its text history; Twilio
 * sends the texts. Each piece can fail without losing the booking:
 * - Cal.com down: slots come from the fixed hours, and the booking is flagged for a manual add.
 * - Twilio down or the person opted out: the booking stands; the log records why no text went.
 */
import { calBook, calCancel, calReschedule, calSlots } from "@/lib/demo-shop/calcom";
import {
  DEMO_SHOP,
  bookedText,
  cancelledText,
  confirmedText,
  dueReminder,
  firstNameOf,
  previewText,
  reminderText,
  rescheduledText,
  whenText,
  type BookingStatus,
  type ReminderKind,
  type TextContext,
} from "@/lib/demo-shop/reminders";
import { bookable, dateInZone, fallbackSlots } from "@/lib/demo-shop/slots";
import { dbCount, dbInsert, dbSelect, dbUpdate } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { demoProvider, displayPhone, sendDemoSms } from "@/lib/sms";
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

async function textContext(b: DemoBooking): Promise<TextContext> {
  return { firstName: firstNameOf(b.name), when: whenText(new Date(b.starts_at)), url: await textLink(b), confirmed: b.status === "confirmed" };
}

// ── Slots ────────────────────────────────────────────────────────────
export async function openSlots(now: Date = new Date()): Promise<{ slots: string[]; source: "calendar" | "fixed-hours" }> {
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

// ── Texts ────────────────────────────────────────────────────────────
/** `body` is built lazily so no short link is made for a text that will not go out. */
async function text(b: DemoBooking, kind: string, build: (c: TextContext) => string): Promise<boolean> {
  if (!b.sms_consent) return false;
  // Someone who replied STOP to our VoIP.ms number is never texted, whatever the booking says.
  const stopped = await dbCount("sms_optouts", `phone=eq.${enc(b.phone)}`).catch(() => 0);
  if (stopped > 0) return false;
  const since = new Date(Date.now() - 86_400_000).toISOString();
  const sentToday = await dbCount("sms_log", `ok=is.true&created_at=gte.${enc(since)}`).catch(() => 0);
  const body = build(await textContext(b));
  const result = sentToday >= LIMITS.textsPerDay ? { ok: false, error: "daily_cap" } : await sendDemoSms(b.phone, body);
  await dbInsert("sms_log", {
    booking_id: b.id,
    kind,
    to_phone: b.phone,
    body,
    provider: demoProvider(),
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
}): Promise<{ booking: DemoBooking; texted: boolean } | { error: BookError }> {
  const now = new Date();
  const since = new Date(now.getTime() - 86_400_000).toISOString();
  const [active, recent] = await Promise.all([
    dbCount("demo_bookings", `phone=eq.${enc(input.phone)}&status=neq.cancelled&starts_at=gte.${enc(now.toISOString())}`),
    dbCount("demo_bookings", `phone=eq.${enc(input.phone)}&created_at=gte.${enc(since)}`),
  ]);
  if (active >= LIMITS.activePerPhone || recent >= LIMITS.newPerPhonePerDay) return { error: "too_many" };

  const { slots, source } = await openSlots(now);
  if (!slots.includes(new Date(input.startIso).toISOString())) return { error: "slot_taken" };

  // The calendar first: if Cal.com refuses the time, nothing else happens.
  const cal = source === "calendar" ? await calBook({ startIso: input.startIso, name: input.name, email: input.email, phone: input.phone }) : null;
  if (source === "calendar" && !cal) return { error: "slot_taken" };

  let booking: DemoBooking;
  try {
    booking = await dbInsert<DemoBooking>("demo_bookings", {
      name: input.name,
      phone: input.phone,
      email: input.email,
      sms_consent: input.smsConsent,
      sms_consent_at: input.smsConsent ? now.toISOString() : null,
      starts_at: input.startIso,
      cal_uid: cal?.uid ?? null,
    });
  } catch (err) {
    console.error("[demo-shop] booking not saved", err);
    if (cal) await calCancel(cal.uid);
    return { error: "unavailable" };
  }

  const texted = await text(booking, "booked", bookedText);
  await sendEmail({
    to: notifyRecipients(),
    replyTo: booking.email,
    subject: `Demo shop booking: ${booking.name}, ${whenText(new Date(booking.starts_at))}`,
    text: [
      `${booking.name} booked a free 15-minute call in the demo shop.`,
      "",
      `When: ${whenText(new Date(booking.starts_at))} (Alberta time)`,
      `Phone: ${displayPhone(booking.phone)}`,
      `Email: ${booking.email}`,
      `Agreed to texts: ${booking.sms_consent ? "yes" : "no"}`,
      cal ? `On your Cal.com calendar: yes (${cal.meetingUrl || "no meeting link"})` : "On your Cal.com calendar: NO. Cal.com could not be reached, add this call by hand.",
      `Their manage link: ${manageUrl(booking.token)}`,
    ].join("\n"),
  });
  return { booking, texted };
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
  await text(booking, "confirmed", confirmedText);
  return { booking };
}

export async function cancelBooking(token: string): Promise<{ booking: DemoBooking } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  if (b.status === "cancelled") return { booking: b };
  if (isOver(b, new Date())) return { error: "closed" };
  if (b.cal_uid) await calCancel(b.cal_uid);
  const booking = await save(b, { status: "cancelled" });
  await text(booking, "cancelled", cancelledText);
  await sendEmail({
    to: notifyRecipients(),
    subject: `Demo shop: ${b.name} cancelled ${whenText(new Date(b.starts_at))}`,
    text: `${b.name} (${displayPhone(b.phone)}, ${b.email}) cancelled their call on ${whenText(new Date(b.starts_at))}. No more reminders will be sent.`,
  });
  return { booking };
}

export async function rescheduleBooking(token: string, startIso: string): Promise<{ booking: DemoBooking } | { error: ManageError }> {
  const b = await findBooking(token);
  if (!b) return { error: "not_found" };
  const now = new Date();
  if (b.status === "cancelled" || isOver(b, now)) return { error: "closed" };
  const { slots, source } = await openSlots(now);
  const iso = new Date(startIso).toISOString();
  if (!slots.includes(iso)) return { error: "slot_taken" };

  let calUid = b.cal_uid;
  if (source === "calendar") {
    const moved = b.cal_uid
      ? await calReschedule(b.cal_uid, iso)
      : await calBook({ startIso: iso, name: b.name, email: b.email, phone: b.phone });
    if (!moved) return { error: "slot_taken" };
    calUid = moved.uid;
  }
  const from = whenText(new Date(b.starts_at));
  // A moved call starts fresh: reminders for the new time, and the new time counts as agreed.
  const booking = await save(b, { starts_at: iso, cal_uid: calUid, status: "confirmed", reminders_sent: [], created_at: now.toISOString() });
  if (booking.short_code) await extendShortLink(booking.short_code, linkExpiry(booking)).catch(() => undefined);
  await text(booking, "rescheduled", rescheduledText);
  await sendEmail({
    to: notifyRecipients(),
    subject: `Demo shop: ${b.name} moved to ${whenText(new Date(iso))}`,
    text: `${b.name} (${displayPhone(b.phone)}, ${b.email}) moved their call from ${from} to ${whenText(new Date(iso))}.`,
  });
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
