/**
 * Slot helpers for the demo shop. Pure. Times are stored and compared in UTC; the shop's
 * wall-clock hours are in its IANA zone (CLAUDE.md rule 4).
 */
import { clockText, DEMO_SHOP, type BookingLocale } from "@/lib/demo-shop/reminders";
import { addDays, weekdayOf } from "@/lib/time/local";

/** The UTC instant of a wall-clock time (minutes from midnight) on a calendar date in a zone. */
export function zonedToUtc(date: string, minutes: number, timeZone: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const guess = Date.UTC(y, m - 1, d, Math.floor(minutes / 60), minutes % 60);
  // What the zone's clock reads at `guess`, as if that reading were UTC; the gap is the zone's offset.
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(guess));
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "0");
  const shown = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"));
  return new Date(guess - (shown - guess));
}

/** The calendar date (YYYY-MM-DD) of an instant in a zone. */
export function dateInZone(at: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(at);
}

/**
 * The shop's fixed hours as open start times, used only when Cal.com cannot be reached:
 * weekdays 5 to 7 PM and Saturdays 10 AM to 2 PM, minus the times already taken.
 */
export function fallbackSlots(fromDate: string, toDate: string, takenIso: string[], durationMin: number = DEMO_SHOP.durationMin): string[] {
  const taken = new Set(takenIso.map((t) => new Date(t).toISOString()));
  const out: string[] = [];
  for (let date = fromDate; date <= toDate; date = addDays(date, 1)) {
    const hours = DEMO_SHOP.fallbackHours[weekdayOf(date)];
    if (!hours) continue;
    for (let minute = hours[0]; minute + durationMin <= hours[1]; minute += durationMin) {
      const iso = zonedToUtc(date, minute, DEMO_SHOP.timeZone).toISOString();
      if (!taken.has(iso)) out.push(iso);
    }
  }
  return out;
}

/** True when two bookings share any minute. Times are UTC instants; durations are minutes. */
export function overlaps(startIso: string, durationMin: number, otherStartIso: string, otherDurationMin: number): boolean {
  const a = new Date(startIso).getTime();
  const b = new Date(otherStartIso).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  return a < b + otherDurationMin * 60_000 && b < a + durationMin * 60_000;
}

/** Drops slots that would run into a booking already on the book. */
export function withoutOverlaps(
  slotsIso: string[],
  durationMin: number,
  taken: { startIso: string; durationMin: number }[],
): string[] {
  return slotsIso.filter((iso) => !taken.some((t) => overlaps(iso, durationMin, t.startIso, t.durationMin)));
}

/** Drops times that are too soon or too far out. */
export function bookable(slotsIso: string[], now: Date): string[] {
  const earliest = now.getTime() + DEMO_SHOP.leadMinutes * 60_000;
  const latest = now.getTime() + DEMO_SHOP.horizonDays * 86_400_000;
  return slotsIso.filter((iso) => {
    const t = new Date(iso).getTime();
    return t >= earliest && t <= latest;
  });
}

/** Groups UTC start times by their calendar date in the shop's zone, in order. */
export function groupByDay(slotsIso: string[], timeZone: string = DEMO_SHOP.timeZone): { date: string; slots: string[] }[] {
  const days = new Map<string, string[]>();
  for (const iso of [...slotsIso].sort()) {
    const date = dateInZone(new Date(iso), timeZone);
    days.set(date, [...(days.get(date) ?? []), iso]);
  }
  return [...days.entries()].map(([date, slots]) => ({ date, slots }));
}

export interface SlotDay {
  date: string;
  /** "Mon, Nov 16" */
  label: string;
  slots: { iso: string; time: string }[];
}

/**
 * Open times grouped by day with their labels written on the server, in the shop's zone.
 * The browser never converts time zones, so a device with old time-zone data still shows the right hour.
 */
export function slotDays(slotsIso: string[], timeZone: string = DEMO_SHOP.timeZone, locale: BookingLocale = "en"): SlotDay[] {
  if (locale === "en") {
    const day = new Intl.DateTimeFormat("en-CA", { timeZone, weekday: "short", month: "short", day: "numeric" });
    const time = new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit", hour12: true });
    return groupByDay(slotsIso, timeZone).map(({ date, slots }) => ({
      date,
      label: day.format(new Date(slots[0])).replace(/\.(?=,|\s|$)/g, ""),
      slots: slots.map((iso) => ({ iso, time: time.format(new Date(iso)) })),
    }));
  }
  const day = new Intl.DateTimeFormat(locale === "fr" ? "fr-CA" : "es-CA", {
    timeZone,
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return groupByDay(slotsIso, timeZone).map(({ date, slots }) => ({
    date,
    label: day.format(new Date(slots[0])).replace(/\.(?=,|\s|$)/g, ""),
    slots: slots.map((iso) => ({ iso, time: clockText(new Date(iso), timeZone, locale) })),
  }));
}
