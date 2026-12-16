import { bookingToBusy, DEFAULT_DAYS_AHEAD, DEFAULT_LEAD_MIN, resolveSlot } from "@/lib/booking/availability";
import type { Interval } from "@/lib/booking/slots";
import type { SmsConsentRecord } from "@/lib/booking/sms-consent";
import { normalisePhone } from "@/lib/sms";
import type { TenantSite } from "@/lib/site/types";
import { addDays, localNow } from "@/lib/time/local";

/**
 * Save a booking (WEB-089 step 2b). Pure logic over a repository interface: no DB, no network.
 * The real repository (Supabase, step 4) must enforce the GiST `no_overlap` constraint and report
 * a violation (SQLSTATE 23P01) as `{ ok: false, reason: "conflict" }`; this file never trusts the page.
 */

/** Global kill switch. Off unless the env var is exactly "true". */
export function bookingSaveEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.BOOKING_SAVE_ENABLED === "true";
}

export type BookingStatus = "booked" | "confirmed" | "cancelled";
/** Texts the cron sends once per booking: two reminders, then the after-visit review text. */
export type BookingReminderKind = "24h" | "2h" | "review";

export interface BookingRecord {
  id: string;
  /** Opaque token for the manage link (/m/<token>, step 5) */
  token: string;
  slug: string;
  serviceId: string;
  staffId: string;
  date: string;
  startMin: number;
  durationMin: number;
  bufferMin: number;
  name: string;
  /** E.164, +1XXXXXXXXXX */
  phone: string;
  email: string;
  smsConsent: SmsConsentRecord;
  /** Client-made key so a double tap returns the same booking */
  idempotencyKey: string | null;
  /** UTC ISO time the row was made */
  createdAt: string;
  /** Lifecycle status (step 5); omitted on legacy fixtures means "booked". */
  status?: BookingStatus;
  /** Which reminders have already been handled ("24h", "2h"). */
  remindersSent?: BookingReminderKind[];
  /** UTC ISO time the customer confirmed (e.g. replied "C"). */
  confirmedAt?: string | null;
  /** UTC ISO time the customer cancelled. */
  cancelledAt?: string | null;
  /** UTC ISO time of the last change. */
  updatedAt?: string;
}

/** `duplicate`: the same idempotency key was saved first (a double tap), so `booking` is that earlier row. */
export type InsertResult = { ok: true; booking: BookingRecord; duplicate?: boolean } | { ok: false; reason: "conflict" };

export interface BookingRepo {
  /** Busy time per staff id for one shop and date (start/end only, buffer included). Cancelled rows are ignored. */
  busyFor(slug: string, date: string, excludeBookingId?: string): Promise<Record<string, Interval[]>>;
  findByKey(slug: string, key: string): Promise<BookingRecord | null>;
  /** Must fail with "conflict" when the same person already has overlapping time. */
  insert(record: BookingRecord): Promise<InsertResult>;
  findByToken(token: string): Promise<BookingRecord | null>;
  /** All non-cancelled bookings for this E.164 phone across all shops. */
  findUpcomingByPhone(phone: string): Promise<BookingRecord[]>;
  /** Non-cancelled bookings across all shops dated `fromDate` (YYYY-MM-DD) or later (for reminder scheduling). */
  listActive(fromDate?: string): Promise<BookingRecord[]>;
  /** One shop's non-cancelled bookings dated `from` to `to` inclusive, optionally one staff member's. */
  listForShop(slug: string, from: string, to: string, staffId?: string): Promise<BookingRecord[]>;
  /** Moves an appointment while enforcing the same non-overlap rule (excluding itself). Resets remindersSent. */
  reschedule(
    id: string,
    patch: { date: string; startMin: number; staffId: string; updatedAt: string },
  ): Promise<InsertResult>;
  updateStatus(
    id: string,
    patch: { status: BookingStatus; confirmedAt?: string | null; cancelledAt?: string | null; updatedAt: string },
  ): Promise<BookingRecord | null>;
  markRemindersSent(id: string, kinds: BookingReminderKind[]): Promise<BookingRecord | null>;
}

export interface SaveDeps {
  repo: BookingRepo;
  getSite: (slug: string) => Promise<TenantSite | null>;
  now?: () => Date;
  newToken?: () => string;
  newId?: () => string;
  /** Asked just before a new booking is written; false = this shop has had too many lately. */
  claimNewBooking?: (slug: string, now: Date) => Promise<boolean>;
}

export type SaveField = "slug" | "serviceId" | "staffId" | "date" | "startMinutes" | "name" | "phone" | "email" | "smsConsent";

export type SaveResult =
  | { ok: true; booking: BookingRecord; duplicate: boolean }
  | { ok: false; error: "invalid"; fields: SaveField[] }
  | { ok: false; error: "not_found" }
  | { ok: false; error: "slot_taken" }
  | { ok: false; error: "too_many" };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isRealDate(date: string): boolean {
  if (!DATE_RE.test(date)) return false;
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
}

