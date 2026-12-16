import { availabilityDays } from "@/lib/booking/availability";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { inhouseBookingOff } from "@/lib/booking/kill-switch";
import { bookingSaveEnabled } from "@/lib/booking/save";
import { getBookingSite } from "@/lib/booking/settings-store";
import type { Interval } from "@/lib/booking/slots";
import { localNow } from "@/lib/time/local";

/**
 * Booking self-test (WEB-089 step 8). SERVER ONLY. Reads only: writes nothing and texts no customer.
 * The result holds fixed codes, never shop data or error messages.
 */
export const SELF_TEST_SHOP = "royal-fades";
const TIMEOUT_MS = 5_000;

export type SelfTestReason =
  | "ok"
  | "switched_off"
  | "no_slots"
  | "no_database"
  | "demo_shop_missing"
  | "settings_read_failed"
  | "bookings_read_failed"
  | "grid_failed"
  | "timeout";

export interface SelfTestResult {
  booking: "ok" | "degraded" | "down";
  reason: SelfTestReason;
}

const down = (reason: SelfTestReason): SelfTestResult => ({ booking: "down", reason });

async function check(now: Date): Promise<SelfTestResult> {
  let site;
  try {
    site = await getBookingSite(SELF_TEST_SHOP);
  } catch (err) {
    console.error("[book] self-test settings read failed", err);
    return down("settings_read_failed");
  }
  if (!site) return down("demo_shop_missing");

  // Off on purpose is not a fault, so it must not raise an alert.
  // Only a switch for every shop skips the database: with just the demo shop off, others still book.
  const off = !bookingSaveEnabled() || inhouseBookingOff("all");
  if (!off && !bookingRepoAvailable()) return down("no_database");

  const today = localNow(site.timezone, now);
  let busy: Record<string, Interval[]> = {};
  if (!off) {
    try {
      busy = await getBookingRepo().busyFor(site.slug, today.date);
    } catch (err) {
      console.error("[book] self-test bookings read failed", err);
      return down("bookings_read_failed");
    }
  }

  try {
    // Several days, so a closed day or a late hour is not reported as a fault.
    const days = availabilityDays({
      site,
      serviceId: site.services[0].id,
      staffId: "any",
      today: today.date,
      nowMinutes: today.minutes,
      busyFor: (d) => (d === today.date ? busy : {}),
    });
    if (!days.some((d) => d.slots.length > 0)) return { booking: "degraded", reason: "no_slots" };
  } catch (err) {
    console.error("[book] self-test grid failed", err);
    return down("grid_failed");
  }
  return { booking: "ok", reason: off ? "switched_off" : "ok" };
}

export async function runBookingSelfTest(now: Date = new Date()): Promise<SelfTestResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<SelfTestResult>((resolve) => {
    timer = setTimeout(() => resolve(down("timeout")), TIMEOUT_MS);
  });
  try {
    return await Promise.race([check(now), timeout]);
  } catch (err) {
    // Anything unexpected must still come back as a result, so it can raise an alert.
    console.error("[book] self-test failed", err);
    return down("grid_failed");
  } finally {
    clearTimeout(timer);
  }
}
