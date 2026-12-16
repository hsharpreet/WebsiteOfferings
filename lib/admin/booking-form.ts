import type { FieldErrors, ShopSettings } from "@/lib/booking/settings";
import type { OpeningWindow } from "@/lib/site/types";

/** Form state and conversions for the /admin/booking/[shop] screen (WEB-089 step 6b). Pure. */

export interface FormStaff {
  id: string;
  name: string;
  active: boolean;
  /** null = follows shop hours. */
  hours: OpeningWindow[] | null;
}

export interface FormService {
  id: string;
  nameEn: string;
  nameFr: string;
  duration: string;
  buffer: string;
  price: string;
  staffIds: string[];
}

export interface SettingsForm {
  staff: FormStaff[];
  hours: OpeningWindow[];
  closedDates: string[];
  services: FormService[];
  slotStepMin: number;
  accent: string;
  phone: string;
}

export const centsToDollars = (cents: number | null): string =>
  cents === null ? "" : cents % 100 === 0 ? String(cents / 100) : (cents / 100).toFixed(2);

/**
 * "45", "45.50", "45,50" or "$1,200" to cents; empty = no price (null).
 * Anything else is -1, which the server rejects (NaN would be sent as null and clear the price).
 */
export function dollarsToCents(raw: string): number | null {
  let v = raw.replace(/[$\s]/g, "");
  if (!v) return null;
  v = /^\d+,\d{1,2}$/.test(v) ? v.replace(",", ".") : v.replace(/,(?=\d{3}(\D|$))/g, "");
  return /^\d+(\.\d{1,2})?$/.test(v) ? Math.round(Number(v) * 100) : -1;
}

/** Whole number, or -1 (rejected by the server) when the box is empty or not a number. */
export const toWhole = (raw: string): number => (/^\d+$/.test(raw.trim()) ? Number(raw) : -1);

/** Minutes after midnight to "HH:MM" for a time input. Midnight at closing (1440) shows as 00:00. */
export function toTime(min: number): string {
  if (min < 0) return "";
  const m = min % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

/** "HH:MM" back to minutes; -1 when empty. A closing time of 00:00 means midnight (1440). */
export function fromTime(value: string, isClose = false): number {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) return -1;
  const min = Number(match[1]) * 60 + Number(match[2]);
  return isClose && min === 0 ? 1440 : min;
}

export function toForm(s: ShopSettings): SettingsForm {
  return {
    staff: s.staff.map((m) => ({ id: m.id, name: m.name, active: m.active, hours: m.hours ?? null })),
    hours: s.hours,
    closedDates: s.closedDates,
    services: s.services.map((v) => ({
      id: v.id,
      nameEn: v.name.en,
      nameFr: v.name.fr,
      duration: String(v.durationMin),
      buffer: String(v.bufferMin),
      price: centsToDollars(v.priceCents),
      staffIds: v.staffIds,
    })),
    slotStepMin: s.slotStepMin,
    accent: s.accent ?? "",
    phone: s.phone,
  };
}

/** The PUT body. Array order is kept so the server's field paths match the rows on screen. */
export function toPayload(f: SettingsForm) {
  return {
    staff: f.staff.map((m) => ({ id: m.id, name: m.name, active: m.active, ...(m.hours ? { hours: m.hours } : {}) })),
    hours: f.hours,
    closedDates: f.closedDates,
    services: f.services.map((v) => ({
      id: v.id,
      name: { en: v.nameEn, fr: v.nameFr },
      durationMin: toWhole(v.duration),
      bufferMin: toWhole(v.buffer),
      priceCents: dollarsToCents(v.price),
      staffIds: v.staffIds,
    })),
    slotStepMin: f.slotStepMin,
    accent: f.accent.trim() || null,
    phone: f.phone,
  };
}

export type SaveOutcome =
  | { kind: "saved" }
  | { kind: "fields"; errors: FieldErrors }
  | { kind: "storage" }
  | { kind: "signedOut" }
  | { kind: "failed" };

export function saveOutcome(status: number, body: unknown): SaveOutcome {
  const b = (body ?? {}) as { error?: string; fields?: FieldErrors };
  if (status >= 200 && status < 300) return { kind: "saved" };
  if (status === 400 && b.fields) return { kind: "fields", errors: b.fields };
  if (status === 503 && b.error === "storage_not_set_up") return { kind: "storage" };
  if (status === 401) return { kind: "signedOut" };
  return { kind: "failed" };
}

/**
 * The message for one spot on screen: the errors at `path` or below it.
 * `exact` limits it to the path itself, for a row whose children show their own.
 */
export function errorAt(errors: FieldErrors, path: string, exact = false): string {
  return Object.entries(errors)
    .filter(([key]) => key === path || (!exact && key.startsWith(`${path}.`)))
    .map(([, message]) => message)
    .join(" ");
}
