import { slotsForService, type Interval, type StaffSlot } from "@/lib/booking/slots";
import type { Minutes, TenantSite } from "@/lib/site/types";
import { addDays } from "@/lib/time/local";

/**
 * Availability for the in-house booking page (WEB-089). Pure, no I/O.
 * Wraps lib/booking/slots.ts with: the shop's slot grid, existing bookings turned into
 * busy time (service length + clean-up buffer), a same-day lead time and a look-ahead window.
 * The GiST no-overlap constraint in Postgres stays the final guard against double-booking.
 */

export const ALLOWED_STEPS = [5, 10, 15, 20, 30, 60] as const;
export const DEFAULT_STEP_MIN = 15;
export const DEFAULT_LEAD_MIN = 30;
export const DEFAULT_DAYS_AHEAD = 14;

/** The shop's slot grid in minutes. Falls back to 15 when unset or not an allowed value. */
export function slotStepFor(site: Pick<TenantSite, "slotStepMin">): number {
  const step = site.slotStepMin;
  return step !== undefined && (ALLOWED_STEPS as readonly number[]).includes(step) ? step : DEFAULT_STEP_MIN;
}

/** An existing booking as the time it blocks: its own length plus its clean-up buffer. */
export function bookingToBusy(b: { startMin: Minutes; durationMin: number; bufferMin: number }): Interval {
  return { start: b.startMin, end: b.startMin + b.durationMin + b.bufferMin };
}

/** Joins two busy maps (staff id to intervals). */
export function mergeBusy(a: Record<string, Interval[]>, b: Record<string, Interval[]>): Record<string, Interval[]> {
  const out: Record<string, Interval[]> = { ...a };
  for (const [id, list] of Object.entries(b)) out[id] = [...(out[id] ?? []), ...list];
  return out;
}

export interface AvailabilityDay {
  date: string;
  slots: StaffSlot[];
  isToday: boolean;
}

export function availabilityDays(args: {
  site: TenantSite;
  serviceId: string;
  staffId: string | "any";
  /** Today in the shop's zone, YYYY-MM-DD */
  today: string;
  /** Minutes since local midnight right now */
  nowMinutes: Minutes;
  busyFor: (date: string) => Record<string, Interval[]>;
  daysAhead?: number;
  leadMin?: number;
}): AvailabilityDay[] {
  const { site, serviceId, staffId, today, nowMinutes, busyFor } = args;
  const daysAhead = args.daysAhead ?? DEFAULT_DAYS_AHEAD;
  const lead = args.leadMin ?? DEFAULT_LEAD_MIN;
  return Array.from({ length: daysAhead }, (_, i) => {
    const date = addDays(today, i);
    const slots = slotsForService({
      site,
      serviceId,
      staffId,
      date,
      busyByStaff: busyFor(date),
      notBefore: i === 0 ? nowMinutes + lead : 0,
      stepMin: slotStepFor(site),
    });
    return { date, slots, isToday: i === 0 };
  });
}

/**
 * The server-side check for a save: is this exact start still offered, and who takes it?
 * Returns the staff id to book (the asked-for person, or the first free one for "any"),
 * or null when the slot is gone or was never on offer.
 */
export function resolveSlot(args: {
  site: TenantSite;
  serviceId: string;
  staffId: string | "any";
  date: string;
  startMin: Minutes;
  busyByStaff: Record<string, Interval[]>;
  notBefore?: Minutes;
}): string | null {
  const offered = slotsForService({
    site: args.site,
    serviceId: args.serviceId,
    staffId: args.staffId,
    date: args.date,
    busyByStaff: args.busyByStaff,
    notBefore: args.notBefore,
    stepMin: slotStepFor(args.site),
  });
  return offered.find((s) => s.start === args.startMin)?.staffIds[0] ?? null;
}
