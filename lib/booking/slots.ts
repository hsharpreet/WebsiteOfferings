import type { Minutes, OpeningWindow, StaffMember, TenantSite } from "@/lib/site/types";
import { weekdayOf } from "@/lib/time/local";

/**
 * Pure slot engine (no I/O). Works in local wall-clock minutes for one calendar date.
 * The production engine (week 5, docs/07) adds UTC storage and DST handling on top of this;
 * the GiST exclusion constraint in Postgres stays the final guard against double-booking.
 */

export interface Interval {
  start: Minutes;
  end: Minutes;
}

export interface SlotInput {
  /** Opening windows for this date (usually one) */
  windows: Interval[];
  durationMin: number;
  /** Clean-up time after the service; must not collide with the next booking */
  bufferMin: number;
  /** Booked time, each interval already including its own buffer */
  busy: Interval[];
  /** Slot grid, default 15 minutes */
  stepMin?: number;
  /** Earliest start allowed, e.g. now + lead time on the same day */
  notBefore?: Minutes;
}

export function overlaps(a: Interval, b: Interval): boolean {
  return a.start < b.end && b.start < a.end;
}

export function generateSlots({
  windows,
  durationMin,
  bufferMin,
  busy,
  stepMin = 15,
  notBefore = 0,
}: SlotInput): Minutes[] {
  if (durationMin <= 0 || stepMin <= 0) return [];
  const slots: Minutes[] = [];
  for (const w of windows) {
    // Align the first slot to the grid, starting at the window open.
    for (let start = w.start; start + durationMin <= w.end; start += stepMin) {
      if (start < notBefore) continue;
      const occupied: Interval = { start, end: start + durationMin + bufferMin };
      if (busy.some((b) => overlaps(occupied, b))) continue;
      slots.push(start);
    }
  }
  return slots;
}

/** Opening windows for one staff member on a date, honouring closed dates. */
export function windowsFor(
  site: Pick<TenantSite, "hours" | "closedDates">,
  staff: Pick<StaffMember, "hours">,
  date: string,
): Interval[] {
  if (site.closedDates.includes(date)) return [];
  const weekday = weekdayOf(date);
  const source: OpeningWindow[] = staff.hours ?? site.hours;
  const shopToday = site.hours.filter((w) => w.weekday === weekday);
  return source
    .filter((w) => w.weekday === weekday)
    .map((w) => ({ start: w.open, end: w.close }))
    // Staff can never work outside shop hours.
    .flatMap((w) =>
      shopToday
        .map((s) => ({ start: Math.max(w.start, s.open), end: Math.min(w.end, s.close) }))
        .filter((i) => i.start < i.end),
    );
}

export interface StaffSlot {
  start: Minutes;
  staffIds: string[];
}

/**
 * Slots for a service on a date. With staffId = "any", a slot is offered when at least one
 * qualified barber is free, and lists every barber who could take it.
 */
export function slotsForService(args: {
  site: TenantSite;
  serviceId: string;
  staffId: string | "any";
  date: string;
  busyByStaff: Record<string, Interval[]>;
  notBefore?: Minutes;
  stepMin?: number;
}): StaffSlot[] {
  const service = args.site.services.find((s) => s.id === args.serviceId);
  if (!service) return [];
  const candidates = args.site.staff.filter(
    (m) => m.serviceIds.includes(service.id) && (args.staffId === "any" || m.id === args.staffId),
  );
  const byStart = new Map<Minutes, string[]>();
  for (const member of candidates) {
    const starts = generateSlots({
      windows: windowsFor(args.site, member, args.date),
      durationMin: service.durationMin,
      bufferMin: service.bufferMin,
      busy: args.busyByStaff[member.id] ?? [],
      notBefore: args.notBefore,
      stepMin: args.stepMin,
    });
    for (const start of starts) byStart.set(start, [...(byStart.get(start) ?? []), member.id]);
  }
  return [...byStart.entries()]
    .sort(([a], [b]) => a - b)
    .map(([start, staffIds]) => ({ start, staffIds }));
}
