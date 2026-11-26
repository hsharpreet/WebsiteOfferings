/**
 * WEB-027 follow-up (run 45): the text from Bookfront's own Twilio number when someone books, moves or
 * cancels a free call with Harry in Cal.com (the (855) 772-2650 AI agent books into the same Cal.com
 * event). Triggered by a Cal.com webhook, which fires for every booking however it was made.
 * Everything here is pure except `processCalWebhook`, which gets its database and sender passed in.
 * Quiet hours: NOT applied. The text is a direct reply to the person's own booking, so it goes
 * straight away (owner brief, run 45: "if too complex, send immediately").
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { DEMO_SHOP, whenText, type BookingLocale } from "@/lib/demo-shop/reminders";
import { normalisePhone } from "@/lib/sms";
import { BOOKFRONT_SENDER } from "@/lib/sms-templates";

export type CalTextEvent = "booked" | "rescheduled" | "cancelled";

const TRIGGERS: Record<string, CalTextEvent> = {
  BOOKING_CREATED: "booked",
  BOOKING_RESCHEDULED: "rescheduled",
  BOOKING_CANCELLED: "cancelled",
};

/** Cal.com's X-Cal-Signature-256: hex HMAC-SHA256 of the raw body with the webhook secret. */
export function signCalBody(rawBody: string, secret: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

export function verifyCalSignature(rawBody: string, secret: string, given: string | null): boolean {
  if (!secret || !given) return false;
  const a = Buffer.from(signCalBody(rawBody, secret), "hex");
  const b = Buffer.from(given.trim(), "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Event slugs that get a text (env CALCOM_EVENT_SLUGS, comma separated). Default: the free 15-minute call. */
export function allowedSlugs(env: string | undefined = process.env.CALCOM_EVENT_SLUGS): string[] {
  const list = (env ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.length ? list : [DEMO_SHOP.calEventSlug];
}

export interface CalJob {
  event: CalTextEvent;
  uid: string;
  startIso: string;
  /** E.164, or null when the booking has no usable number. */
  phone: string | null;
  lang: BookingLocale;
}

export type CalParse = { kind: "ignore"; reason: string } | { kind: "job"; job: CalJob };

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown): string => (typeof v === "string" ? v : "");

function responseValue(v: unknown): string {
  return str(obj(v).value) || str(v);
}

function firstAttendee(payload: Obj): Obj {
  return obj(Array.isArray(payload.attendees) ? payload.attendees[0] : undefined);
}

/** The attendee's phone: attendee field first, then the booking-form answers. */
function findPhone(payload: Obj): string | null {
  const attendee = firstAttendee(payload);
  const responses = obj(payload.responses);
  const fields = obj(payload.bookingFieldsResponses);
  const candidates = [
    str(attendee.phoneNumber),
    responseValue(responses.attendeePhoneNumber),
    responseValue(responses.phone),
    responseValue(fields.attendeePhoneNumber),
    responseValue(fields.phone),
  ];
  for (const c of candidates) {
    const n = c ? normalisePhone(c) : null;
    if (n) return n;
  }
  return null;
}

export function calLanguage(payload: Obj): BookingLocale {
  const attendee = firstAttendee(payload);
  const code = (str(obj(attendee.language).locale) || str(attendee.language) || str(payload.language)).toLowerCase().slice(0, 2);
  return code === "fr" ? "fr" : code === "es" ? "es" : "en";
}

/** Turns a Cal.com webhook body into a job, or says why we ignore it (PING, other event type, demo shop, bad data). */
export function parseCalWebhook(body: unknown, slugs: string[] = allowedSlugs()): CalParse {
  const top = obj(body);
  const event = TRIGGERS[str(top.triggerEvent)];
  if (!event) return { kind: "ignore", reason: "trigger" };
  const payload = obj(top.payload);
  const slug = (str(payload.type) || str(obj(payload.eventType).slug)).toLowerCase();
  if (!slugs.includes(slug)) return { kind: "ignore", reason: "event_type" };
  // The demo shop books and texts for itself (its own Cal.com bookings carry this tag).
  if (str(obj(payload.metadata).source) === "bookfront-demo-shop") return { kind: "ignore", reason: "demo_shop" };
  const uid = str(payload.uid);
  const startIso = str(payload.startTime);
  if (!uid || Number.isNaN(Date.parse(startIso))) return { kind: "ignore", reason: "bad_payload" };
  return {
    kind: "job",
    job: { event, uid, startIso: new Date(startIso).toISOString(), phone: findPhone(payload), lang: calLanguage(payload) },
  };
}

const STOP: Record<BookingLocale, string> = {
  en: "Reply STOP to opt out.",
  fr: "Répondez STOP pour vous désabonner.",
  es: "Responda STOP para cancelar.",
};

export function rescheduleLink(uid: string): string {
  return `https://cal.com/reschedule/${encodeURIComponent(uid)}`;
}

/** The text. English fits one 160-character text; French and Spanish accents may need two parts. */
export function calText(event: CalTextEvent, startIso: string, uid: string, lang: BookingLocale): string {
  const when = `${whenText(new Date(startIso), DEMO_SHOP.timeZone, lang)} MT`;
  const p = `${BOOKFRONT_SENDER}: `;
  const link = rescheduleLink(uid);
  const stop = STOP[lang];
  const book = "bookfront.ca";
  if (lang === "fr") {
    if (event === "booked") return `${p}votre appel avec Harry est réservé : ${when}. Modifier : ${link} ${stop}`;
    if (event === "rescheduled") return `${p}votre appel avec Harry est déplacé : ${when}. Modifier : ${link} ${stop}`;
    return `${p}votre appel avec Harry (${when}) est annulé. Réservez à nouveau : ${book} ${stop}`;
  }
  if (lang === "es") {
    if (event === "booked") return `${p}su llamada con Harry está reservada: ${when}. Cambiar: ${link} ${stop}`;
    if (event === "rescheduled") return `${p}su llamada con Harry se movió: ${when}. Cambiar: ${link} ${stop}`;
    return `${p}su llamada con Harry (${when}) fue cancelada. Reserve de nuevo: ${book} ${stop}`;
  }
  if (event === "booked") return `${p}your call with Harry is booked: ${when}. Change: ${link} ${stop}`;
  if (event === "rescheduled") return `${p}your call with Harry moved to ${when}. Change: ${link} ${stop}`;
  return `${p}your call with Harry (${when}) is cancelled. Book again: ${book} ${stop}`;
}

export interface CalDeps {
  /** True when this uid belongs to a demo-shop booking (those send their own texts). */
  isDemoBooking: (uid: string) => Promise<boolean>;
  isOptedOut: (phone: string) => Promise<boolean>;
  /** Records the key; false when it already existed (a duplicate delivery). */
  claim: (key: string, job: CalJob) => Promise<boolean>;
  release: (key: string) => Promise<void>;
  setStatus: (key: string, status: string) => Promise<void>;
  send: (to: string, body: string) => Promise<{ ok: boolean; sid?: string; error?: string }>;
  log: (row: { kind: string; to_phone: string; body: string; twilio_sid: string | null; ok: boolean; error: string | null }) => Promise<void>;
}

export type CalOutcome = "sent" | "duplicate" | "no_phone" | "opted_out" | "demo_shop" | "failed";

/** Sends at most one text per (event, booking uid). A failed send releases the key so a retry can send. */
export async function processCalWebhook(job: CalJob, deps: CalDeps): Promise<CalOutcome> {
  const key = `${job.event}:${job.uid}`;
  if (await deps.isDemoBooking(job.uid)) return "demo_shop";
  if (!(await deps.claim(key, job))) return "duplicate";
  if (!job.phone) {
    await deps.setStatus(key, "no_phone");
    console.warn("[calcom] no phone on booking, text skipped", job.event);
    return "no_phone";
  }
  if (await deps.isOptedOut(job.phone)) {
    await deps.setStatus(key, "opted_out");
    return "opted_out";
  }
  const body = calText(job.event, job.startIso, job.uid, job.lang);
  const res = await deps.send(job.phone, body);
  await deps
    .log({ kind: `calcom_${job.event}`, to_phone: job.phone, body, twilio_sid: res.sid ?? null, ok: res.ok, error: res.error ?? null })
    .catch((e) => console.error("[calcom] sms_log failed", e));
  if (res.ok) {
    await deps.setStatus(key, "sent");
    return "sent";
  }
  if (res.error === "21610") {
    // Twilio itself blocks people who replied STOP.
    await deps.setStatus(key, "opted_out");
    return "opted_out";
  }
  await deps.release(key);
  return "failed";
}
