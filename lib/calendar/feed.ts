import type { BookingRecord } from "@/lib/booking/save";
import { buildICalFeed } from "@/lib/calendar/ical";
import type { TenantSite } from "@/lib/site/types";
import { addDays, localNow, localToUtc } from "@/lib/time/local";

export const FEED_DAYS_BACK = 30;
export const FEED_DAYS_AHEAD = 180;

/** The YYYY-MM-DD window of a feed, in the shop's zone. */
export function feedRange(timeZone: string, now: Date = new Date()): { from: string; to: string } {
  const today = localNow(timeZone, now).date;
  return { from: addDays(today, -FEED_DAYS_BACK), to: addDays(today, FEED_DAYS_AHEAD) };
}

/** First name only. Anything that looks like an email or phone number is dropped. */
function firstName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return !first || first.includes("@") || /\d{3}/.test(first) ? "Client" : first;
}

export function buildShopFeed(
  site: TenantSite,
  bookings: BookingRecord[],
  staffId: string,
  now: Date = new Date(),
): string {
  const who = staffId === "all" ? undefined : site.staff.find((m) => m.id === staffId)?.name;
  const events = bookings.map((b) => {
    const start = localToUtc(b.date, b.startMin, site.timezone);
    const service = site.services.find((s) => s.id === b.serviceId)?.name ?? "Booking";
    return {
      uid: `${b.id}@bookfront`,
      start,
      end: new Date(start.getTime() + b.durationMin * 60_000),
      summary: `${service} - ${firstName(b.name)}`,
      location: site.name,
    };
  });
  return buildICalFeed(events, { calendarName: who ? `${site.name} - ${who}` : site.name, now });
}
