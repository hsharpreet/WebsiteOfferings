/**
 * The sales text a caller sends after a verbal yes (WEB-110).
 * Prices come from lib/pricing.ts. Single-plan texts aim for 1 GSM-7 segment in EN (hard cap 2
 * segments in EN/FR/ES); "all" stays at most 4 segments (612 septets).
 * French and Spanish use plain GSM-7 without accented letters.
 */
import { AI_TILE, CANCEL, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";

/** 4 concatenated GSM-7 segments (153 septets each after the first) for the full "all" text. */
export const INFO_TEXT_MAX_SEGMENTS = 4;
/** 2 concatenated GSM-7 segments (306 septets) hard cap for single-plan tailored texts. */
export const INFO_TEXT_SINGLE_MAX_SEGMENTS = 2;
/** Maximum recipients allowed in a single "Send SMS" click on /leads. */
export const MAX_INFO_TEXT_NUMBERS = 3;

export type InfoTextRecipientStatus = "sent" | "sms_failed" | "bad_number" | "opted_out";

export interface InfoTextRecipientResult {
  /** Normalized E.164 when valid, otherwise the trimmed raw entry. */
  to: string;
  /** Human-readable North American format "(403) 555-0199" when valid, otherwise raw. */
  display: string;
  status: InfoTextRecipientStatus;
  sid?: string;
  error?: string;
}

export interface ParsedLeadPhone {
  raw: string;
  e164: string;
  display: string;
}

export interface ParsedLeadPhones {
  valid: ParsedLeadPhone[];
  invalid: string[];
  /** True when more than MAX_INFO_TEXT_NUMBERS non-empty comma-separated entries were entered. */
  tooMany: boolean;
  /** Total non-empty comma-separated entries before deduplication. */
  totalEntries: number;
}

/**
 * Client- and server-safe North American phone normalizer (10 digits, optional leading +1/1).
 * Matches lib/sms.ts normalisePhone rules: area code & exchange start 2-9, no 900/976/911/411/555 area codes.
 */
export function normaliseLeadPhone(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Reject alphabetic characters so junk like "abc4035550100" does not silently pass.
  if (/[a-zA-Z]/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  const ten = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(ten)) return null;
  if (/^(900|976|911|411|555)/.test(ten)) return null;
  return `+1${ten}`;
}

/** "+14035550199" -> "(403) 555-0199". Falls back to the input unchanged if not E.164 +1. */
export function formatLeadPhone(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
}

/** Parses a comma-separated list of up to `max` North American phone numbers. */
export function parseLeadPhones(input: string, max: number = MAX_INFO_TEXT_NUMBERS): ParsedLeadPhones {
  const tokens = input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const valid: ParsedLeadPhone[] = [];
  const invalid: string[] = [];
  const seen = new Set<string>();

  for (const raw of tokens) {
    const e164 = normaliseLeadPhone(raw);
    if (!e164) {
      invalid.push(raw);
      continue;
    }
    if (seen.has(e164)) continue;
    seen.add(e164);
    valid.push({ raw, e164, display: formatLeadPhone(e164) });
  }

  return {
    valid,
    invalid,
    tooMany: tokens.length > max || valid.length > max,
    totalEntries: tokens.length,
  };
}

export const INFO_TEXT_INTERESTS = ["website", "booking", "ai", "all"] as const;
export type InfoTextInterest = (typeof INFO_TEXT_INTERESTS)[number];
export const DEFAULT_INFO_TEXT_INTEREST: InfoTextInterest = "all";

export type InfoTextLocale = "en" | "fr" | "es";

export const TEXTS_OFF_MESSAGE = "Texting is not switched on yet";
export const NOT_SMS_MESSAGE = "This number can't get texts. Try email.";

/** VoIP.ms has no landline code. `sms_failed` means the number was not delivered an SMS. */
const NOT_SMS = new Set(["sms_failed", "landline", "not_sms_capable", "sms_not_supported", "invalid_destination"]);

/** GSM 03.38 7-bit tables for client-safe SMS segment counting (matches lib/booking/texts.ts). */
const GSM7_BASIC = new Set(
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà",
);
const GSM7_EXT = new Set("|^€{}[~]\\");

export interface InfoTextSegmentCount {
  encoding: "gsm7" | "ucs2";
  units: number;
  segments: number;
}

/** Exact SMS segment calculator (GSM-7 160/153 vs UCS-2 70/67), safe to run in client components. */
export function infoTextSegments(body: string): InfoTextSegmentCount {
  let septets = 0;
  let isGsm7 = true;
  for (const ch of body) {
    if (GSM7_BASIC.has(ch)) {
      septets += 1;
    } else if (GSM7_EXT.has(ch)) {
      septets += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }
  if (isGsm7) {
    const segments = septets === 0 ? 0 : septets <= 160 ? 1 : Math.ceil(septets / 153);
    return { encoding: "gsm7", units: septets, segments };
  }
  const units = body.length;
  const segments = units === 0 ? 0 : units <= 70 ? 1 : Math.ceil(units / 67);
  return { encoding: "ucs2", units, segments };
}

/** Shortest demo link without scheme ("bookfront.ca/demos", 18 chars — shorter than /b/<code>). */
export function infoTextDemoLink(appUrl: string = process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca"): string {
  const host = appUrl.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "") || "bookfront.ca";
  return `${host}/demos`;
}

export function infoTextMaxSegments(interest: InfoTextInterest): number {
  return interest === "all" ? INFO_TEXT_MAX_SEGMENTS : INFO_TEXT_SINGLE_MAX_SEGMENTS;
}

export function isInfoInterest(value: unknown): value is InfoTextInterest {
  return value === "website" || value === "booking" || value === "ai" || value === "all";
}

export interface InfoTextPrices {
  /** Regular (non-promo) prices formatted with money() from lib/pricing.ts. */
  websiteMonthlyRegular: string;
  websiteSetupRegular: string;
  bookingMonthlyRegular: string;
  bookingSetupRegular: string;
  aiMonthlyRegular: string;
  aiSetupRegular: string;
  /** Already formatted with money() from lib/pricing.ts. CHRISTMAS50 monthly prices (50% off, cancel anytime). */
  websiteMonthly: string;
  websiteSetup: string;
  bookingMonthly: string;
  bookingSetup: string;
  aiMonthly: string;
  aiSetup: string;
  /** Same as websiteMonthly / websiteSetup. Kept so older checks still read the Custom Website price. */
  monthly: string;
  setup: string;
  /** 50% monthly discount (CHRISTMAS50). */
  offPercent: number;
  /** 60% prepaid-year discount (CHRISTMAS60). */
  prepaidOffPercent: number;
  monthlyCode: string;
  prepaidCode: string;
  cancelDays: number;
  /** From EXTRAS.promoEnds, e.g. "31 December 2026". */
  promoEnds: string;
  /** Harry's line, from PRICING.contactPhoneDisplay. */
  phone: string;
  /** Host and path, no scheme, e.g. "bookfront.ca/demos". */
  link: string;
}

/** Regular + CHRISTMAS50 monthly prices (50% off, cancel anytime) + CHRISTMAS60 prepaid-year percent. Never a handwritten dollar amount. */
export function infoTextPrices(link: string): InfoTextPrices {
  const websiteMonthly = money(PRICING.basicMonthlyMonthlyPromo);
  const websiteSetup = money(PRICING.basicSetupMonthlyPromo);
  return {
    websiteMonthlyRegular: money(PRICING.basicMonthlyRegular),
    websiteSetupRegular: money(PRICING.basicSetupRegular),
    bookingMonthlyRegular: money(PRICING.monthlyRegular),
    bookingSetupRegular: money(PRICING.setupRegular),
    aiMonthlyRegular: money(AI_TILE.monthly),
    aiSetupRegular: money(AI_TILE.setup),
    websiteMonthly,
    websiteSetup,
    bookingMonthly: money(PRICING.monthlyMonthlyPromo),
    bookingSetup: money(PRICING.setupMonthlyPromo),
    aiMonthly: money(launchPrice(AI_TILE.monthly, 50)),
    aiSetup: money(launchPrice(AI_TILE.setup, 50)),
    monthly: websiteMonthly,
    setup: websiteSetup,
    offPercent: PRICING.monthlyOffPercent,
    prepaidOffPercent: PRICING.prepaidOffPercent,
    monthlyCode: PROMO_CODES.monthly,
    prepaidCode: PROMO_CODES.prepaid,
    cancelDays: CANCEL.days,
    promoEnds: EXTRAS.promoEnds,
    phone: PRICING.contactPhoneDisplay,
    link,
  };
}

const MONTHS_FR: Record<string, string> = {
  january: "janvier",
  february: "fevrier",
  march: "mars",
  april: "avril",
  may: "mai",
  june: "juin",
  july: "juillet",
  august: "aout",
  september: "septembre",
  october: "octobre",
  november: "novembre",
  december: "decembre",
};

const MONTHS_ES: Record<string, string> = {
  january: "enero",
  february: "febrero",
  march: "marzo",
  april: "abril",
  may: "mayo",
  june: "junio",
  july: "julio",
  august: "agosto",
  september: "septiembre",
  october: "octubre",
  november: "noviembre",
  december: "diciembre",
};

/**
 * Localizes an English promo end date (e.g. "31 December 2026") to plain GSM-7 FR or ES
 * without accented letters: FR "31 decembre 2026", ES "31 de diciembre de 2026".
 * EN stays unchanged.
 */
export function formatPromoEnds(locale: InfoTextLocale, promoEnds: string): string {
  if (locale === "en") return promoEnds;
  const trimmed = promoEnds.trim();
  const dayFirst = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(trimmed);
  const monthFirst = !dayFirst ? /^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/.exec(trimmed) : null;
  const day = dayFirst ? dayFirst[1] : monthFirst?.[2];
  const rawMonth = dayFirst ? dayFirst[2] : monthFirst?.[1];
  const year = dayFirst ? dayFirst[3] : monthFirst?.[3];
  if (!day || !rawMonth || !year) return promoEnds;
  const key = rawMonth.toLowerCase();
  if (locale === "fr") {
    const month = MONTHS_FR[key];
    return month ? `${day} ${month} ${year}` : promoEnds;
  }
  const month = MONTHS_ES[key];
  return month ? `${day} de ${month} de ${year}` : promoEnds;
}

interface SinglePlanCopy {
  name: string;
  setupRegular: string;
  monthlyRegular: string;
  setupPromo: string;
  monthlyPromo: string;
}

function singlePlanCopy(
  locale: InfoTextLocale,
  prices: InfoTextPrices,
  interest: Exclude<InfoTextInterest, "all">,
): SinglePlanCopy {
  if (interest === "website") {
    return {
      name: locale === "fr" ? "Site sur mesure" : locale === "es" ? "Sitio a medida" : "Custom Website",
      setupRegular: prices.websiteSetupRegular,
      monthlyRegular: prices.websiteMonthlyRegular,
      setupPromo: prices.websiteSetup,
      monthlyPromo: prices.websiteMonthly,
    };
  }
  if (interest === "booking") {
    return {
      name: locale === "fr" ? "Site + reservation" : locale === "es" ? "Sitio + reservas" : "Website+Booking",
      setupRegular: prices.bookingSetupRegular,
      monthlyRegular: prices.bookingMonthlyRegular,
      setupPromo: prices.bookingSetup,
      monthlyPromo: prices.bookingMonthly,
    };
  }
  return {
    name: locale === "fr" ? "Receptionniste IA" : locale === "es" ? "Recepcionista IA" : "AI Receptionist",
    setupRegular: prices.aiSetupRegular,
    monthlyRegular: prices.aiMonthlyRegular,
    setupPromo: prices.aiSetup,
    monthlyPromo: prices.aiMonthly,
  };
}

export function leadInfoMessage(
  locale: InfoTextLocale,
  prices: InfoTextPrices,
  interest: InfoTextInterest = DEFAULT_INFO_TEXT_INTEREST,
): string {
  const p = prices;
  if (interest !== "all") {
    const plan = singlePlanCopy(locale, p, interest);
    if (locale === "fr") {
      return [
        `Bookfront Calgary: ${plan.name} ${plan.setupRegular} mise en place + ${plan.monthlyRegular}/mois.`,
        `${p.monthlyCode}: ${plan.setupPromo}+${plan.monthlyPromo}/mois (annulez en tout temps).`,
        `${p.prepaidCode}: ${p.prepaidOffPercent}% rabais paye a l'annee.`,
        `Demos: ${p.link} Tel ${p.phone}.`,
        "Repondez STOP.",
      ].join(" ");
    }
    if (locale === "es") {
      return [
        `Bookfront Calgary: ${plan.name} ${plan.setupRegular} configuracion + ${plan.monthlyRegular}/mes.`,
        `${p.monthlyCode}: ${plan.setupPromo}+${plan.monthlyPromo}/mes (cancele cuando quiera).`,
        `${p.prepaidCode}: ${p.prepaidOffPercent}% menos pagado anual.`,
        `Demos: ${p.link} Tel ${p.phone}.`,
        "Responda STOP.",
      ].join(" ");
    }
    return [
      `Bookfront: ${plan.name} ${plan.setupRegular} setup+${plan.monthlyRegular}/mo.`,
      `${p.monthlyCode} ${plan.setupPromo}+${plan.monthlyPromo}/mo, cancel anytime.`,
      `${p.prepaidCode} ${p.prepaidOffPercent}% off yr.`,
      `${p.link} ${p.phone}`,
      "Reply STOP",
    ].join(" ");
  }

  const promoEnds = formatPromoEnds(locale, p.promoEnds);
  if (locale === "fr") {
    return [
      "Harry de Bookfront, Calgary.",
      `1) Site sur mesure: ${p.websiteMonthly}/mois + ${p.websiteSetup} mise en place.`,
      `2) Site avec reservation en ligne, textos et rappels: ${p.bookingMonthly}/mois + ${p.bookingSetup} mise en place.`,
      `3) Receptionniste IA qui repond et reserve: ${p.aiMonthly}/mois + ${p.aiSetup} mise en place.`,
      `Noel (jusqu'au ${promoEnds}): ${p.offPercent}% mensuel avec ${p.monthlyCode} (annulez en tout temps), ou ${p.prepaidOffPercent}% avec ${p.prepaidCode} paye a l'annee.`,
      "En ligne en quelques jours.",
      `Remboursement complet ${p.cancelDays} jours; mise en place gardee apres ${p.cancelDays} jours.`,
      `Demos: ${p.link} Tel ${p.phone}.`,
      "Repondez STOP pour vous desabonner.",
    ].join(" ");
  }
  if (locale === "es") {
    return [
      "Harry de Bookfront, Calgary.",
      `1) Sitio a medida: ${p.websiteMonthly}/mes + ${p.websiteSetup} configuracion.`,
      `2) Sitio con reserva en linea, textos y recordatorios: ${p.bookingMonthly}/mes + ${p.bookingSetup} configuracion.`,
      `3) Recepcionista IA que contesta y reserva: ${p.aiMonthly}/mes + ${p.aiSetup} configuracion.`,
      `Navidad (hasta el ${promoEnds}): ${p.offPercent}% mensual con ${p.monthlyCode} (cancele cuando quiera), o ${p.prepaidOffPercent}% con ${p.prepaidCode} pagado anual.`,
      "En linea en unos dias.",
      `Reembolso total ${p.cancelDays} dias; configuracion guardada tras ${p.cancelDays} dias.`,
      `Demos: ${p.link} Tel ${p.phone}.`,
      "Responda STOP para cancelar.",
    ].join(" ");
  }
  return [
    "Harry from Bookfront, Calgary.",
    `1) Custom website: ${p.websiteMonthly}/mo + ${p.websiteSetup} setup.`,
    `2) Website with online booking, text confirmations and reminders: ${p.bookingMonthly}/mo + ${p.bookingSetup} setup.`,
    `3) AI receptionist that answers calls and books: ${p.aiMonthly}/mo + ${p.aiSetup} setup.`,
    `Christmas deal (until ${promoEnds}): ${p.offPercent}% off monthly with ${p.monthlyCode} (cancel anytime), or ${p.prepaidOffPercent}% off with ${p.prepaidCode} paid yearly.`,
    "Live in days.",
    `${p.cancelDays}-day full refund; setup kept after ${p.cancelDays} days.`,
    `Demos: ${p.link} Call ${p.phone}.`,
    "Reply STOP to opt out.",
  ].join(" ");
}

/** This path only. Other texts keep their own flags. */
export function leadsTextInfoEnabled(env?: { LEADS_TEXT_INFO_ENABLED?: string }): boolean {
  const flag = env ? env.LEADS_TEXT_INFO_ENABLED : process.env.LEADS_TEXT_INFO_ENABLED;
  return flag === "1";
}

export function voipmsCannotText(error: string | undefined): boolean {
  if (!error) return false;
  const code = error.trim().toLowerCase();
  return NOT_SMS.has(code) || code.includes("landline");
}

export function cleanCaller(raw: unknown): string {
  if (typeof raw !== "string") return "the caller";
  const name = raw.replace(/[\r\n\t]+/g, " ").trim().slice(0, 60);
  return name || "the caller";
}

/** Exact note stored on the lead. */
export function consentNote(caller: string): string {
  return `verbal yes on call by ${cleanCaller(caller)}`;
}

export function isInfoLocale(value: unknown): value is InfoTextLocale {
  return value === "en" || value === "fr" || value === "es";
}

export function appendInfoTextNote(notes: string, line: string): string {
  const extra = line.trim();
  const base = notes.trim();
  if (!extra) return base.slice(0, 4000);
  const joiner = base ? "\n" : "";
  const room = 4000 - extra.length - joiner.length;
  const kept = room >= base.length ? base : room > 0 ? base.slice(base.length - room) : "";
  return `${kept}${kept ? joiner : ""}${extra}`.slice(0, 4000);
}

export function infoTextNoteLine(
  atIso: string,
  locale: InfoTextLocale,
  caller: string,
  interest: InfoTextInterest = DEFAULT_INFO_TEXT_INTEREST,
  recipients: string[] = [],
): string {
  const cleaned = cleanCaller(caller);
  const numbers = recipients.length > 0 ? ` to ${recipients.map(formatLeadPhone).join(", ")}` : "";
  return `${atIso} Info text sent: ${interest}${numbers} (verbal yes, ${cleaned}) [${locale}].`;
}
