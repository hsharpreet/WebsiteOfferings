import { applySettings, parseSettings, type ShopSettings } from "@/lib/booking/settings";
import { DbError, dbSelect, dbUpsert, isDbConfigured } from "@/lib/db";
import { getSite } from "@/lib/site/get-site";
import type { TenantSite } from "@/lib/site/types";

/**
 * Where per-shop booking settings live (WEB-089 step 6a). SERVER ONLY.
 * `booking_settings` (migration 0017, NOT applied yet) when Supabase is configured, else memory.
 * Until 0017 is applied: reads find nothing, so shops behave as before, and saves are refused.
 */

const TABLE = "booking_settings";

export class SettingsNotReady extends Error {
  constructor() {
    super("booking settings storage is not set up");
  }
}

const globalStore = globalThis as { __bfBookingSettings?: Map<string, ShopSettings> };
const memory = () => (globalStore.__bfBookingSettings ??= new Map());

export function resetMemorySettings(): void {
  globalStore.__bfBookingSettings = new Map();
}

/** PostgREST (PGRST205) or Postgres (42P01) saying the table does not exist. */
function tableMissing(error: unknown): boolean {
  return error instanceof DbError && /"code"\s*:\s*"(PGRST205|42P01)"/.test(error.body);
}

export async function readSettings(slug: string): Promise<ShopSettings | null> {
  if (!isDbConfigured()) return memory().get(slug) ?? null;
  let rows: { settings: unknown }[];
  try {
    rows = await dbSelect<{ settings: unknown }>(TABLE, `slug=eq.${encodeURIComponent(slug)}&select=settings&limit=1`);
  } catch (error) {
    if (tableMissing(error)) return null;
    throw error;
  }
  if (!rows[0]) return null;
  // "0000-00-00": a closed date that has since passed is still valid stored data.
  const parsed = parseSettings(rows[0].settings, "0000-00-00");
  if (!parsed.ok) {
    console.error(`[book] stored settings for ${slug} are invalid: ${Object.keys(parsed.fields).join(", ")}`);
    return null;
  }
  return parsed.settings;
}

export async function writeSettings(slug: string, settings: ShopSettings): Promise<void> {
  if (!isDbConfigured()) {
    // A production server's memory is lost on restart: never report that as saved.
    if (process.env.NODE_ENV === "production") throw new SettingsNotReady();
    memory().set(slug, settings);
    return;
  }
  try {
    await dbUpsert(TABLE, { slug, settings, updated_at: new Date().toISOString() }, "slug");
  } catch (error) {
    if (tableMissing(error)) throw new SettingsNotReady();
    throw error;
  }
}

/**
 * The shop with its saved settings applied. Use it wherever availability is shown or checked.
 * A database error is thrown, so a booking is never checked against the wrong hours.
 */
export async function getBookingSite(slug: string): Promise<TenantSite | null> {
  const site = await getSite(slug);
  if (!site) return null;
  const settings = await readSettings(site.slug);
  return settings ? applySettings(site, settings) : site;
}

/** For names in texts and page display only: a failed read falls back to the site config. */
export async function getBookingSiteOrBase(slug: string): Promise<TenantSite | null> {
  try {
    return await getBookingSite(slug);
  } catch (error) {
    console.error("[book] settings read failed", error);
    return getSite(slug);
  }
}
