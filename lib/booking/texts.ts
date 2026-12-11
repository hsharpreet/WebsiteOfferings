import type { BookingRecord } from "@/lib/booking/save";
import { BOOKING_SMS_NUMBER } from "@/lib/booking/sms-consent";
import type { Locale } from "@/lib/i18n/types";
import { scrubText } from "@/lib/observability/scrub";
import { normalisePhone, type SmsResult } from "@/lib/sms";
import { localToUtc } from "@/lib/time/local";

/**
 * In-house booking texts on the shared Bookfront toll-free number (WEB-089 step 5).
 *
 * Rules:
 * - Every shop text starts `Bookfront for <Shop>:` (matches docs/19b-twilio-booking-number.md).
 * - Sent ONLY when the customer gave express `smsConsent` AND has not opted out globally (STOP).
 * - Never touches the live 855 sign-up number (`TWILIO_FROM_NUMBER`): uses `BOOKING_SMS_NUMBER`.
 * - Twilio sending stays DISABLED while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`.
 */

export const BOOKING_TEXT_KINDS = ["confirmation", "change", "cancel", "reminder_24h", "reminder_2h"] as const;
export type BookingTextKind = (typeof BOOKING_TEXT_KINDS)[number];

/**
 * After-visit review text (WEB-138). Kept out of `BOOKING_TEXT_KINDS`: those are appointment texts
 * that always carry a manage link and always build; this one needs a review link and may be skipped.
 */
export type ReviewTextKind = "review";

export interface ReviewTextContext {
  shopName: string;
  locale: Locale;
  /** The shop's Google "write a review" link. Empty or missing means no review text. */
  reviewUrl?: string;
  /** Customer's first name, if known. */
  firstName?: string;
}

export interface BookingTextContext {
  shopName: string;
  serviceName: string;
  durationMin: number;
  /** Date + time in the shop's timezone and customer's locale, e.g. "Mon, Nov 30 at 5:00 PM". */
  when: string;
  /** Short manage link without scheme, e.g. "bookfront.ca/m/x7k2p". */
  manageLink: string;
  locale: Locale;
  /** Whether the appointment is already confirmed (omits "Reply C to confirm" on 24 h reminder). */
  confirmed?: boolean;
}

/** Display link shown inside texts (no https://, matching docs/19b: `bookfront.ca/m/x7k2p`). */
export function manageLinkFor(token: string, appUrl: string = process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca"): string {
  const host = appUrl.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "") || "bookfront.ca";
  return `${host}/m/${token}`;
}

/**
 * Format a shop-local date + start minute for SMS in EN, FR or ES.
 * Normalises NBSP/NNBSP spaces to ASCII space so texts stay in GSM-7 instead of falling into UCS-2.
 */
