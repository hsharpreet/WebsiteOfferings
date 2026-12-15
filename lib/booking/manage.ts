import {
  availabilityDays,
  DEFAULT_DAYS_AHEAD,
  DEFAULT_LEAD_MIN,
  resolveSlot,
  type AvailabilityDay,
} from "@/lib/booking/availability";
import type { BookingRecord, BookingRepo, BookingStatus } from "@/lib/booking/save";
import { claimMove, type CapLedger } from "@/lib/booking/sms-cap";
import {
  formatBookingWhen,
  sendBookingText,
  type BookingSmsSender,
  type BookingSmsStore,
} from "@/lib/booking/texts";
import type { Locale } from "@/lib/i18n/types";
import type { TenantSite } from "@/lib/site/types";
import { addDays, localNow, localToUtc } from "@/lib/time/local";

/**
 * Manage-link logic for `/m/<token>` (WEB-089 step 5).
 * Pure over the BookingRepo, BookingSmsStore and BookingSmsSender interfaces.
 * Opening `/m/<token>` only calls `getManageView` (read-only); moves and cancels happen via POST.
 */

export interface ManageDeps {
  repo: BookingRepo;
  smsStore: BookingSmsStore;
  sender: BookingSmsSender;
  getSite: (slug: string) => Promise<TenantSite | null>;
  now?: () => Date;
  appUrl?: string;
  /** Counts moves per booking. Defaults to the shared ledger. */
  caps?: CapLedger;
}

export interface ManageViewData {
  token: string;
  slug: string;
  shopName: string;
  accent: string;
  shopPhone: string;
  timezone: string;
  serviceId: string;
  serviceName: string;
  durationMin: number;
  staffId: string;
  staffName: string;
  date: string;
  startMinutes: number;
  status: BookingStatus;
  isPast: boolean;
  /** Customer's preferred language from smsConsent (defaults to "en"). */
  locale: Locale;
  /** Pre-formatted local date/time strings in all three languages so switching language is instant. */
  when: Record<Locale, string>;
  /** Open days/slots for moving this appointment (excludes this booking's own slot). */
  days: AvailabilityDay[];
}

export type MoveResult =
  | { ok: true; booking: BookingRecord; texted: boolean; staffName: string; when: Record<Locale, string> }
  | { ok: false; error: "not_found" | "closed" | "invalid" | "slot_taken" | "too_many" };