function str(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

/** Consent is stored as sent, but only known shapes: untick or junk means "not given". */
export function parseConsent(raw: unknown): SmsConsentRecord | null {
  if (raw === undefined || raw === null) return { given: false };
  if (typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  if (c.given !== true) return c.given === false || c.given === undefined ? { given: false } : null;
  const version = str(c.version, 40);
  const at = typeof c.at === "string" ? new Date(c.at) : null;
  if (!version || !at || Number.isNaN(at.getTime())) return null;
  const locale = c.locale === "fr" || c.locale === "es" ? c.locale : "en";
  return { given: true, version, at: at.toISOString(), locale };
}

const randomToken = () => crypto.randomUUID().replace(/-/g, "").slice(0, 16);

export async function saveBooking(deps: SaveDeps, input: unknown): Promise<SaveResult> {
  const now = (deps.now ?? (() => new Date()))();
  const body = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;

  const slug = str(body.slug, 80);
  const serviceId = str(body.serviceId, 80);
  const staffId = str(body.staffId, 80);
  const date = str(body.date, 10);
  const startMinutes = body.startMinutes;
  const name = str(body.name, 80).replace(/\s+/g, " ");
  const phone = typeof body.phone === "string" ? normalisePhone(body.phone) : null;
  const email = str(body.email, 200);
  const consent = parseConsent(body.smsConsent);
  const key = str(body.idempotencyKey, 80) || null;

  const fields: SaveField[] = [];
  if (!slug) fields.push("slug");
  if (!serviceId) fields.push("serviceId");
  if (!staffId) fields.push("staffId");
  if (!isRealDate(date)) fields.push("date");
  if (typeof startMinutes !== "number" || !Number.isInteger(startMinutes) || startMinutes < 0 || startMinutes >= 1440) fields.push("startMinutes");
  if (name.length < 2 || /https?:|www\./i.test(name)) fields.push("name");
  if (!phone) fields.push("phone");
  if (email !== "" && !EMAIL_RE.test(email)) fields.push("email");
  if (!consent) fields.push("smsConsent");
  if (fields.length > 0 || !phone || !consent || typeof startMinutes !== "number") {
    return { ok: false, error: "invalid", fields };
  }

  const site = await deps.getSite(slug);
  if (!site) return { ok: false, error: "not_found" };
  const service = site.services.find((s) => s.id === serviceId);
  if (!service) return { ok: false, error: "invalid", fields: ["serviceId"] };
  if (staffId !== "any") {
    const member = site.staff.find((m) => m.id === staffId);
    if (!member || !member.serviceIds.includes(service.id)) return { ok: false, error: "invalid", fields: ["staffId"] };
  }

  // Same key, same shop: hand back the first booking (a double tap or a retry).
  if (key) {
    const existing = await deps.repo.findByKey(slug, key);
    if (existing) return { ok: true, booking: existing, duplicate: true };
  }

  // Dates: today up to the look-ahead window, in the shop's own zone.
  const local = localNow(site.timezone, now);
  if (date < local.date || date > addDays(local.date, DEFAULT_DAYS_AHEAD - 1)) return { ok: false, error: "slot_taken" };

  const busyByStaff = await deps.repo.busyFor(slug, date);
  const chosen = resolveSlot({
    site,
    serviceId,
    staffId: staffId as string | "any",
    date,
    startMin: startMinutes,
    busyByStaff,
    notBefore: date === local.date ? local.minutes + DEFAULT_LEAD_MIN : 0,
  });
  if (!chosen) return { ok: false, error: "slot_taken" };

  const record: BookingRecord = {
    id: (deps.newId ?? (() => crypto.randomUUID()))(),
    token: (deps.newToken ?? randomToken)(),
    slug,
    serviceId,
    staffId: chosen,
    date,
    startMin: startMinutes,
    durationMin: service.durationMin,
    bufferMin: service.bufferMin,
    name,
    phone,
    email,
    smsConsent: consent,
    idempotencyKey: key,
    createdAt: now.toISOString(),
    status: "booked",
    remindersSent: [],
  };
  if (deps.claimNewBooking && !(await deps.claimNewBooking(slug, now))) return { ok: false, error: "too_many" };
  const result = await deps.repo.insert(record);
  if (!result.ok) return { ok: false, error: "slot_taken" };
  return { ok: true, booking: result.booking, duplicate: result.duplicate ?? false };
}

/**
 * In-memory repository for tests and the flag-off dev path. It copies the database rule:
 * one person cannot hold two overlapping active bookings (own length plus buffer).
 */
export function createMemoryRepo(): BookingRepo & { all: () => BookingRecord[] } {
  const rows: BookingRecord[] = [];
  const isActive = (r: BookingRecord) => r.status !== "cancelled";
  const hasConflict = (candidate: Pick<BookingRecord, "slug" | "staffId" | "date" | "startMin" | "durationMin" | "bufferMin">, excludeId?: string) => {
    const mine = bookingToBusy(candidate);
    return rows.some((r) => {
      if (!isActive(r) || (excludeId && r.id === excludeId)) return false;
      if (r.slug !== candidate.slug || r.staffId !== candidate.staffId || r.date !== candidate.date) return false;
      const other = bookingToBusy(r);
      return mine.start < other.end && other.start < mine.end;
    });
  };
  return {
    all: () => rows.map((r) => ({ ...r, remindersSent: r.remindersSent ? [...r.remindersSent] : [] })),
    async busyFor(slug, date, excludeBookingId) {
      const out: Record<string, Interval[]> = {};
      for (const r of rows.filter((x) => isActive(x) && x.slug === slug && x.date === date && x.id !== excludeBookingId)) {
        (out[r.staffId] ??= []).push(bookingToBusy(r));
      }
      return out;
    },
    async findByKey(slug, key) {
      return rows.find((r) => r.slug === slug && r.idempotencyKey === key) ?? null;
    },
    async insert(record) {
      const normalised: BookingRecord = {
        ...record,
        status: record.status ?? "booked",
        remindersSent: record.remindersSent ? [...record.remindersSent] : [],
      };
      if (isActive(normalised) && hasConflict(normalised)) return { ok: false, reason: "conflict" };
      rows.push(normalised);
      return { ok: true, booking: { ...normalised } };
    },
    async findByToken(token) {
      const hit = rows.find((r) => r.token === token);
      return hit ? { ...hit, remindersSent: hit.remindersSent ? [...hit.remindersSent] : [] } : null;
    },
    async findUpcomingByPhone(phone) {
      return rows
        .filter((r) => isActive(r) && r.phone === phone)
        .map((r) => ({ ...r, remindersSent: r.remindersSent ? [...r.remindersSent] : [] }));
    },
    async listActive(fromDate) {
      return rows
        .filter((r) => isActive(r) && (!fromDate || r.date >= fromDate))
        .map((r) => ({ ...r, remindersSent: r.remindersSent ? [...r.remindersSent] : [] }));
    },
    async listForShop(slug, from, to, staffId) {
      return rows
        .filter((r) => isActive(r) && r.slug === slug && r.date >= from && r.date <= to && (!staffId || r.staffId === staffId))
        .map((r) => ({ ...r, remindersSent: r.remindersSent ? [...r.remindersSent] : [] }));
    },
    async reschedule(id, patch) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return { ok: false, reason: "conflict" };
      const cur = rows[idx];
      const next: BookingRecord = {
        ...cur,
        date: patch.date,
        startMin: patch.startMin,
        staffId: patch.staffId,
        updatedAt: patch.updatedAt,
        remindersSent: [],
      };
      if (hasConflict(next, id)) return { ok: false, reason: "conflict" };
      rows[idx] = next;
      return { ok: true, booking: { ...next, remindersSent: [] } };
    },
    async updateStatus(id, patch) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const cur = rows[idx];
      const next: BookingRecord = {
        ...cur,
        status: patch.status,
        confirmedAt: patch.confirmedAt !== undefined ? patch.confirmedAt : cur.confirmedAt,
        cancelledAt: patch.cancelledAt !== undefined ? patch.cancelledAt : cur.cancelledAt,
        updatedAt: patch.updatedAt,
      };
      rows[idx] = next;
      return { ...next, remindersSent: next.remindersSent ? [...next.remindersSent] : [] };
    },
    async markRemindersSent(id, kinds) {
      const idx = rows.findIndex((r) => r.id === id);
      if (idx === -1) return null;
      const cur = rows[idx];
      const merged = Array.from(new Set([...(cur.remindersSent ?? []), ...kinds])) as BookingReminderKind[];
      const next: BookingRecord = { ...cur, remindersSent: merged };
      rows[idx] = next;
      return { ...next, remindersSent: [...merged] };
    },
  };
}

type DevBookingRepo = BookingRepo & { all: () => BookingRecord[] };

declare global {
  var __bookfrontDevRepo: DevBookingRepo | undefined;
}

/**
 * Shared dev/test in-memory repo until step 4 supplies repo-supabase.ts. Never used in production builds.
 * Held on globalThis so route handlers and server components (separate module graphs in Next dev) share one instance.
 */
export function getDevBookingRepo(): DevBookingRepo {
  return (globalThis.__bookfrontDevRepo ??= createMemoryRepo());
}

/** Test helper to reset the shared dev in-memory repo between route tests. */
export function resetDevBookingRepo(): void {
  globalThis.__bookfrontDevRepo = undefined;
}
