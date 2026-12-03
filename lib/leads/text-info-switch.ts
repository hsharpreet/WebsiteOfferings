/**
 * Admin-controlled switch for /leads "Text them the info" SMS sending (WEB-119, r100).
 * Stored in the existing app_settings table (migration 0009, RLS on, service-role only).
 * Default is OFF (both when the row is missing and when app_settings is unavailable).
 * Sending only works when BOTH LEADS_TEXT_INFO_ENABLED=1 (server env) AND this switch is On.
 */
import { dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { isMissingSettingsTable } from "@/lib/leads/daily-pause";
import { leadsTextInfoEnabled } from "@/lib/leads/text-info";

export const LEADS_TEXT_INFO_KEY = "leads_text_info_on";

/** Actor stored in app_settings.updated_by when flipped from /admin. */
export const LEADS_TEXT_INFO_ACTOR = "admin portal";

export interface LeadsTextInfoSwitchState {
  /** False when Supabase is off or the app_settings table does not exist yet. */
  available: boolean;
  /** True only when LEADS_TEXT_INFO_ENABLED=1 is set on the server. */
  envEnabled: boolean;
  /** Admin toggle value stored in app_settings (default false). */
  enabled: boolean;
  /** True only when envEnabled && available && enabled. */
  active: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

interface SettingsRow {
  value: unknown;
  updated_at: string | null;
  updated_by: string | null;
}

function unavailable(envEnabled: boolean): LeadsTextInfoSwitchState {
  return {
    available: false,
    envEnabled,
    enabled: false,
    active: false,
    updatedAt: null,
    updatedBy: null,
  };
}

function isEnabledValue(value: unknown): boolean {
  if (value === true || value === "true") return true;
  if (value && typeof value === "object" && "enabled" in value) {
    return Boolean((value as { enabled: unknown }).enabled);
  }
  return false;
}

function fromRow(row: SettingsRow | undefined, envEnabled: boolean): LeadsTextInfoSwitchState {
  if (!row) {
    return {
      available: true,
      envEnabled,
      enabled: false,
      active: false,
      updatedAt: null,
      updatedBy: null,
    };
  }
  const enabled = isEnabledValue(row.value);
  return {
    available: true,
    envEnabled,
    enabled,
    active: envEnabled && enabled,
    updatedAt: row.updated_at,
    updatedBy: row.updated_by,
  };
}

const SELECT = "key=eq.leads_text_info_on&select=value,updated_at,updated_by";

export async function readLeadsTextInfoSwitch(): Promise<LeadsTextInfoSwitchState> {
  const envEnabled = leadsTextInfoEnabled();
  if (!isDbConfigured()) return unavailable(envEnabled);
  try {
    const rows = await dbSelect<SettingsRow>("app_settings", SELECT);
    return fromRow(rows[0], envEnabled);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable(envEnabled);
    throw err;
  }
}

/**
 * Writes the switch in app_settings.
 * Returns available: false when Supabase/app_settings is unavailable.
 */
export async function setLeadsTextInfoSwitch(
  enabled: boolean,
  updatedBy: string = LEADS_TEXT_INFO_ACTOR,
): Promise<LeadsTextInfoSwitchState> {
  const envEnabled = leadsTextInfoEnabled();
  if (!isDbConfigured()) return unavailable(envEnabled);
  const now = new Date().toISOString();
  const patch = { value: enabled, updated_at: now, updated_by: updatedBy };
  try {
    const rows = await dbUpdate<SettingsRow>("app_settings", SELECT, patch);
    const row =
      rows[0] ?? (await dbInsert<SettingsRow>("app_settings", { key: LEADS_TEXT_INFO_KEY, ...patch }));
    return fromRow(row, envEnabled);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable(envEnabled);
    throw err;
  }
}