export function formatBookingWhen(date: string, startMin: number, timeZone: string, locale: Locale = "en"): string {
  const at = localToUtc(date, startMin, timeZone);
  const clean = (s: string) => s.replace(/[\u00a0\u202f]/g, " ").replace(/\.(?=,|\s|$)/g, "").trim();

  if (locale === "fr") {
    const day = clean(
      new Intl.DateTimeFormat("fr-CA", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(at),
    );
    const h = Math.floor(startMin / 60) % 24;
    const m = startMin % 60;
    const clock = m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
    return `${day} à ${clock}`;
  }

  if (locale === "es") {
    const day = clean(
      new Intl.DateTimeFormat("es-CA", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(at),
    );
    const h24 = Math.floor(startMin / 60) % 24;
    const m = startMin % 60;
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const suffix = h24 < 12 ? "a.m." : "p.m.";
    return `${day} a las ${h12}:${String(m).padStart(2, "0")} ${suffix}`;
  }

  // English: matches docs/19b sample exactly ("Mon, Nov 30 at 5:00 PM").
  const day = clean(
    new Intl.DateTimeFormat("en-CA", { timeZone, weekday: "short", month: "short", day: "numeric" }).format(at),
  );
  const h24 = Math.floor(startMin / 60) % 24;
  const m = startMin % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const suffix = h24 < 12 ? "AM" : "PM";
  return `${day} at ${h12}:${String(m).padStart(2, "0")} ${suffix}`;
}

const FIRST_NAME_RE = /^[\p{L}'’-]{1,30}$/u;

/** `null` when the shop has no review link. ES mirrors EN for now. */
function buildReviewText({ shopName, locale, reviewUrl, firstName }: ReviewTextContext): string | null {
  const link = reviewUrl?.trim();
  if (!link) return null;
  const head = `Bookfront for ${shopName}:`;
  // The name was typed by whoever booked: anything but a plain name (a link, say) is left out.
  const typed = firstName?.trim().normalize("NFC") ?? "";
  const name = FIRST_NAME_RE.test(typed) ? typed : "";

  if (locale === "fr") {
    const opening = name ? `Bonjour ${name}, on espère` : "On espère";
    return `${head} ${opening} que votre visite s'est bien passée! Un petit avis Google nous aide beaucoup : ${link} Répondez STOP pour vous désabonner.`;
  }

  const opening = name ? `Hi ${name}, hope` : "Hope";
  return `${head} ${opening} your visit went well! A quick Google review helps a lot: ${link} Reply STOP to opt out.`;
}

/**
 * Build one booking text.
 * English confirmation, 24 h reminder and cancel match the samples in `docs/19b-twilio-booking-number.md`
 * and `BOOKING_SMS_SAMPLES` in `lib/booking/sms-consent.ts`.
 */
export function buildBookingText(kind: BookingTextKind, ctx: BookingTextContext): string;
export function buildBookingText(kind: ReviewTextKind, ctx: ReviewTextContext): string | null;
export function buildBookingText(
  kind: BookingTextKind | ReviewTextKind,
  input: BookingTextContext | ReviewTextContext,
): string | null {
  if (kind === "review") return buildReviewText(input as ReviewTextContext);
  const ctx = input as BookingTextContext;
  const head = `Bookfront for ${ctx.shopName}:`;
  const { serviceName, durationMin, when, manageLink, locale, confirmed } = ctx;

  if (locale === "fr") {
    switch (kind) {
      case "confirmation":
        return `${head} Rendez-vous confirmé pour ${when} (${serviceName}, ${durationMin} min). Modifier ou annuler : ${manageLink} Frais de msg/données possibles. Répondez STOP pour vous désabonner, HELP pour aide.`;
      case "change":
        return `${head} Votre ${serviceName} est déplacé au ${when}. Modifier ou annuler : ${manageLink} Répondez STOP pour vous désabonner.`;
      case "cancel":
        return `${head} Votre rendez-vous du ${when} est annulé. Réservez une autre heure : ${manageLink} Répondez STOP pour vous désabonner.`;
      case "reminder_24h":
        return confirmed
          ? `${head} Rappel : votre ${serviceName} est demain, ${when}. Modifier ou annuler : ${manageLink} Répondez STOP pour vous désabonner.`
          : `${head} Rappel : votre ${serviceName} est demain, ${when}. Modifier ou annuler : ${manageLink} Répondez C pour confirmer. Répondez STOP pour vous désabonner.`;
      case "reminder_2h":
        return `${head} Rappel : votre ${serviceName} est dans 2 heures (${when}). Modifier ou annuler : ${manageLink} Répondez STOP pour vous désabonner.`;
    }
  }

  if (locale === "es") {
    switch (kind) {
      case "confirmation":
        return `${head} Reserva confirmada para ${when} (${serviceName}, ${durationMin} min). Cambiar o cancelar: ${manageLink} Pueden aplicar tarifas de msg y datos. Responda STOP para cancelar, HELP para ayuda.`;
      case "change":
        return `${head} Su ${serviceName} ahora es el ${when}. Cambiar o cancelar: ${manageLink} Responda STOP para cancelar.`;
      case "cancel":
        return `${head} Su cita del ${when} fue cancelada. Reserve otro horario: ${manageLink} Responda STOP para cancelar.`;
      case "reminder_24h":
        return confirmed
          ? `${head} Recordatorio: su ${serviceName} es mañana, ${when}. Cambiar o cancelar: ${manageLink} Responda STOP para cancelar.`
          : `${head} Recordatorio: su ${serviceName} es mañana, ${when}. Cambiar o cancelar: ${manageLink} Responda C para confirmar. Responda STOP para cancelar.`;
      case "reminder_2h":
        return `${head} Recordatorio: su ${serviceName} es en 2 horas (${when}). Cambiar o cancelar: ${manageLink} Responda STOP para cancelar.`;
    }
  }

  switch (kind) {
    case "confirmation":
      return `${head} You're booked for ${when} (${serviceName}, ${durationMin} min). Change or cancel: ${manageLink} Msg & data rates may apply. Reply STOP to opt out, HELP for help.`;
    case "change":
      return `${head} Your ${serviceName} moved to ${when}. Change or cancel: ${manageLink} Reply STOP to opt out.`;
    case "cancel":
      return `${head} Your appointment on ${when} is cancelled. You can book a new time here: ${manageLink} Reply STOP to opt out.`;
    case "reminder_24h":
      return confirmed
        ? `${head} Reminder: your ${serviceName} is tomorrow, ${when}. Change or cancel: ${manageLink} Reply STOP to opt out.`
        : `${head} Reminder: your ${serviceName} is tomorrow, ${when}. Change or cancel: ${manageLink} Reply C to confirm. Reply STOP to opt out.`;
    case "reminder_2h":
      return `${head} Reminder: your ${serviceName} is in 2 hours (${when}). Change or cancel: ${manageLink} Reply STOP to opt out.`;
  }
}

/** Confirmation acknowledgement after a customer replies "C" (or picks 1/2). */
export function buildConfirmAckText(ctx: Pick<BookingTextContext, "shopName" | "when" | "manageLink" | "locale">): string {
  const head = `Bookfront for ${ctx.shopName}:`;
  if (ctx.locale === "fr") {
    return `${head} Confirmé pour ${ctx.when}. Modifier ou annuler : ${ctx.manageLink} Répondez STOP pour vous désabonner.`;
  }
  if (ctx.locale === "es") {
    return `${head} Confirmada para ${ctx.when}. Cambiar o cancelar: ${ctx.manageLink} Responda STOP para cancelar.`;
  }
  return `${head} Confirmed for ${ctx.when}. Change or cancel: ${ctx.manageLink} Reply STOP to opt out.`;
}

/** Disambiguation prompt when one phone has upcoming bookings at two or more shops. */
export function buildDisambiguateText(options: { shopName: string; when: string }[], locale: Locale): string {
  if (locale === "fr") {
    const list = options.map((o, i) => `${i + 1} pour ${o.shopName} (${o.when})`).join(", ");
    return `Bookfront : Quel rendez-vous? Répondez ${list}. Répondez STOP pour vous désabonner.`;
  }
  if (locale === "es") {
    const list = options.map((o, i) => `${i + 1} para ${o.shopName} (${o.when})`).join(", ");
    return `Bookfront: ¿Cuál cita? Responda ${list}. Responda STOP para cancelar.`;
  }
  const list = options.map((o, i) => `${i + 1} for ${o.shopName} (${o.when})`).join(", ");
  return `Bookfront: Which appointment? Reply ${list}. Reply STOP to opt out.`;
}

export function buildNoUpcomingText(locale: Locale): string {
  if (locale === "fr") {
    return "Bookfront : Aucun rendez-vous à venir trouvé pour ce numéro. Répondez STOP pour vous désabonner.";
  }
  if (locale === "es") {
    return "Bookfront: No encontramos una cita próxima para este número. Responda STOP para cancelar.";
  }
  return "Bookfront: We didn't find an upcoming appointment for this number. Reply STOP to opt out.";
}

export function buildInvalidChoiceText(count: number, locale: Locale): string {
  const range = count <= 2 ? "1 or 2" : `1–${count}`;
  if (locale === "fr") {
    const frRange = count <= 2 ? "1 ou 2" : `1 à ${count}`;
    return `Bookfront : Répondez ${frRange} pour confirmer votre rendez-vous. Répondez STOP pour vous désabonner.`;
  }
  if (locale === "es") {
    const esRange = count <= 2 ? "1 o 2" : `1 a ${count}`;
    return `Bookfront: Responda ${esRange} para confirmar su cita. Responda STOP para cancelar.`;
  }
  return `Bookfront: Please reply ${range} to confirm your appointment. Reply STOP to opt out.`;
}

// ── SMS segment counting (GSM 03.38 7-bit vs UCS-2) ──────────────────
const GSM7_BASIC = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",
);
const GSM7_EXT = new Set("|^€{}[~]\\");

export interface SmsSegmentCount {
  encoding: "gsm7" | "ucs2";
  /** Septets (GSM-7) or UTF-16 code units (UCS-2). */
  units: number;
  segments: number;
}

/** Exact SMS segment calculator: GSM-7 (160 / 153) vs UCS-2 (70 / 67). */
export function smsSegments(body: string): SmsSegmentCount {
  let septets = 0;
  let isGsm7 = true;
  for (const ch of body) {
    if (GSM7_BASIC.has(ch)) {
      septets += 1;
    } else if (GSM7_EXT.has(ch)) {
      septets += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }
  if (isGsm7) {
    const segments = septets === 0 ? 0 : septets <= 160 ? 1 : Math.ceil(septets / 153);
    return { encoding: "gsm7", units: septets, segments };
  }
  const units = body.length;
  const segments = units === 0 ? 0 : units <= 70 ? 1 : Math.ceil(units / 67);
  return { encoding: "ucs2", units, segments };
}

// ── Sender interface, fake sender & flag-gated Twilio booking sender ──
export interface BookingSmsSender {
  /**
   * `from` is set only for a client shop's own sender (WEB-085 step 18).
   * When it is set, the implementation must use that number and must not substitute Bookfront's 855.
   */
  send(to: string, body: string, from?: string): Promise<SmsResult>;
}

export interface SentBookingSms {
  to: string;
  body: string;
  at: string;
  /** Present when the text was sent from a shop's own number. */
  from?: string;
}

export interface FakeBookingSmsSender extends BookingSmsSender {
  readonly sent: SentBookingSms[];
  clear(): void;
}

/** In-memory fake sender for tests. Never touches Twilio or the network. */
export function createFakeSmsSender(opts: { now?: () => Date; failWith?: string } = {}): FakeBookingSmsSender {
  const sent: SentBookingSms[] = [];
  let seq = 0;
  return {
    sent,
    clear() {
      sent.length = 0;
    },
    async send(to: string, body: string, from?: string): Promise<SmsResult> {
      const e164 = normalisePhone(to);
      if (!e164) return { ok: false, error: "bad_number" };
      if (opts.failWith) return { ok: false, error: opts.failWith };
      const row: SentBookingSms = { to: e164, body, at: (opts.now ?? (() => new Date()))().toISOString() };
      if (from) row.from = from;
      sent.push(row);
      return { ok: true, sid: `SM_FAKE_${++seq}` };
    },
  };
}

/**
 * True ONLY when BOTH:
 * 1) `BOOKING_SMS_NUMBER` (or the supplied number) is non-empty, AND
 * 2) `BOOKING_TEXTS_ENABLED` is exactly `"1"`.
 * Default off: no real booking text can go out until the second number is bought, verified, and turned on.
 */
export function bookingTextsEnabled(
  env: Record<string, string | undefined> = process.env,
  fromNumber: string = BOOKING_SMS_NUMBER,
): boolean {
  return fromNumber.trim().length > 0 && env.BOOKING_TEXTS_ENABLED === "1";
}

/**
 * Twilio sender for the shared booking-texts number (NOT the 855 account number).
 * Completely disabled (returns `{ ok: false, error: "disabled" }`, zero network calls) whenever
 * `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED` is not `"1"`.
 */
export function createTwilioBookingSender(
  opts: {
    env?: Record<string, string | undefined>;
    fromNumber?: string;
    fetchImpl?: typeof fetch;
  } = {},
): BookingSmsSender {
  return {
    async send(to: string, body: string, fromOverride?: string): Promise<SmsResult> {
      const env = opts.env ?? process.env;
      const dest = normalisePhone(to);
      let from: string | null;
      if (fromOverride !== undefined) {
        // Client shop: this number only. Never substitute Bookfront's 855, even when the shared flag is off.
        const shopFrom = normalisePhone(fromOverride);
        const bookfront = normalisePhone(env.TWILIO_FROM_NUMBER ?? "");
        if (!shopFrom || (bookfront && shopFrom === bookfront)) return { ok: false, error: "no_sender" };
        if (!dest) return { ok: false, error: "bad_number" };
        from = shopFrom;
      } else {
        const rawFrom = opts.fromNumber ?? BOOKING_SMS_NUMBER;
        if (!bookingTextsEnabled(env, rawFrom)) return { ok: false, error: "disabled" };
        from = normalisePhone(rawFrom);
        if (!from || !dest) return { ok: false, error: "bad_number" };
      }
      if (!from || !dest) return { ok: false, error: "bad_number" };

      const sid = env.TWILIO_ACCOUNT_SID;
      const token = env.TWILIO_AUTH_TOKEN;
      if (!sid || !token) return { ok: false, error: "not_configured" };

      const doFetch = opts.fetchImpl ?? fetch;
      try {
        const res = await doFetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: "POST",
          headers: {
            Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: new URLSearchParams({ To: dest, From: from, Body: body }),
          signal: AbortSignal.timeout(8000),
        });
        const json = (await res.json()) as { sid?: string; code?: number; message?: string };
        if (!res.ok) {
          console.error("[booking-sms] twilio refused", res.status, json.code);
          return { ok: false, error: String(json.code ?? res.status) };
        }
        return { ok: true, sid: json.sid };
      } catch (err) {
        console.error("[booking-sms] twilio unreachable", scrubText(String(err)));
        return { ok: false, error: "unreachable" };
      }
    },
  };
}

// ── Opt-out & multi-shop confirm state store ─────────────────────────
export interface PendingConfirmOption {
  bookingId: string;
  token: string;
  slug: string;
  shopName: string;
  when: string;
}

export interface PendingConfirmChoice {
  phone: string;
  options: PendingConfirmOption[];
  locale: Locale;
  createdAt: string;
  expiresAt: string;
}

export interface BookingSmsStore {
  /**
   * Opt-outs are keyed on sending line + client phone. `line` omitted means the shared booking
   * number, and a STOP there covers every line.
   */
  isOptedOut(phone: string, line?: string): Promise<boolean>;
  setOptOut(phone: string, optedOut: boolean, at: string, line?: string): Promise<void>;
  getPendingConfirm(phone: string): Promise<PendingConfirmChoice | null>;
  setPendingConfirm(choice: PendingConfirmChoice): Promise<void>;
  clearPendingConfirm(phone: string): Promise<void>;
}

/** The line half of an opt-out key: a shop's own number, else the shared booking number. */
export function bookingLine(from?: string): string {
  return (from && normalisePhone(from)) || normalisePhone(BOOKING_SMS_NUMBER) || BOOKING_SMS_NUMBER;
}

/** In-memory SMS state store for tests and dev. Production uses lib/booking/sms-store.ts. */
export function createMemorySmsStore(): BookingSmsStore & {
  optedOutPhones: () => string[];
} {
  const optOuts = new Map<string, string>();
  const pending = new Map<string, PendingConfirmChoice>();
  const key = (phone: string, line?: string) => `${bookingLine(line)} ${phone}`;
  return {
    optedOutPhones: () => Array.from(optOuts.keys(), (k) => k.split(" ").pop() as string),
    async isOptedOut(phone, line) {
      return optOuts.has(key(phone, line)) || optOuts.has(key(phone));
    },
    async setOptOut(phone, optedOut, at, line) {
      if (optedOut) optOuts.set(key(phone, line), at);
      else optOuts.delete(key(phone, line));
    },
    async getPendingConfirm(phone) {
      const hit = pending.get(phone);
      return hit ? { ...hit, options: hit.options.map((o) => ({ ...o })) } : null;
    },
    async setPendingConfirm(choice) {
      pending.set(choice.phone, { ...choice, options: choice.options.map((o) => ({ ...o })) });
    },
    async clearPendingConfirm(phone) {
      pending.delete(phone);
    },
  };
}

type DevSmsStore = BookingSmsStore & { optedOutPhones: () => string[] };

declare global {
  var __bookfrontDevSmsStore: DevSmsStore | undefined;
}

/** Held on globalThis so route handlers and server components share one instance in Next dev. */
export function getDevSmsStore(): DevSmsStore {
  return (globalThis.__bookfrontDevSmsStore ??= createMemorySmsStore());
}

export function resetDevSmsStore(): void {
  globalThis.__bookfrontDevSmsStore = undefined;
}

// ── Consent-gated send helper ────────────────────────────────────────
export type SendBookingTextOutcome =
  | { sent: true; body: string; result: SmsResult }
  | { sent: false; reason: "no_consent" | "opted_out" | "optout_unknown" | "send_failed"; body?: string; result?: SmsResult };

export async function sendBookingText(
  deps: {
    sender: BookingSmsSender;
    smsStore: Pick<BookingSmsStore, "isOptedOut">;
    appUrl?: string;
  },
  args: {
    booking: Pick<BookingRecord, "token" | "date" | "startMin" | "durationMin" | "phone" | "smsConsent" | "status">;
    kind: BookingTextKind;
    shopName: string;
    serviceName: string;
    timeZone: string;
    /** Client shop's own sender. Omit for the shared booking number. */
    from?: string;
  },
): Promise<SendBookingTextOutcome> {
  if (!args.booking.smsConsent?.given) {
    return { sent: false, reason: "no_consent" };
  }
  try {
    if (await deps.smsStore.isOptedOut(args.booking.phone, args.from)) {
      return { sent: false, reason: "opted_out" };
    }
  } catch (err) {
    // Cannot tell whether they replied STOP, so send nothing. The booking itself still stands.
    console.error("[booking-sms] opt-out check failed", err);
    return { sent: false, reason: "optout_unknown" };
  }
  const locale: Locale =
    args.booking.smsConsent.locale === "fr" || args.booking.smsConsent.locale === "es"
      ? args.booking.smsConsent.locale
      : "en";
  const body = buildBookingText(args.kind, {
    shopName: args.shopName,
    serviceName: args.serviceName,
    durationMin: args.booking.durationMin,
    when: formatBookingWhen(args.booking.date, args.booking.startMin, args.timeZone, locale),
    manageLink: manageLinkFor(args.booking.token, deps.appUrl),
    locale,
    confirmed: args.booking.status === "confirmed",
  });
  const result = await deps.sender.send(args.booking.phone, body, args.from);
  if (!result.ok) {
    return { sent: false, reason: "send_failed", body, result };
  }
  return { sent: true, body, result };
}
