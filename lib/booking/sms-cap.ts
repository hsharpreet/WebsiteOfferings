import { createHash } from "node:crypto";
import { createTwilioBookingSender, type BookingSmsSender } from "@/lib/booking/texts";
import { dbDelete, dbSelect, dbUpsert, isDbConfigured } from "@/lib/db";
import { normalisePhone } from "@/lib/sms";

/** Deletes stored counts not written for 2 days: they no longer limit anything. */
export async function pruneCapRows(now: Date = new Date()): Promise<void> {
  if (!isDbConfigured()) return;
  const before = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();
  await dbDelete("app_settings", `key=like.cap_*&updated_by=eq.sms-cap&updated_at=lt.${before}`);
}

/**
 * Limits that stop booking texts being used to flood a phone (WEB-150, security review H1). SERVER ONLY.
 * Counts are kept in memory and, when Supabase is configured, in `app_settings` (0009) so they
 * survive a restart. If the database cannot be read or written, the memory count still applies.
 * Keys are hashed: no phone number or manage token is stored.
 */

export const MAX_TEXTS_PER_PHONE = 6;
export const MAX_MOVES_PER_BOOKING = 3;
export const MAX_NEW_BOOKINGS_PER_SHOP = 20;
const HOUR_MS = 60 * 60 * 1000;
const WINDOW_MS = 24 * 60 * 60 * 1000;
const MAX_KEYS = 5000;

export interface CapStore {
  read(key: string): Promise<number[]>;
  write(key: string, times: number[]): Promise<void>;
}

export interface CapLedger {
  /** Records one use and returns true, or returns false when `max` were used in the window (default 24 h). */
  claim(key: string, max: number, now: Date, windowMs?: number): Promise<boolean>;
}

export function createCapLedger(store: CapStore | null = null): CapLedger {
  const memory = new Map<string, number[]>();
  // One claim at a time per key, so two requests cannot both take the last place.
  const queue = new Map<string, Promise<unknown>>();

  async function claimNow(key: string, max: number, now: number, windowMs: number): Promise<boolean> {
    const fresh = (times: number[]) => times.filter((t) => now - t < windowMs);
    let stored: number[] = [];
    if (store) {
      try {
        stored = fresh(await store.read(key));
      } catch {
        console.error("[booking-sms] cap read failed, using the in-memory count");
      }
    }
    const held = fresh(memory.get(key) ?? []);
    const recent = stored.length > held.length ? stored : held;
    if (recent.length >= max) return false;

    const next = [...recent, now];
    memory.delete(key);
    memory.set(key, next);
    // Drop the oldest key only: clearing everything would reset every limit at once.
    if (memory.size > MAX_KEYS) memory.delete(memory.keys().next().value as string);
    if (store) {
      try {
        await store.write(key, next);
      } catch {
        console.error("[booking-sms] cap write failed, using the in-memory count");
      }
    }
    return true;
  }

  return {
    claim(key, max, now, windowMs = WINDOW_MS) {
      const run = (queue.get(key) ?? Promise.resolve()).then(() => claimNow(key, max, now.getTime(), windowMs));
      const tail: Promise<void> = run
        .then(
          () => {},
          () => {},
        )
        .then(() => {
          if (queue.get(key) === tail) queue.delete(key);
        });
      queue.set(key, tail);
      return run;
    },
  };
}

export function createSettingsCapStore(): CapStore {
  return {
    async read(key) {
      const [row] = await dbSelect<{ value: { times?: unknown } | null }>(
        "app_settings",
        `key=eq.${encodeURIComponent(key)}&select=value`,
      );
      const times = row?.value?.times;
      return Array.isArray(times) ? times.filter((t): t is number => typeof t === "number") : [];
    },
    async write(key, times) {
      const row = { key, value: { times }, updated_at: new Date().toISOString(), updated_by: "sms-cap" };
      await dbUpsert("app_settings", row, "key");
    },
  };
}

declare global {
  var __bookfrontCapLedger: CapLedger | undefined;
}

/** Held on globalThis so every route in one server shares the same counts. */
export function getCapLedger(): CapLedger {
  return (globalThis.__bookfrontCapLedger ??= createCapLedger(isDbConfigured() ? createSettingsCapStore() : null));
}

export function resetCapLedger(): void {
  globalThis.__bookfrontCapLedger = undefined;
}

const hashed = (value: string) => createHash("sha256").update(value).digest("hex").slice(0, 32);

export function claimMove(token: string, now: Date, ledger: CapLedger = getCapLedger()): Promise<boolean> {
  return ledger.claim(`cap_move:${hashed(token)}`, MAX_MOVES_PER_BOOKING, now);
}

/** At most `MAX_NEW_BOOKINGS_PER_SHOP` new bookings per shop per hour, so a script cannot fill a calendar (M2). */
export function claimShopBooking(slug: string, now: Date, ledger: CapLedger = getCapLedger()): Promise<boolean> {
  return ledger.claim(`cap_book:${hashed(slug)}`, MAX_NEW_BOOKINGS_PER_SHOP, now, HOUR_MS);
}

/** Wraps a sender so one destination number gets at most `MAX_TEXTS_PER_PHONE` texts in 24 h. */
export function withDailyCap(
  sender: BookingSmsSender,
  opts: { ledger?: CapLedger; now?: () => Date } = {},
): BookingSmsSender {
  return {
    async send(to, body, from) {
      const phone = normalisePhone(to);
      if (phone) {
        const ledger = opts.ledger ?? getCapLedger();
        const now = (opts.now ?? (() => new Date()))();
        if (!(await ledger.claim(`cap_sms:${hashed(phone)}`, MAX_TEXTS_PER_PHONE, now))) {
          return { ok: false, error: "daily_cap" };
        }
      }
      return sender.send(to, body, from);
    },
  };
}

/** The sender every route must use for booking texts. */
export function createBookingSender(): BookingSmsSender {
  return withDailyCap(createTwilioBookingSender());
}
