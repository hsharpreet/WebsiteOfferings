import { DEFAULT_DAYS_AHEAD } from "@/lib/booking/availability";
import { createSupabaseRepo } from "@/lib/booking/repo-supabase";
import { bookingSaveEnabled, getDevBookingRepo, type BookingRepo } from "@/lib/booking/save";
import type { Interval } from "@/lib/booking/slots";
import { isDbConfigured } from "@/lib/db";
import { getSite } from "@/lib/site/get-site";
import type { TenantSite } from "@/lib/site/types";
import { addDays, localNow } from "@/lib/time/local";

/**
 * Which booking repository the routes use (WEB-089 step 4c). SERVER ONLY.
 * Supabase when BOOKING_SAVE_ENABLED=true and the Supabase env is set; otherwise the dev
 * in-memory repo, which a production build must never serve (see `bookingRepoAvailable`).
 */
export function getBookingRepo(): BookingRepo {
  if (!bookingSaveEnabled() || !isDbConfigured()) return getDevBookingRepo();
  return createSupabaseRepo({
    timezoneFor: async (slug) => (await getSite(slug))?.timezone ?? "America/Edmonton",
  });
}

/** False means answer 503: the flag is off, or this is production with no database to save into. */
export function bookingRepoAvailable(): boolean {
  return bookingSaveEnabled() && (isDbConfigured() || process.env.NODE_ENV !== "production");
}

export type BusyByDate = Record<string, Record<string, Interval[]>>;

/**
 * Busy time for every bookable date of one shop, for the /book/<shop> page. Start/end only.
 * A failed read shows the open grid; POST /api/book still refuses a taken slot.
 */
export async function readShopBusy(site: TenantSite, now: Date = new Date()): Promise<BusyByDate> {
  if (!bookingRepoAvailable()) return {};
  try {
    const repo = getBookingRepo();
    const today = localNow(site.timezone, now).date;
    const dates = Array.from({ length: DEFAULT_DAYS_AHEAD }, (_, i) => addDays(today, i));
    return Object.fromEntries(await Promise.all(dates.map(async (d) => [d, await repo.busyFor(site.slug, d)] as const)));
  } catch (err) {
    console.error("[book] busy read failed", err);
    return {};
  }
}