export type CancelResult =
  | { ok: true; booking: BookingRecord; alreadyCancelled: boolean; texted: boolean }
  | { ok: false; error: "not_found" | "closed" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(date: string): boolean {
  if (!DATE_RE.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

function whenAllLocales(date: string, startMin: number, timeZone: string): Record<Locale, string> {
  return {
    en: formatBookingWhen(date, startMin, timeZone, "en"),
    fr: formatBookingWhen(date, startMin, timeZone, "fr"),
    es: formatBookingWhen(date, startMin, timeZone, "es"),
  };
}

function bookingStatusOf(b: BookingRecord): BookingStatus {
  return b.status ?? "booked";
}

function bookingLocaleOf(b: BookingRecord): Locale {
  const l = b.smsConsent?.locale;
  return l === "fr" || l === "es" ? l : "en";
}

export async function getManageView(
  deps: Pick<ManageDeps, "repo" | "getSite" | "now">,
  token: string,
): Promise<ManageViewData | null> {
  const clean = token.trim();
  if (!clean) return null;
  const booking = await deps.repo.findByToken(clean);
  if (!booking) return null;
  const site = await deps.getSite(booking.slug);
  if (!site) return null;

  const now = (deps.now ?? (() => new Date()))();
  const startsAt = localToUtc(booking.date, booking.startMin, site.timezone);
  const status = bookingStatusOf(booking);
  const isPast = startsAt.getTime() <= now.getTime();
  const service = site.services.find((s) => s.id === booking.serviceId);
  const staff = site.staff.find((m) => m.id === booking.staffId);

  let days: AvailabilityDay[] = [];
  if (status !== "cancelled" && !isPast && service) {
    const local = localNow(site.timezone, now);
    const busyMap = new Map<string, Awaited<ReturnType<BookingRepo["busyFor"]>>>();
    const dates = Array.from({ length: DEFAULT_DAYS_AHEAD }, (_, i) => addDays(local.date, i));
    const entries = await Promise.all(
      dates.map(async (d) => [d, await deps.repo.busyFor(booking.slug, d, booking.id)] as const),
    );
    for (const [d, busy] of entries) busyMap.set(d, busy);
    days = availabilityDays({
      site,
      serviceId: booking.serviceId,
      staffId: staff ? staff.id : "any",
      today: local.date,
      nowMinutes: local.minutes,
      busyFor: (d) => busyMap.get(d) ?? {},
    });
  }

  return {
    token: booking.token,
    slug: site.slug,
    shopName: site.name,
    accent: site.bookingAccent ?? site.simple?.accent ?? "#1d4ed8",
    shopPhone: site.content.contact.phone,
    timezone: site.timezone,
    serviceId: booking.serviceId,
    serviceName: service?.name ?? "Appointment",
    durationMin: booking.durationMin,
    staffId: booking.staffId,
    staffName: staff?.name ?? "",
    date: booking.date,
    startMinutes: booking.startMin,
    status,
    isPast,
    locale: bookingLocaleOf(booking),
    when: whenAllLocales(booking.date, booking.startMin, site.timezone),
    days,
  };
}

export async function moveBooking(
  deps: ManageDeps,
  input: { token: string; date: string; startMinutes: number; staffId?: string },
): Promise<MoveResult> {
  const now = (deps.now ?? (() => new Date()))();
  const booking = await deps.repo.findByToken(input.token.trim());
  if (!booking) return { ok: false, error: "not_found" };

  const site = await deps.getSite(booking.slug);
  if (!site) return { ok: false, error: "not_found" };

  const startsAt = localToUtc(booking.date, booking.startMin, site.timezone);
  if (bookingStatusOf(booking) === "cancelled" || startsAt.getTime() <= now.getTime()) {
    return { ok: false, error: "closed" };
  }

  const date = typeof input.date === "string" ? input.date.trim() : "";
  const startMinutes = input.startMinutes;
  if (
    !isRealDate(date) ||
    typeof startMinutes !== "number" ||
    !Number.isInteger(startMinutes) ||
    startMinutes < 0 ||
    startMinutes >= 1440
  ) {
    return { ok: false, error: "invalid" };
  }

  const service = site.services.find((s) => s.id === booking.serviceId);
  if (!service) return { ok: false, error: "closed" };

  const requestedStaff = input.staffId?.trim() || booking.staffId;
  if (requestedStaff !== "any") {
    const member = site.staff.find((m) => m.id === requestedStaff);
    if (!member || !member.serviceIds.includes(service.id)) {
      return { ok: false, error: "invalid" };
    }
  }

  // A retry for the time already held: nothing changes, so no second "change" text.
  const sameStaff = requestedStaff === booking.staffId || requestedStaff === "any";
  if (sameStaff && date === booking.date && startMinutes === booking.startMin) {
    return {
      ok: true,
      booking,
      texted: false,
      staffName: site.staff.find((m) => m.id === booking.staffId)?.name ?? "",
      when: whenAllLocales(booking.date, booking.startMin, site.timezone),
    };
  }

  const local = localNow(site.timezone, now);
  if (date < local.date || date > addDays(local.date, DEFAULT_DAYS_AHEAD - 1)) {
    return { ok: false, error: "slot_taken" };
  }

  const busyByStaff = await deps.repo.busyFor(booking.slug, date, booking.id);
  const chosen = resolveSlot({
    site,
    serviceId: booking.serviceId,
    staffId: requestedStaff,
    date,
    startMin: startMinutes,
    busyByStaff,
    notBefore: date === local.date ? local.minutes + DEFAULT_LEAD_MIN : 0,
  });
  if (!chosen) return { ok: false, error: "slot_taken" };

  // Each move sends a text, so one booking only moves a few times a day.
  if (!(await claimMove(booking.token, now, deps.caps))) return { ok: false, error: "too_many" };

  const saved = await deps.repo.reschedule(booking.id, {
    date,
    startMin: startMinutes,
    staffId: chosen,
    updatedAt: now.toISOString(),
  });
  if (!saved.ok) return { ok: false, error: "slot_taken" };

  const sms = await sendBookingText(
    { sender: deps.sender, smsStore: deps.smsStore, appUrl: deps.appUrl },
    {
      booking: saved.booking,
      kind: "change",
      shopName: site.name,
      serviceName: service.name,
      timeZone: site.timezone,
    },
  );
  const staffName = site.staff.find((m) => m.id === chosen)?.name ?? "";
  return {
    ok: true,
    booking: saved.booking,
    texted: sms.sent,
    staffName,
    when: whenAllLocales(saved.booking.date, saved.booking.startMin, site.timezone),
  };
}

export async function cancelBooking(deps: ManageDeps, input: { token: string }): Promise<CancelResult> {
  const now = (deps.now ?? (() => new Date()))();
  const booking = await deps.repo.findByToken(input.token.trim());
  if (!booking) return { ok: false, error: "not_found" };

  const site = await deps.getSite(booking.slug);
  if (!site) return { ok: false, error: "not_found" };

  if (bookingStatusOf(booking) === "cancelled") {
    return { ok: true, booking, alreadyCancelled: true, texted: false };
  }

  const startsAt = localToUtc(booking.date, booking.startMin, site.timezone);
  if (startsAt.getTime() <= now.getTime()) {
    return { ok: false, error: "closed" };
  }

  const updated = await deps.repo.updateStatus(booking.id, {
    status: "cancelled",
    cancelledAt: now.toISOString(),
    updatedAt: now.toISOString(),
  });
  if (!updated) return { ok: false, error: "not_found" };

  const serviceName = site.services.find((s) => s.id === booking.serviceId)?.name ?? "Appointment";
  const sms = await sendBookingText(
    { sender: deps.sender, smsStore: deps.smsStore, appUrl: deps.appUrl },
    {
      booking: updated,
      kind: "cancel",
      shopName: site.name,
      serviceName,
      timeZone: site.timezone,
    },
  );
  return { ok: true, booking: updated, alreadyCancelled: false, texted: sms.sent };
}
