import { ALLOWED_STEPS, DEFAULT_STEP_MIN, slotStepFor } from "@/lib/booking/availability";
import type { OpeningWindow, TenantSite, Weekday } from "@/lib/site/types";

/**
 * Per-shop booking settings (WEB-089 step 6a). Pure, no I/O.
 * Same units as TenantSite: minutes after local midnight, prices in CAD cents.
 * The repo has no schema library, so validation is written out here.
 */

export interface SettingsStaff {
  id: string;
  name: string;
  active: boolean;
  /** Personal weekly hours; absent = shop hours. An empty list = never bookable. */
  hours?: OpeningWindow[];
}

export interface SettingsService {
  id: string;
  /** `fr` may be empty: the English name is shown instead. */
  name: { en: string; fr: string };
  durationMin: number;
  bufferMin: number;
  priceCents: number | null;
  staffIds: string[];
}

export interface ShopSettings {
  version: 1;
  staff: SettingsStaff[];
  hours: OpeningWindow[];
  closedDates: string[];
  services: SettingsService[];
  slotStepMin: number;
  /** #rrggbb, or null to keep the shop's own look. */
  accent: string | null;
  /** +1XXXXXXXXXX, or "" to keep the phone on the shop's site. */
  phone: string;
}

/** Field path (e.g. "services.0.priceCents") to message. */
export type FieldErrors = Record<string, string>;
export type ParseResult = { ok: true; settings: ShopSettings } | { ok: false; fields: FieldErrors };

const ID = /^[A-Za-z0-9_-]{1,60}$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const isObject = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const isInt = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");

function list(v: unknown, path: string, max: number, errors: FieldErrors): unknown[] {
  if (!Array.isArray(v)) errors[path] = "Must be a list.";
  else if (v.length > max) errors[path] = `No more than ${max} entries.`;
  else return v;
  return [];
}

function parseHours(raw: unknown, path: string, errors: FieldErrors): OpeningWindow[] {
  const out: OpeningWindow[] = [];
  list(raw, path, 30, errors).forEach((w, i) => {
    const at = `${path}.${i}`;
    if (!isObject(w)) {
      errors[at] = "Must have a weekday, open and close.";
      return;
    }
    if (!isInt(w.weekday, 0, 6)) errors[`${at}.weekday`] = "Weekday must be 0 (Sunday) to 6 (Saturday).";
    else if (!isInt(w.open, 0, 1439)) errors[`${at}.open`] = "Opening time must be between 0:00 and 23:59.";
    else if (!isInt(w.close, 1, 1440)) errors[`${at}.close`] = "Closing time must be between 0:01 and 24:00.";
    else if (w.close <= w.open) errors[`${at}.close`] = "Closing time must be after opening time.";
    else {
      const next = { weekday: w.weekday as Weekday, open: w.open, close: w.close };
      if (out.some((o) => o.weekday === next.weekday && o.open < next.close && next.open < o.close)) {
        errors[at] = "These hours overlap other hours on the same day.";
      }
      out.push(next);
    }
  });
  return out;
}

function parseId(raw: unknown, path: string, seen: Set<string>, errors: FieldErrors): string {
  const id = text(raw);
  if (!ID.test(id) || id === "any") errors[path] = "Id must be letters, numbers, - or _ (and not \"any\").";
  else if (seen.has(id)) errors[path] = "Id is used twice.";
  seen.add(id);
  return id;
}

function parseName(raw: unknown, path: string, errors: FieldErrors, required = true): string {
  const name = text(raw);
  if (required && !name) errors[path] = "Enter a name.";
  else if (name.length > 80) errors[path] = "Name must be 80 characters or fewer.";
  return name;
}

function isRealDate(date: string): boolean {
  if (!DATE.test(date)) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === date;
}

