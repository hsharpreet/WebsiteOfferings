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
}

export type InsertResult = { ok: true; booking: BookingRecord } | { ok: false; reason: "conflict" };

export interface BookingRepo {
  /** Busy time per staff id for one shop and date (start/end only, buffer included). */
  busyFor(slug: string, date: string): Promise<Record<string, Interval[]>>;
  findByKey(slug: string, key: string): Promise<BookingRecord | null>;
  /** Must fail with "conflict" when the same person already has overlapping time. */
  insert(record: BookingRecord): Promise<InsertResult>;
}

export interface SaveDeps {
  repo: BookingRepo;
  getSite: (slug: string) => Promise<TenantSite | null>;
  now?: () => Date;
  newToken?: () => string;
  newId?: () => string;
}

export type SaveField = "slug" | "serviceId" | "staffId" | "date" | "startMinutes" | "name" | "phone" | "email" | "smsConsent";

export type SaveResult =
  | { ok: true; booking: BookingRecord; duplicate: boolean }
  | { ok: false; error: "invalid"; fields: SaveField[] }
  | { ok: false; error: "not_found" }
  | { ok: false; error: "slot_taken" };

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
  };
  const result = await deps.repo.insert(record);
  if (!result.ok) return { ok: false, error: "slot_taken" };
  return { ok: true, booking: result.booking, duplicate: false };
}

/**
 * In-memory repository for tests and the flag-off dev path. It copies the database rule:
 * one person cannot hold two overlapping bookings (own length plus buffer).
 */
export function createMemoryRepo(): BookingRepo & { all: () => BookingRecord[] } {
  const rows: BookingRecord[] = [];
  return {
    all: () => [...rows],
    async busyFor(slug, date) {
      const out: Record<string, Interval[]> = {};
      for (const r of rows.filter((x) => x.slug === slug && x.date === date)) {
        (out[r.staffId] ??= []).push(bookingToBusy(r));
      }
      return out;
    },
    async findByKey(slug, key) {
      return rows.find((r) => r.slug === slug && r.idempotencyKey === key) ?? null;
    },
    async insert(record) {
      const mine = bookingToBusy(record);
      const clash = rows.some((r) => {
        if (r.slug !== record.slug || r.staffId !== record.staffId || r.date !== record.date) return false;
        const other = bookingToBusy(r);
        return mine.start < other.end && other.start < mine.end;
      });
      if (clash) return { ok: false, reason: "conflict" };
      rows.push(record);
      return { ok: true, booking: record };
    },
  };
}
