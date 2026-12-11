import type { BookingRecord, BookingRepo } from "@/lib/booking/save";
import {
  BOOKING_SMS_HELP_REPLY,
  BOOKING_SMS_START_REPLY,
  BOOKING_SMS_STOP_REPLY,
} from "@/lib/booking/sms-consent";
import {
  buildConfirmAckText,
  buildDisambiguateText,
  buildInvalidChoiceText,
  buildNoUpcomingText,
  formatBookingWhen,
  manageLinkFor,
  type BookingSmsStore,
  type PendingConfirmOption,
} from "@/lib/booking/texts";
import type { Locale } from "@/lib/i18n/types";
import { normalisePhone } from "@/lib/sms";
import type { TenantSite } from "@/lib/site/types";
import { localToUtc } from "@/lib/time/local";

/**
 * Inbound SMS replies on the shared Bookfront booking-texts number (WEB-089 step 5).
 *
 * Rules (docs/specs/WEB-089-inhouse-booking.md & docs/19b-twilio-booking-number.md):
 * - STOP records an opt-out for the line texted (on the shared number: ALL Bookfront shop texts)
 *   and replies with `BOOKING_SMS_STOP_REPLY`.
 * - START removes that opt-out and replies with `BOOKING_SMS_START_REPLY`.
 * - HELP replies with `BOOKING_SMS_HELP_REPLY`.
 * - "C" confirms the phone's next upcoming appointment. If the phone has upcoming appointments at
 *   two (or more) distinct shops, asks "Reply 1 for <Shop 1> ..., 2 for <Shop 2> ..." and saves
 *   the pending choice (2-hour TTL). A subsequent "1" / "2" confirms the selected appointment.
 */

export type BookingInboundAction =
  | { kind: "stop" }
  | { kind: "start" }
  | { kind: "help" }
  | { kind: "confirm" }
  | { kind: "choice"; index: number }
  | { kind: "other" };

const STOP_WORDS = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT", "ARRET", "ARRÊT", "ALTO"]);
const START_WORDS = new Set(["START", "UNSTOP"]);
const HELP_WORDS = new Set(["HELP", "INFO", "AIDE", "AYUDA"]);

/** Classify a whole inbound text message (case-insensitive, strips outer punctuation). */
export function classifyBookingInbound(raw: string): BookingInboundAction {
  const cleaned = raw.trim().replace(/^[^0-9A-Za-zÀ-ÿ]+|[^0-9A-Za-zÀ-ÿ]+$/g, "");
  if (!cleaned) return { kind: "other" };
  const upper = cleaned.toUpperCase();
  if (STOP_WORDS.has(upper)) return { kind: "stop" };
  if (START_WORDS.has(upper)) return { kind: "start" };
  if (HELP_WORDS.has(upper)) return { kind: "help" };
  if (upper === "C") return { kind: "confirm" };
  if (/^[1-9]\d?$/.test(cleaned)) return { kind: "choice", index: Number(cleaned) };
  return { kind: "other" };
}

export interface InboundDeps {
  repo: BookingRepo;
  smsStore: BookingSmsStore;
  getSite: (slug: string) => Promise<TenantSite | null>;
  now?: () => Date;
  appUrl?: string;
}

export interface InboundOutcome {
  kind: BookingInboundAction["kind"] | "ignored";
  reply: string | null;
  confirmedBookingId?: string;
  disambiguating?: boolean;
}

const CHOICE_TTL_MS = 2 * 60 * 60 * 1000;

function localeOf(b: BookingRecord | undefined): Locale {
  const l = b?.smsConsent?.locale;
  return l === "fr" || l === "es" ? l : "en";
}

interface ResolvedUpcoming {
  booking: BookingRecord;
  site: TenantSite;
  startsAt: Date;
}

async function resolveUpcoming(
  deps: Pick<InboundDeps, "repo" | "getSite">,
  phone: string,
  now: Date,
): Promise<ResolvedUpcoming[]> {
  const candidates = await deps.repo.findUpcomingByPhone(phone);
  const resolved: ResolvedUpcoming[] = [];
  for (const booking of candidates) {
    if (booking.status === "cancelled") continue;
    const site = await deps.getSite(booking.slug);
    if (!site) continue;
    const startsAt = localToUtc(booking.date, booking.startMin, site.timezone);
    if (startsAt.getTime() <= now.getTime()) continue;
    resolved.push({ booking, site, startsAt });
  }
  resolved.sort((a, b) => a.startsAt.getTime() - b.startsAt.getTime());
  return resolved;
}

