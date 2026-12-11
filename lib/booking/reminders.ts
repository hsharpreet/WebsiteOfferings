import { type ReminderDispatch } from "@/lib/booking/reminder-shop";
import type { BookingRecord, BookingReminderKind, BookingRepo, BookingStatus } from "@/lib/booking/save";
import {
  buildBookingText,
  sendBookingText,
  type BookingSmsSender,
  type BookingSmsStore,
  type BookingTextKind,
} from "@/lib/booking/texts";
import type { TenantSite } from "@/lib/site/types";
import { localNow, localToUtc } from "@/lib/time/local";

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
 *
 * The same sweep sends the after-visit review text (WEB-138): once, from 2 h after the
 * appointment ends, only between 8 a.m. and 8 p.m. shop time (D-029), and never more than 24 h late.
 */

/** "review" is timed from the end of the visit, so it is not one of the before-start reminders. */
export type TimedReminderKind = Exclude<BookingReminderKind, "review">;

export const BOOKING_REMINDERS: readonly {
  kind: TimedReminderKind;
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
  send: TimedReminderKind | null;
  mark: TimedReminderKind[];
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
  send: TimedReminderKind | null;
  mark: TimedReminderKind[];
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

export const REVIEW_DELAY_HOURS = 2;
export const REVIEW_GIVE_UP_HOURS = 24;
/** Shop-local minutes: review texts go from 8:00 a.m. up to, not including, 8:00 p.m. */
export const REVIEW_SEND_WINDOW = { from: 8 * 60, to: 20 * 60 };

/**
 * Bookings whose review text should go out at `now`. One that falls in quiet hours is simply
 * not picked, so a later run sends it; after the give-up time it is never picked again.
 */
export function pickDueReviews(candidates: readonly ReminderCandidate[], now: Date): ReminderCandidate[] {
  return candidates.filter(({ booking, site, optedOut }) => {
    if (booking.status === "cancelled" || !booking.smsConsent?.given || optedOut) return false;
    if (!site.googleReviewUrl?.trim() || booking.remindersSent?.includes("review")) return false;
    const startsAt = localToUtc(booking.date, booking.startMin, site.timezone).getTime();
    const dueAt = startsAt + booking.durationMin * MIN_MS + REVIEW_DELAY_HOURS * HOUR_MS;
    if (now.getTime() < dueAt || now.getTime() > dueAt + REVIEW_GIVE_UP_HOURS * HOUR_MS) return false;
    const { minutes } = localNow(site.timezone, now);
    return minutes >= REVIEW_SEND_WINDOW.from && minutes < REVIEW_SEND_WINDOW.to;
  });
}

function textKindFor(kind: TimedReminderKind): BookingTextKind {
  return kind === "24h" ? "reminder_24h" : "reminder_2h";
}

/**
 * Orchestrates one sweep (reminders, then review texts) over a BookingRepo, marking before
 * sending (so a crash skips one text rather than repeating it).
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
  const dispatchFor = (site: TenantSite): ReminderDispatch =>
    deps.resolveShop ? deps.resolveShop(site) : { shopName: site.name, from: null, ownSender: false };
  // Older bookings are past every reminder and review window, so they are not loaded.
  const fromDate = new Date(now.getTime() - 2 * 86_400_000).toISOString().slice(0, 10);
  const active = await deps.repo.listActive(fromDate);
  const candidates: ReminderCandidate[] = [];
  for (const booking of active) {
    const site = await deps.getSite(booking.slug);
    if (!site) continue;
    // Checked against the line this shop sends from. A failed read stops the sweep: nothing is sent.
    const optedOut = await deps.smsStore.isOptedOut(booking.phone, dispatchFor(site).from ?? undefined);
    candidates.push({ booking, site, optedOut });
  }

  const due = pickDueReminders(candidates, now);
  let marked = 0;
  let sent = 0;
  let skippedNoSender = 0;

  for (const item of due) {
    const dispatch = dispatchFor(item.site);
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

  for (const { booking, site } of pickDueReviews(candidates, now)) {
    const dispatch = dispatchFor(site);
    if (dispatch.ownSender && !dispatch.from) {
      skippedNoSender += 1;
      continue;
    }
    const body = buildBookingText("review", {
      shopName: dispatch.shopName,
      locale: (booking.smsConsent.given && booking.smsConsent.locale) || "en",
      reviewUrl: site.googleReviewUrl,
      firstName: booking.name.trim().split(/\s+/)[0],
    });
    if (!body) continue;
    await deps.repo.markRemindersSent(booking.id, ["review"]);
    marked += 1;
    const from = dispatch.ownSender ? (dispatch.from ?? undefined) : undefined;
    const result = await deps.sender.send(booking.phone, body, from);
    if (result.ok) sent += 1;
  }

  return { checked: candidates.length, marked, sent, skippedNoSender };
}
