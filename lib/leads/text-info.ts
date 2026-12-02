/**
 * The sales text a caller sends after a verbal yes (WEB-110).
 * Prices come from lib/pricing.ts. The body stays in GSM-7, at most 4 segments (612 septets).
 * French and Spanish drop letters that are not in GSM-7 (ê, ç, á, í, ó, ú).
 */
import { AI_TILE, CANCEL, EXTRAS, PRICING, PROMO_CODES, launchPrice, money } from "@/lib/pricing";

/** 4 concatenated GSM-7 segments (153 septets each after the first). */
export const INFO_TEXT_MAX_SEGMENTS = 4;

export type InfoTextLocale = "en" | "fr" | "es";

export const TEXTS_OFF_MESSAGE = "Texting is not switched on yet";
export const NOT_SMS_MESSAGE = "This number can't get texts. Try email.";

/** VoIP.ms has no landline code. `sms_failed` means the number was not delivered an SMS. */
const NOT_SMS = new Set(["sms_failed", "landline", "not_sms_capable", "sms_not_supported", "invalid_destination"]);

export interface InfoTextPrices {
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

/** CHRISTMAS50 monthly prices (50% off, cancel anytime) + CHRISTMAS60 prepaid-year percent. Never a handwritten dollar amount. */
export function infoTextPrices(link: string): InfoTextPrices {
  const websiteMonthly = money(PRICING.basicMonthlyMonthlyPromo);
  const websiteSetup = money(PRICING.basicSetupMonthlyPromo);
  return {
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

export function leadInfoMessage(locale: InfoTextLocale, prices: InfoTextPrices): string {
  const p = prices;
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

export function infoTextNoteLine(atIso: string, locale: InfoTextLocale, note: string): string {
  return `${atIso} Info text sent (${locale}). ${note}.`;
}
