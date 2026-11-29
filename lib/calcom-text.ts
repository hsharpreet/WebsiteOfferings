/**
 * WEB-027 follow-up (run 45) + WEB-085 step 16 (per-shop webhook routing):
 * Texts the booker when a Cal.com booking is created, rescheduled or cancelled.
 *
 * - Bookfront's own call events (`CALCOM_EVENT_SLUGS`, default `15min`) keep the exact
 *   live 855 behaviour and wording ("Bookfront: your call with Harry ...").
 * - Client shops are mapped by Cal.com event owner (organizer email/username) or event slug
 *   via `CLIENT_CAL_SHOPS` (data map below) or the server-only `CALCOM_SHOP_MAP` JSON env var.
 * - Sender phone numbers NEVER live in git: each shop config names the server env var
 *   (`senderEnvVar`, e.g. `TWILIO_FROM_SHOP`) that holds its verified E.164 sender number.
 *   A client shop whose sender env var is missing is skipped (`no_sender`) and NEVER falls
 *   back to Bookfront's 855 number.
 *
 * Everything here is pure except `processCalWebhook`, which gets its database and sender passed in.
 * Quiet hours: NOT applied (direct reply to the person's own booking).
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { DEMO_SHOP, whenText, type BookingLocale } from "@/lib/demo-shop/reminders";
import { normalisePhone } from "@/lib/sms";
import { BOOKFRONT_SENDER } from "@/lib/sms-templates";

export type CalTextEvent = "booked" | "rescheduled" | "cancelled";

export const BOOKFRONT_SENDER_ENV = "TWILIO_FROM_NUMBER";

const ENV_VAR_NAME_RE = /^[A-Z][A-Z0-9_]*$/;

export interface CalShopConfig {
  /** Stable identifier, e.g. "bookfront" or "royal-fades". */
  id: string;
  /** Business name printed at the start of every text (e.g. "Royal Fades"). */
  shopName: string;
  /** Cal.com event slugs that belong to this shop (lowercased), e.g. ["royal-fade"]. */
  eventSlugs?: string[];
  /** Cal.com organizer / event owner email or username (lowercased). */
  ownerKeys?: string[];
  /**
   * Name of the server environment variable holding this shop's E.164 Twilio sender number.
   * Never store actual phone numbers in git.
   */
  senderEnvVar: string;
  /** IANA timezone for formatting the appointment time. Defaults to DEMO_SHOP.timeZone. */
  timeZone?: string;
  /** Short timezone label appended after the time, e.g. "MT". Defaults to "MT". */
  timeZoneLabel?: string;
  /** Website shown in the cancelled text ("Book again: ..."). Defaults to "bookfront.ca". */
  bookingHost?: string;
  /** True only for Bookfront's own call with Harry (keeps exact live 855 wording and sender). */
  isBookfrontCall?: boolean;
}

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

/** Event slugs that get a text for Bookfront's own call (env CALCOM_EVENT_SLUGS, comma separated). Default: 15min. */
export function allowedSlugs(env: string | undefined = process.env.CALCOM_EVENT_SLUGS): string[] {
  const list = (env ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return list.length ? list : [DEMO_SHOP.calEventSlug];
}

/** Bookfront's own call config (live 855 sender, exact Harry-call wording). */
export function bookfrontCalShop(slugs: string[] = allowedSlugs()): CalShopConfig {
  return {
    id: "bookfront",
    shopName: BOOKFRONT_SENDER,
    eventSlugs: slugs.map((s) => s.trim().toLowerCase()).filter(Boolean),
    senderEnvVar: BOOKFRONT_SENDER_ENV,
    timeZone: DEMO_SHOP.timeZone,
    timeZoneLabel: "MT",
    bookingHost: "bookfront.ca",
    isBookfrontCall: true,
  };
}

/**
 * Per-shop Cal.com webhook config map (add live Booking clients here once their Cal.com
 * event and verified sender env var are ready). Sender numbers NEVER live in git.
 */
export const CLIENT_CAL_SHOPS: readonly CalShopConfig[] = [];

type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown): string => (typeof v === "string" ? v : "");

