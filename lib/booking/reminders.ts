import { type ReminderDispatch } from "@/lib/booking/reminder-shop";
import type { BookingRecord, BookingReminderKind, BookingRepo, BookingStatus } from "@/lib/booking/save";
import {
  sendBookingText,
  type BookingSmsSender,
  type BookingSmsStore,
  type BookingTextKind,
} from "@/lib/booking/texts";
import type { TenantSite } from "@/lib/site/types";
import { localToUtc } from "@/lib/time/local";

/**
 * Pure reminder scheduling for in-house bookings (WEB-089 step 5).
 * Picks which bookings are due for their 24 h or 2 h reminder at a given moment `now`.
 * Follows the same crash-safe rules as `lib/demo-shop/reminders.ts`:
 * - Nothing after cancellation, without `smsConsent`, after STOP opt-out, or once started.
 * - A reminder applies only if the booking was made (or last moved) far enough ahead of the
 *   reminder moment (at least 60 min before the 24 h mark, 30 min before the 2 h mark), so
 *   someone who just booked never gets an immediate duplicate text.
 * - If both 24 h and 2 h are due at once (e.g. after a cron outage), only the nearest (2 h)
 *   is sent while both are marked handled.
 */

export const BOOKING_REMINDERS: readonly {
  kind: BookingReminderKind;
  hoursBefore: number;
  minLeadBeforeReminderMin: number;
}[] = [
  { kind: "24h", hoursBefore: 24, minLeadBeforeReminderMin: 60 },
  { kind: "2h", hoursBefore: 2, minLeadBeforeReminderMin: 30 },
];

const HOUR_MS = 60 * 60 * 1000;
const MIN_MS = 60 * 1000;

export interface DueReminderInput {
  startsAt: Date;
  /** When the booking was created (or last rescheduled, so moving resets lead time). */
  bookedAt: Date;
  status: BookingStatus;
  smsConsent: boolean;
  optedOut?: boolean;
  remindersSent: readonly BookingReminderKind[];
}

export interface DueReminderDecision {
  send: BookingReminderKind | null;
  mark: BookingReminderKind[];
}

export function dueBookingReminder(input: DueReminderInput, now: Date): DueReminderDecision {
  if (input.status === "cancelled" || !input.smsConsent || input.optedOut || now.getTime() >= input.startsAt.getTime()) {
    return { send: null, mark: [] };
  }

  const due = BOOKING_REMINDERS.filter(({ kind, hoursBefore }) => {
    const triggerAt = input.startsAt.getTime() - hoursBefore * HOUR_MS;
    return !input.remindersSent.includes(kind) && now.getTime() >= triggerAt;
  });
  if (due.length === 0) return { send: null, mark: [] };

  const nearest = due[due.length - 1];
  const triggerAt = input.startsAt.getTime() - nearest.hoursBefore * HOUR_MS;
  const applies = input.bookedAt.getTime() <= triggerAt - nearest.minLeadBeforeReminderMin * MIN_MS;
  return {
    send: applies ? nearest.kind : null,
    mark: due.map((d) => d.kind),
  };
}

export interface ReminderCandidate {
  booking: BookingRecord;
  site: TenantSite;
  optedOut?: boolean;
}

export interface ScheduledReminder {
  booking: BookingRecord;
  site: TenantSite;
  startsAt: Date;
  send: BookingReminderKind | null;
  mark: BookingReminderKind[];
}

/**
 * Pure batch selector: given bookings + their shop configs + `now`, returns every booking
 * that has reminders to mark or send right now.
 */
export function pickDueReminders(candidates: readonly ReminderCandidate[], now: Date): ScheduledReminder[] {
  const out: ScheduledReminder[] = [];
  for (const { booking, site, optedOut } of candidates) {
    const startsAt = localToUtc(booking.date, booking.startMin, site.timezone);
    const bookedAt = new Date(booking.updatedAt ?? booking.createdAt);
    const decision = dueBookingReminder(
      {
        startsAt,
        bookedAt,
        status: booking.status ?? "booked",
        smsConsent: Boolean(booking.smsConsent?.given),
        optedOut: Boolean(optedOut),
        remindersSent: booking.remindersSent ?? [],
      },
      now,
    );
    if (decision.mark.length > 0) {
      out.push({ booking, site, startsAt, send: decision.send, mark: decision.mark });
    }
  }
  return out;
}

function textKindFor(kind: BookingReminderKind): BookingTextKind {
  return kind === "24h" ? "reminder_24h" : "reminder_2h";
}

/**
 * Orchestrates one reminder sweep over a BookingRepo, marking reminders before sending
 * (so a crash skips one reminder rather than repeating it).
 */
export async function runBookingReminders(
  deps: {
    repo: BookingRepo;
    smsStore: BookingSmsStore;
    sender: BookingSmsSender;
    getSite: (slug: string) => Promise<TenantSite | null>;
    appUrl?: string;
    /**
     * Per-shop name and sender (WEB-085 step 18). When omitted, every shop uses `site.name`
     * and the shared booking sender passed in `sender` (not Bookfront's 855).
     */
    resolveShop?: (site: TenantSite) => ReminderDispatch;
  },
  now: Date = new Date(),
): Promise<{ checked: number; marked: number; sent: number; skippedNoSender: number }> {
  const active = await deps.repo.listActive();
  const candidates: ReminderCandidate[] = [];
  for (const booking of active) {
    const site = await deps.getSite(booking.slug);
    if (!site) continue;
    const optedOut = await deps.smsStore.isOptedOut(booking.phone);
    candidates.push({ booking, site, optedOut });
  }

  const due = pickDueReminders(candidates, now);
  let marked = 0;
  let sent = 0;
  let skippedNoSender = 0;
  for (const item of due) {
    const dispatch: ReminderDispatch = deps.resolveShop
      ? deps.resolveShop(item.site)
      : { shopName: item.site.name, from: null, ownSender: false };
    // A client shop with no sender is left unmarked so a later run can send once the number exists.
    // Never call the sender: an omitted From would be Bookfront's 855.
    if (dispatch.ownSender && !dispatch.from) {
      skippedNoSender += 1;
      continue;
    }
    // Mark first, then send: crash-safe against duplicate reminders.
    const updated = (await deps.repo.markRemindersSent(item.booking.id, item.mark)) ?? item.booking;
    marked += 1;
    if (!item.send) continue;
    const serviceName = item.site.services.find((s) => s.id === updated.serviceId)?.name ?? "Appointment";
    const outcome = await sendBookingText(
      { sender: deps.sender, smsStore: deps.smsStore, appUrl: deps.appUrl },
      {
        booking: updated,
        kind: textKindFor(item.send),
        shopName: dispatch.shopName,
        serviceName,
        timeZone: item.site.timezone,
        from: dispatch.ownSender ? (dispatch.from ?? undefined) : undefined,
      },
    );
    if (outcome.sent) sent += 1;
  }

  return { checked: candidates.length, marked, sent, skippedNoSender };
}
