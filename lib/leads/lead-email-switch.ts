/**
 * HQ switch for the /leads info email (WEB-146), stored in app_settings (migration 0009).
 * Default is ON: a missing row means on. Only a stored false turns it off.
 */
import { dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { isMissingSettingsTable } from "@/lib/leads/daily-pause";

export const LEAD_EMAILS_KEY = "lead_emails_on";

export interface LeadEmailsSwitchState {
  /** False when Supabase is off or the app_settings table does not exist yet. */
  available: boolean;
  enabled: boolean;
  updatedAt: string | null;
  updatedBy: string | null;
}

interface SettingsRow {
  value: unknown;
  updated_at: string | null;
  updated_by: string | null;
}

const SELECT = `key=eq.${LEAD_EMAILS_KEY}&select=value,updated_at,updated_by`;

const unavailable = (): LeadEmailsSwitchState => ({ available: false, enabled: true, updatedAt: null, updatedBy: null });

function fromRow(row: SettingsRow | undefined): LeadEmailsSwitchState {
  return {
    available: true,
    enabled: !(row && (row.value === false || row.value === "false")),
    updatedAt: row?.updated_at ?? null,
    updatedBy: row?.updated_by ?? null,
  };
}

export async function readLeadEmailsSwitch(): Promise<LeadEmailsSwitchState> {
  if (!isDbConfigured()) return unavailable();
  try {
    const rows = await dbSelect<SettingsRow>("app_settings", SELECT);
    return fromRow(rows[0]);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable();
    throw err;
  }
}

export async function setLeadEmailsSwitch(enabled: boolean, updatedBy: string): Promise<LeadEmailsSwitchState> {
  if (!isDbConfigured()) return unavailable();
  const patch = { value: enabled, updated_at: new Date().toISOString(), updated_by: updatedBy };
  try {
    const rows = await dbUpdate<SettingsRow>("app_settings", SELECT, patch);
    const row = rows[0] ?? (await dbInsert<SettingsRow>("app_settings", { key: LEAD_EMAILS_KEY, ...patch }));
    return fromRow(row);
  } catch (err) {
    if (isMissingSettingsTable(err)) return unavailable();
    throw err;
  }
}