function lowerList(v: unknown): string[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const out = v
    .map((item) => (typeof item === "string" ? item.trim().toLowerCase() : ""))
    .filter(Boolean);
  return out.length ? [...new Set(out)] : undefined;
}

/** Parses optional server-only `CALCOM_SHOP_MAP` JSON array. Rejects raw numbers in `senderEnvVar`. */
export function parseCalShopMapEnv(raw: string | undefined = process.env.CALCOM_SHOP_MAP): CalShopConfig[] {
  if (!raw?.trim()) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const out: CalShopConfig[] = [];
  for (const item of parsed) {
    const o = obj(item);
    const id = str(o.id).trim().toLowerCase();
    const shopName = str(o.shopName).trim();
    const senderEnvVar = str(o.senderEnvVar).trim();
    const eventSlugs = lowerList(o.eventSlugs);
    const ownerKeys = lowerList(o.ownerKeys);
    if (!id || !shopName || !ENV_VAR_NAME_RE.test(senderEnvVar)) continue;
    if (!eventSlugs && !ownerKeys) continue;
    out.push({
      id,
      shopName,
      ...(eventSlugs ? { eventSlugs } : {}),
      ...(ownerKeys ? { ownerKeys } : {}),
      senderEnvVar,
      ...(str(o.timeZone).trim() ? { timeZone: str(o.timeZone).trim() } : {}),
      ...(str(o.timeZoneLabel).trim() ? { timeZoneLabel: str(o.timeZoneLabel).trim() } : {}),
      ...(str(o.bookingHost).trim() ? { bookingHost: str(o.bookingHost).trim() } : {}),
      isBookfrontCall: false,
    });
  }
  return out;
}

/** Full ordered shop config map: Bookfront's own call + repo client configs + server env map. */
export function getCalShops(env: NodeJS.ProcessEnv = process.env): CalShopConfig[] {
  return [
    bookfrontCalShop(allowedSlugs(env.CALCOM_EVENT_SLUGS)),
    ...CLIENT_CAL_SHOPS,
    ...parseCalShopMapEnv(env.CALCOM_SHOP_MAP),
  ];
}

export interface CalJob {
  event: CalTextEvent;
  uid: string;
  startIso: string;
  /** E.164, or null when the booking has no usable number. */
  phone: string | null;
  lang: BookingLocale;
  /** Matched shop config; defaults to Bookfront's own call config when omitted. */
  shop?: CalShopConfig;
}

export type CalParse = { kind: "ignore"; reason: string } | { kind: "job"; job: CalJob };

function responseValue(v: unknown): string {
  return str(obj(v).value) || str(v);
}

function firstAttendee(payload: Obj): Obj {
  return obj(Array.isArray(payload.attendees) ? payload.attendees[0] : undefined);
}

/** Extracts lowercased organizer/owner identifiers (email, username) from a Cal.com webhook payload. */
export function findCalOwners(payload: Obj): string[] {
  const organizer = obj(payload.organizer);
  const eventOwner = obj(obj(payload.eventType).owner);
  const raw = [
    str(organizer.email),
    str(organizer.username),
    str(eventOwner.email),
    str(eventOwner.username),
  ];
  return [...new Set(raw.map((s) => s.trim().toLowerCase()).filter(Boolean))];
}

function listHas(list: readonly string[] | undefined, value: string): boolean {
  if (!list || list.length === 0 || !value) return false;
  return list.some((item) => item.trim().toLowerCase() === value);
}

function listIntersects(list: readonly string[] | undefined, values: ReadonlySet<string>): boolean {
  if (!list || list.length === 0 || values.size === 0) return false;
  return list.some((item) => values.has(item.trim().toLowerCase()));
}

