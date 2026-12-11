/**
 * Stores the editable lead email wording in app_settings (key lead_email_template, JSON).
 * Missing, invalid or unreadable -> the defaults. Read on every send, so edits apply at once.
 */
import { dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { isMissingSettingsTable } from "@/lib/leads/daily-pause";
import {
  DEFAULT_LEAD_EMAIL_TEMPLATE,
  parseStoredLeadEmailTemplate,
  type LeadEmailTemplateFields,
} from "@/lib/leads/lead-email-template";

export const LEAD_EMAIL_TEMPLATE_KEY = "lead_email_template";

export interface LeadEmailTemplateState {
  available: boolean;
  fields: LeadEmailTemplateFields;
  updatedAt: string | null;
  updatedBy: string | null;
  isDefault: boolean;
}

interface Row {
  value: unknown;
  updated_at: string | null;
  updated_by: string | null;
}

const SELECT = `key=eq.${LEAD_EMAIL_TEMPLATE_KEY}&select=value,updated_at,updated_by`;

const fallback = (available: boolean): LeadEmailTemplateState => ({
  available,
  fields: DEFAULT_LEAD_EMAIL_TEMPLATE,
  updatedAt: null,
  updatedBy: null,
  isDefault: true,
});

function fromRow(row: Row | undefined): LeadEmailTemplateState {
  const stored = row ? parseStoredLeadEmailTemplate(row.value) : null;
  if (!stored) return fallback(true);
  return { available: true, fields: stored, updatedAt: row?.updated_at ?? null, updatedBy: row?.updated_by ?? null, isDefault: false };
}

export async function readLeadEmailTemplate(): Promise<LeadEmailTemplateState> {
  if (!isDbConfigured()) return fallback(false);
  try {
    return fromRow((await dbSelect<Row>("app_settings", SELECT))[0]);
  } catch (err) {
    if (isMissingSettingsTable(err)) return fallback(false);
    throw err;
  }
}

/** For the send route: never throws, falls back to the defaults. */
export async function leadEmailTemplateForSend(): Promise<LeadEmailTemplateFields> {
  try {
    return (await readLeadEmailTemplate()).fields;
  } catch (err) {
    console.error("[leads] template read failed, using defaults", err);
    return DEFAULT_LEAD_EMAIL_TEMPLATE;
  }
}

/** Saves fields (already validated), or resets to default when `fields` is null (stored as JSON null). */
export async function setLeadEmailTemplate(
  fields: LeadEmailTemplateFields | null,
  updatedBy: string,
): Promise<LeadEmailTemplateState> {
  if (!isDbConfigured()) return fallback(false);
  const patch = { value: fields, updated_at: new Date().toISOString(), updated_by: updatedBy };
  try {
    const rows = await dbUpdate<Row>("app_settings", SELECT, patch);
    const row = rows[0] ?? (await dbInsert<Row>("app_settings", { key: LEAD_EMAIL_TEMPLATE_KEY, ...patch }));
    return fromRow(row);
  } catch (err) {
    if (isMissingSettingsTable(err)) return fallback(false);
    throw err;
  }
}