export async function handleBookingInbound(
  deps: InboundDeps,
  /** `to` is the line the client texted; omitted means the shared booking number. */
  input: { from: string; body: string; to?: string },
): Promise<InboundOutcome> {
  const phone = normalisePhone(input.from);
  if (!phone) return { kind: "ignored", reply: null };

  const now = (deps.now ?? (() => new Date()))();
  const action = classifyBookingInbound(input.body);

  if (action.kind === "stop") {
    await deps.smsStore.setOptOut(phone, true, now.toISOString(), input.to);
    await deps.smsStore.clearPendingConfirm(phone);
    return { kind: "stop", reply: BOOKING_SMS_STOP_REPLY };
  }

  if (action.kind === "start") {
    await deps.smsStore.setOptOut(phone, false, now.toISOString(), input.to);
    return { kind: "start", reply: BOOKING_SMS_START_REPLY };
  }

  if (action.kind === "help") {
    return { kind: "help", reply: BOOKING_SMS_HELP_REPLY };
  }

  // Respect the opt-out: do not send shop-related texts to someone who replied STOP.
  if (await deps.smsStore.isOptedOut(phone, input.to)) {
    return { kind: "ignored", reply: null };
  }

  if (action.kind === "confirm") {
    const upcoming = await resolveUpcoming(deps, phone, now);
    if (upcoming.length === 0) {
      await deps.smsStore.clearPendingConfirm(phone);
      return { kind: "confirm", reply: buildNoUpcomingText("en") };
    }

    // Group earliest upcoming appointment per shop (preferring unconfirmed at each shop).
    const byShop = new Map<string, ResolvedUpcoming>();
    for (const item of upcoming) {
      const prev = byShop.get(item.site.slug);
      if (!prev) {
        byShop.set(item.site.slug, item);
      } else if (prev.booking.status === "confirmed" && item.booking.status !== "confirmed") {
        byShop.set(item.site.slug, item);
      }
    }

    const shopChoices = Array.from(byShop.values()).sort(
      (a, b) => a.startsAt.getTime() - b.startsAt.getTime(),
    );

    if (shopChoices.length === 1) {
      const target = shopChoices[0];
      await deps.smsStore.clearPendingConfirm(phone);
      await deps.repo.updateStatus(target.booking.id, {
        status: "confirmed",
        confirmedAt: now.toISOString(),
        updatedAt: now.toISOString(),
      });
      const locale = localeOf(target.booking);
      const reply = buildConfirmAckText({
        shopName: target.site.name,
        when: formatBookingWhen(target.booking.date, target.booking.startMin, target.site.timezone, locale),
        manageLink: manageLinkFor(target.booking.token, deps.appUrl),
        locale,
      });
      return { kind: "confirm", reply, confirmedBookingId: target.booking.id };
    }

    // Two or more distinct shops: ask the customer to reply 1 / 2 / ...
    const locale = localeOf(shopChoices[0].booking);
    const options: PendingConfirmOption[] = shopChoices.map((c) => ({
      bookingId: c.booking.id,
      token: c.booking.token,
      slug: c.site.slug,
      shopName: c.site.name,
      when: formatBookingWhen(c.booking.date, c.booking.startMin, c.site.timezone, locale),
    }));
    await deps.smsStore.setPendingConfirm({
      phone,
      options,
      locale,
      createdAt: now.toISOString(),
      expiresAt: new Date(now.getTime() + CHOICE_TTL_MS).toISOString(),
    });
    return {
      kind: "confirm",
      reply: buildDisambiguateText(options, locale),
      disambiguating: true,
    };
  }

  if (action.kind === "choice") {
    const pending = await deps.smsStore.getPendingConfirm(phone);
    if (!pending) return { kind: "other", reply: null };
    if (new Date(pending.expiresAt).getTime() <= now.getTime()) {
      await deps.smsStore.clearPendingConfirm(phone);
      return { kind: "other", reply: null };
    }

    const chosen = pending.options[action.index - 1];
    if (!chosen) {
      return { kind: "choice", reply: buildInvalidChoiceText(pending.options.length, pending.locale) };
    }

    await deps.smsStore.clearPendingConfirm(phone);
    const booking = await deps.repo.findByToken(chosen.token);
    const site = booking ? await deps.getSite(booking.slug) : null;
    if (!booking || !site || booking.status === "cancelled") {
      return { kind: "choice", reply: buildNoUpcomingText(pending.locale) };
    }

    await deps.repo.updateStatus(booking.id, {
      status: "confirmed",
      confirmedAt: now.toISOString(),
      updatedAt: now.toISOString(),
    });
    const locale = localeOf(booking);
    const reply = buildConfirmAckText({
      shopName: site.name,
      when: formatBookingWhen(booking.date, booking.startMin, site.timezone, locale),
      manageLink: manageLinkFor(booking.token, deps.appUrl),
      locale,
    });
    return { kind: "choice", reply, confirmedBookingId: booking.id };
  }

  return { kind: "other", reply: null };
}