/**
 * Picks the matching shop for a webhook event by event owner or slug.
 * Precedence:
 * 1. Client shop matching BOTH owner and slug (most specific).
 * 2. Client shop matching owner (when `eventSlugs` is omitted) or slug (when `ownerKeys` is omitted).
 * 3. Bookfront's own call config (slug match, keeping live 855 behaviour unchanged).
 */
export function resolveCalShop(
  slug: string,
  owners: readonly string[],
  shops: readonly CalShopConfig[],
): CalShopConfig | null {
  const cleanSlug = slug.trim().toLowerCase();
  const ownerSet = new Set(owners.map((o) => o.trim().toLowerCase()).filter(Boolean));

  const clientShops = shops.filter((s) => !s.isBookfrontCall);
  const bookfrontShops = shops.filter((s) => s.isBookfrontCall);

  for (const s of clientShops) {
    if (s.ownerKeys?.length && s.eventSlugs?.length) {
      if (listIntersects(s.ownerKeys, ownerSet) && listHas(s.eventSlugs, cleanSlug)) return s;
    }
  }
  for (const s of clientShops) {
    if (s.ownerKeys?.length && !s.eventSlugs?.length && listIntersects(s.ownerKeys, ownerSet)) return s;
  }
  for (const s of clientShops) {
    if (s.eventSlugs?.length && !s.ownerKeys?.length && listHas(s.eventSlugs, cleanSlug)) return s;
  }
  for (const s of bookfrontShops) {
    if (s.ownerKeys?.length && !listIntersects(s.ownerKeys, ownerSet)) continue;
    if (s.eventSlugs?.length && listHas(s.eventSlugs, cleanSlug)) return s;
  }
  return null;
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

function normalizeShopList(slugsOrShops?: readonly string[] | readonly CalShopConfig[]): readonly CalShopConfig[] {
  if (slugsOrShops === undefined) return getCalShops();
  if (slugsOrShops.length === 0) return [];
  if (typeof slugsOrShops[0] === "string") return [bookfrontCalShop([...(slugsOrShops as readonly string[])])];
  return slugsOrShops as readonly CalShopConfig[];
}

/** Turns a Cal.com webhook body into a job, or says why we ignore it (PING, other event type, demo shop, bad data). */
export function parseCalWebhook(
  body: unknown,
  slugsOrShops?: readonly string[] | readonly CalShopConfig[],
): CalParse {
  const top = obj(body);
  const event = TRIGGERS[str(top.triggerEvent)];
  if (!event) return { kind: "ignore", reason: "trigger" };
  const payload = obj(top.payload);
  const slug = (str(payload.type) || str(obj(payload.eventType).slug)).toLowerCase();
  const owners = findCalOwners(payload);
  const shop = resolveCalShop(slug, owners, normalizeShopList(slugsOrShops));
  if (!shop) return { kind: "ignore", reason: "event_type" };
  // The demo shop books and texts for itself (its own Cal.com bookings carry this tag).
  if (str(obj(payload.metadata).source) === "bookfront-demo-shop") return { kind: "ignore", reason: "demo_shop" };
  const uid = str(payload.uid);
  const startIso = str(payload.startTime);
  if (!uid || Number.isNaN(Date.parse(startIso))) return { kind: "ignore", reason: "bad_payload" };
  return {
    kind: "job",
    job: { event, uid, startIso: new Date(startIso).toISOString(), phone: findPhone(payload), lang: calLanguage(payload), shop },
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

/**
 * The text.
 * - For Bookfront's own calls (`!shop || shop.isBookfrontCall`): exact live 855 wording.
 * - For client shops: starts with `<shopName>:` and uses appointment wording in EN/FR/ES.
 * English fits one 160-character text; French and Spanish accents may need two parts.
 */
export function calText(
  event: CalTextEvent,
  startIso: string,
  uid: string,
  lang: BookingLocale,
  shop?: CalShopConfig,
): string {
  const link = rescheduleLink(uid);
  const stop = STOP[lang];

  if (!shop || shop.isBookfrontCall) {
    const when = `${whenText(new Date(startIso), DEMO_SHOP.timeZone, lang)} MT`;
    const p = `${BOOKFRONT_SENDER}: `;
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

  const tz = shop.timeZone || DEMO_SHOP.timeZone;
  const tzLabel = shop.timeZoneLabel || "MT";
  const when = `${whenText(new Date(startIso), tz, lang)} ${tzLabel}`;
  const p = `${shop.shopName}: `;
  const book = shop.bookingHost || "bookfront.ca";
  if (lang === "fr") {
    if (event === "booked") return `${p}votre rendez-vous est réservé : ${when}. Modifier : ${link} ${stop}`;
    if (event === "rescheduled") return `${p}votre rendez-vous est déplacé : ${when}. Modifier : ${link} ${stop}`;
    return `${p}votre rendez-vous (${when}) est annulé. Réservez à nouveau : ${book} ${stop}`;
  }
  if (lang === "es") {
    if (event === "booked") return `${p}su cita está reservada: ${when}. Cambiar: ${link} ${stop}`;
    if (event === "rescheduled") return `${p}su cita se movió: ${when}. Cambiar: ${link} ${stop}`;
    return `${p}su cita (${when}) fue cancelada. Reserve de nuevo: ${book} ${stop}`;
  }
  if (event === "booked") return `${p}your appointment is booked: ${when}. Change: ${link} ${stop}`;
  if (event === "rescheduled") return `${p}your appointment moved to ${when}. Change: ${link} ${stop}`;
  return `${p}your appointment (${when}) is cancelled. Book again: ${book} ${stop}`;
}

export interface CalDeps {
  /** True when this uid belongs to a demo-shop booking (those send their own texts). */
  isDemoBooking: (uid: string) => Promise<boolean>;
  isOptedOut: (phone: string) => Promise<boolean>;
  /** Records the key; false when it already existed (a duplicate delivery). */
  claim: (key: string, job: CalJob) => Promise<boolean>;
  release: (key: string) => Promise<void>;
  setStatus: (key: string, status: string) => Promise<void>;
  /** Sends one text. For client shops, `from` is that shop's verified sender from env (never Bookfront's 855). */
  send: (to: string, body: string, from?: string) => Promise<{ ok: boolean; sid?: string; error?: string }>;
  /** Reads a shop's sender phone number from its configured env var name. Defaults to `process.env[name]`. */
  resolveSender?: (envVar: string) => string | undefined;
  log: (row: { kind: string; to_phone: string; body: string; twilio_sid: string | null; ok: boolean; error: string | null }) => Promise<void>;
}

export type CalOutcome = "sent" | "duplicate" | "no_phone" | "no_sender" | "opted_out" | "demo_shop" | "failed";

/** Sends at most one text per (event, booking uid). A failed send releases the key so a retry can send. */
export async function processCalWebhook(job: CalJob, deps: CalDeps): Promise<CalOutcome> {
  const shop = job.shop ?? bookfrontCalShop();
  const isBookfront = Boolean(shop.isBookfrontCall);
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

  let from: string | undefined;
  if (!isBookfront) {
    const readSender = deps.resolveSender ?? ((envVar: string) => process.env[envVar]?.trim() || undefined);
    from = readSender(shop.senderEnvVar)?.trim();
    if (!from) {
      await deps.setStatus(key, "no_sender");
      console.warn("[calcom] no sender configured for shop, text skipped", shop.id, shop.senderEnvVar);
      return "no_sender";
    }
  }

  const body = calText(job.event, job.startIso, job.uid, job.lang, shop);
  const res = isBookfront ? await deps.send(job.phone, body) : await deps.send(job.phone, body, from);
  const kind = isBookfront ? `calcom_${job.event}` : `calcom_${shop.id}_${job.event}`;
  await deps
    .log({ kind, to_phone: job.phone, body, twilio_sid: res.sid ?? null, ok: res.ok, error: res.error ?? null })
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