/** "(403) 555-0123", "403-555-0123" or "+14035550123" to E.164; null when it is not a number we can dial. */
export function toE164(raw: string): string | null {
  if (!/^[+\d\s().-]+$/.test(raw)) return null;
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+1${digits}`;
  return digits.length === 11 && digits.startsWith("1") ? `+${digits}` : null;
}

/** `today` is the shop's local date; closed dates before it are rejected. Unknown keys are dropped. */
export function parseSettings(input: unknown, today: string): ParseResult {
  if (!isObject(input)) return { ok: false, fields: { "": "Settings must be an object." } };
  const errors: FieldErrors = {};

  const staffIds = new Set<string>();
  const staff = list(input.staff, "staff", 50, errors).map((raw, i): SettingsStaff => {
    const m = isObject(raw) ? raw : {};
    const at = `staff.${i}`;
    if (typeof m.active !== "boolean") errors[`${at}.active`] = "Active must be on or off.";
    return {
      id: parseId(m.id, `${at}.id`, staffIds, errors),
      name: parseName(m.name, `${at}.name`, errors),
      active: m.active === true,
      ...(m.hours === undefined || m.hours === null ? {} : { hours: parseHours(m.hours, `${at}.hours`, errors) }),
    };
  });

  const serviceIds = new Set<string>();
  const services = list(input.services, "services", 100, errors).map((raw, i): SettingsService => {
    const s = isObject(raw) ? raw : {};
    const at = `services.${i}`;
    const name = isObject(s.name) ? s.name : {};
    // Limits match the database: length 5 to 480, clean-up 0 to 120. Length need not fit the grid.
    if (!isInt(s.durationMin, 5, 480)) errors[`${at}.durationMin`] = "Length must be 5 to 480 whole minutes.";
    if (!isInt(s.bufferMin, 0, 120)) errors[`${at}.bufferMin`] = "Clean-up time must be 0 to 120 whole minutes.";
    if (s.priceCents !== null && !isInt(s.priceCents, 0, 10_000_000)) {
      errors[`${at}.priceCents`] = "Price must be $0 to $100,000, or empty.";
    }
    const who = list(s.staffIds, `${at}.staffIds`, 50, errors).map(text);
    if (who.length === 0) errors[`${at}.staffIds`] ??= "Choose at least one person.";
    else if (who.some((id) => !staffIds.has(id))) errors[`${at}.staffIds`] = "Includes someone who is not on the staff list.";
    return {
      id: parseId(s.id, `${at}.id`, serviceIds, errors),
      name: {
        en: parseName(name.en, `${at}.name.en`, errors),
        fr: parseName(name.fr, `${at}.name.fr`, errors, false),
      },
      durationMin: s.durationMin as number,
      bufferMin: s.bufferMin as number,
      priceCents: s.priceCents as number | null,
      staffIds: [...new Set(who)],
    };
  });
  if (Array.isArray(input.services) && input.services.length === 0) errors.services = "Add at least one service.";

  const hours = parseHours(input.hours, "hours", errors);

  const closedDates = list(input.closedDates, "closedDates", 400, errors).map((raw, i) => {
    const date = text(raw);
    if (!isRealDate(date)) errors[`closedDates.${i}`] = "Use a real date, YYYY-MM-DD.";
    else if (date < today) errors[`closedDates.${i}`] = "That date is in the past.";
    return date;
  });

  if (!(ALLOWED_STEPS as readonly unknown[]).includes(input.slotStepMin)) {
    errors.slotStepMin = `Time slots must be every ${ALLOWED_STEPS.join(", ")} minutes.`;
  }

  const accent = input.accent === null || input.accent === "" ? null : text(input.accent);
  if (accent !== null && !HEX.test(accent)) errors.accent = "Use a colour like #b3202a.";

  const rawPhone = text(input.phone);
  const phone = rawPhone ? toE164(rawPhone) : "";
  if (typeof input.phone !== "string" || phone === null) errors.phone = "Enter a 10-digit phone number, or leave it empty.";

  if (Object.keys(errors).length > 0) return { ok: false, fields: errors };
  return {
    ok: true,
    settings: {
      version: 1,
      staff,
      hours,
      closedDates: [...new Set(closedDates)].sort(),
      services,
      slotStepMin: input.slotStepMin as number,
      accent: accent?.toLowerCase() ?? null,
      phone: phone ?? "",
    },
  };
}

/** What the shop's site config says today: the starting point for the admin screen. */
export function settingsFromSite(site: TenantSite, today: string): ShopSettings {
  return {
    version: 1,
    staff: site.staff.map((m) => ({ id: m.id, name: m.name, active: true, ...(m.hours ? { hours: m.hours } : {}) })),
    hours: site.hours,
    closedDates: site.closedDates.filter((d) => d >= today),
    services: site.services.map((s) => ({
      id: s.id,
      name: { en: s.name, fr: s.nameFr ?? "" },
      durationMin: s.durationMin,
      bufferMin: s.bufferMin,
      priceCents: s.priceCents,
      staffIds: site.staff.filter((m) => m.serviceIds.includes(s.id)).map((m) => m.id),
    })),
    slotStepMin: slotStepFor(site) || DEFAULT_STEP_MIN,
    accent: site.bookingAccent ?? null,
    phone: (toE164(site.phoneE164 ?? site.content.contact.phone ?? "") ?? ""),
  };
}

/** The shop as the booking pages and save checks see it. Staff roles, photos and blurbs stay from the site config. */
export function applySettings(site: TenantSite, settings: ShopSettings): TenantSite {
  const staff = settings.staff
    .filter((m) => m.active)
    .map((m) => {
      const base = site.staff.find((b) => b.id === m.id);
      return {
        ...base,
        id: m.id,
        name: m.name,
        role: base?.role ?? "",
        hours: m.hours,
        serviceIds: settings.services.filter((s) => s.staffIds.includes(m.id)).map((s) => s.id),
      };
    });
  const services = settings.services.map((s) => ({
    id: s.id,
    name: s.name.en,
    ...(s.name.fr ? { nameFr: s.name.fr } : {}),
    durationMin: s.durationMin,
    bufferMin: s.bufferMin,
    priceCents: s.priceCents,
    blurb: site.services.find((b) => b.id === s.id)?.blurb,
  }));
  const p = settings.phone;
  const shownPhone = p ? `(${p.slice(2, 5)}) ${p.slice(5, 8)}-${p.slice(8)}` : "";
  return {
    ...site,
    staff,
    services,
    hours: settings.hours,
    closedDates: settings.closedDates,
    slotStepMin: settings.slotStepMin,
    ...(settings.accent ? { bookingAccent: settings.accent } : {}),
    ...(p ? { phoneE164: p, content: { ...site.content, contact: { ...site.content.contact, phone: shownPhone } } } : {}),
  };
}
