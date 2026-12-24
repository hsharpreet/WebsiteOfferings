/**
 * The weekday call-list job (POST /api/cron/leads) spends Google Places and Claude calls.
 * One row in app_settings turns that job off. The /leads page flips it.
 * Service role only (migration 0009, RLS on, no policies).
 *
 * Before the migration, the table is missing. That is "not paused": the job keeps its old
 * behaviour, and the switch says it is unavailable.
 */
import { DbError, dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";

export const LEADS_DAILY_KEY = "leads_daily_paused";

/** app_settings key holding how many businesses one weekday run adds (r111, WEB-136). */
export const LEADS_DAILY_COUNT_KEY = "leads_daily_count";
/** Default size of a day's list: about 15–20, what one caller can work in 1–2 hours (WEB-168). */
export const LEADS_DAILY_DEFAULT = 18;
export const LEADS_DAILY_COUNT_MIN = 1;
export const LEADS_DAILY_COUNT_MAX = 50;

/** The shared /leads password does not name a person. This is what we store in updated_by. */
export const LEADS_DAILY_ACTOR = "leads dashboard";

export interface LeadsDailyState {
  /** False when Supabase is off or the table does not exist yet. */
  available: boolean;
  paused: boolean;
  /** How many businesses one weekday run adds. From LEADS_DAILY, default 30, clamped 1–50. */
  count: number;
  updatedAt: string | null;
  updatedBy: string | null;
}

interface SettingsRow {
  value: unknown;
  updated_at: string | null;
  updated_by: string | null;
}

/** Same clamp the cron used before the switch existed. */
export function leadsDailyCount(): number {
  return Math.max(1, Math.min(50, Number(process.env.LEADS_DAILY) || LEADS_DAILY_DEFAULT));
}

/** Clamps a stored count to 1–50; a non-finite value falls back to the env default (30). */
export function clampLeadsCount(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return leadsDailyCount();
  return Math.max(LEADS_DAILY_COUNT_MIN, Math.min(LEADS_DAILY_COUNT_MAX, Math.trunc(n)));
}

function unavailable(): LeadsDailyState {
  return { available: false, paused: false, count: leadsDailyCount(), updatedAt: null, updatedBy: null };
}

function isPausedValue(value: unknown): boolean {
  if (value === true || value === "true") return true;
  if (value && typeof value === "object" && "paused" in value) {
    return Boolean((value as { paused: unknown }).paused);
  }
  return false;
}

/** PostgREST 404 / PGRST205: the migration has not been applied. A missing row is not an error. */
export function isMissingSettingsTable(err: unknown): boolean {
  if (!(err instanceof DbError)) return false;
  if (err.status === 404) return true;
  const body = err.body.toLowerCase();
  return body.includes("pgrst205") || body.includes("42p01") || body.includes("could not find the table");
}

function fromRow(row: SettingsRow | undefined): LeadsDailyState {
  if (!row) {
    return { available: true, paused: false, count: leadsDailyCount(), updatedAt: null, updatedBy: null };
  }
  return {
    available: true,
    paused: isPausedValue(row.value),
    count: leadsDailyCount(),
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

const SELECT = "key=eq.leads_daily_paused&select=value,updated_at,updated_by";

export async function readLeadsDailyPause(): Promise<LeadsDailyState> {
  if (!isDbConfigured()) return unavailable();
  try {
    const rows = await dbSelect<SettingsRow>("app_settings", SELECT);
    return fromRow(rows[0]);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable();
    throw err;
  }
}

/** Writes the flag. Returns available: false when the table is not there yet. */
export async function setLeadsDailyPause(
  paused: boolean,
  updatedBy: string = LEADS_DAILY_ACTOR,
): Promise<LeadsDailyState> {
  if (!isDbConfigured()) return unavailable();
  const now = new Date().toISOString();
  const patch = { value: paused, updated_at: now, updated_by: updatedBy };
  try {
    const rows = await dbUpdate<SettingsRow>("app_settings", SELECT, patch);
    const row = rows[0] ?? await dbInsert<SettingsRow>("app_settings", { key: LEADS_DAILY_KEY, ...patch });
    return fromRow(row);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable();
    throw err;
  }
}

/** How many businesses one weekday run adds, from app_settings.leads_daily_count (else env default). */
export interface LeadsDailyCountState {
  /** False when Supabase is off or the table does not exist yet. */
  available: boolean;
  count: number;
  updatedAt: string | null;
  updatedBy: string | null;
}

const COUNT_SELECT = "key=eq.leads_daily_count&select=value,updated_at,updated_by";

function countUnavailable(count: number): LeadsDailyCountState {
  return { available: false, count, updatedAt: null, updatedBy: null };
}

export async function readLeadsDailyCount(): Promise<LeadsDailyCountState> {
  if (!isDbConfigured()) return countUnavailable(leadsDailyCount());
  try {
    const rows = await dbSelect<SettingsRow>("app_settings", COUNT_SELECT);
    const row = rows[0];
    return {
      available: true,
      count: row && row.value != null ? clampLeadsCount(row.value) : leadsDailyCount(),
      updatedAt: row?.updated_at ?? null,
      updatedBy: row?.updated_by ?? null,
    };
  } catch (err) {
    if (isMissingSettingsTable(err)) return countUnavailable(leadsDailyCount());
    throw err;
  }
}

/** Writes the count. Returns available: false when the table is not there yet. */
export async function setLeadsDailyCount(
  count: number,
  updatedBy: string = LEADS_DAILY_ACTOR,
): Promise<LeadsDailyCountState> {
  const clamped = clampLeadsCount(count);
  if (!isDbConfigured()) return countUnavailable(clamped);
  const now = new Date().toISOString();
  const patch = { value: clamped, updated_at: now, updated_by: updatedBy };
  try {
    const rows = await dbUpdate<SettingsRow>("app_settings", COUNT_SELECT, patch);
    const row =
      rows[0] ?? (await dbInsert<SettingsRow>("app_settings", { key: LEADS_DAILY_COUNT_KEY, ...patch }));
    return {
      available: true,
      count: row && row.value != null ? clampLeadsCount(row.value) : clamped,
      updatedAt: row?.updated_at ?? now,
      updatedBy: row?.updated_by ?? updatedBy,
    };
  } catch (err) {
    if (isMissingSettingsTable(err)) return countUnavailable(clamped);
    throw err;
  }
}
