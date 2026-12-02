/**
 * The sales text a caller sends after a verbal yes (WEB-110).
 * Prices come from lib/pricing.ts. The body stays in GSM-7, at most 4 segments (612 septets).
 * French and Spanish drop letters that are not in GSM-7 (ê, ç, á, í, ó, ú).
 */
import { AI_TILE, CANCEL, EXTRAS, PRICING, launchPrice, money } from "@/lib/pricing";

/** 4 concatenated GSM-7 segments (153 septets each after the first). */
export const INFO_TEXT_MAX_SEGMENTS = 4;

export type InfoTextLocale = "en" | "fr" | "es";

export const TEXTS_OFF_MESSAGE = "Texting is not switched on yet";
export const NOT_SMS_MESSAGE = "This number can't get texts. Try email.";

/** VoIP.ms has no landline code. `sms_failed` means the number was not delivered an SMS. */
const NOT_SMS = new Set(["sms_failed", "landline", "not_sms_capable", "sms_not_supported", "invalid_destination"]);

export interface InfoTextPrices {
  /** Already formatted with money() from lib/pricing.ts. CHRISTMAS year-up-front prices. */
  websiteMonthly: string;
  websiteSetup: string;
  bookingMonthly: string;
  bookingSetup: string;
  aiMonthly: string;
  aiSetup: string;
  /** Same as websiteMonthly / websiteSetup. Kept so older checks still read the Custom Website price. */
  monthly: string;
  setup: string;
  offPercent: number;
  cancelDays: number;
  /** From EXTRAS.promoEnds, e.g. "31 December 2026". */
  promoEnds: string;
  /** Harry's line, from PRICING.contactPhoneDisplay. */
  phone: string;
  /** Host and path, no scheme, e.g. "bookfront.ca/demos". */
  link: string;
}

/** CHRISTMAS year-up-front prices for the three public plans. Never a handwritten dollar amount. */
export function infoTextPrices(link: string): InfoTextPrices {
  const websiteMonthly = money(PRICING.basicMonthlyLaunch);
  const websiteSetup = money(PRICING.basicSetupLaunch);
  return {
    websiteMonthly,
    websiteSetup,
    bookingMonthly: money(PRICING.monthlyLaunch),
    bookingSetup: money(PRICING.setupLaunch),
    aiMonthly: money(launchPrice(AI_TILE.monthly)),
    aiSetup: money(launchPrice(AI_TILE.setup)),
    monthly: websiteMonthly,
    setup: websiteSetup,
    offPercent: PRICING.launchOffPercent,
    cancelDays: CANCEL.days,
    promoEnds: EXTRAS.promoEnds,
    phone: PRICING.contactPhoneDisplay,
    link,
  };
}

export function leadInfoMessage(locale: InfoTextLocale, prices: InfoTextPrices): string {
  const p = prices;
  if (locale === "fr") {
    return [
      "Harry de Bookfront, Calgary.",
      `1) Site sur mesure: ${p.websiteMonthly}/mois + mise en place ${p.websiteSetup}.`,
      `2) Site avec reservation en ligne, textos de confirmation et rappels: ${p.bookingMonthly}/mois + mise en place ${p.bookingSetup}.`,
      `3) Receptionniste IA qui repond et reserve 24/7: ${p.aiMonthly}/mois + mise en place ${p.aiSetup}.`,
      `Noel: ${p.offPercent}% de rabais si l'annee est payee d'avance, jusqu'au ${p.promoEnds}.`,
      "En ligne en quelques jours.",
      "Annulation en tout temps, temps non utilise rembourse.",
      `Mise en place gardee apres ${p.cancelDays} jours.`,
      `Demos: ${p.link} Tel ${p.phone}.`,
      "Repondez STOP pour vous desabonner.",
    ].join(" ");
  }
  if (locale === "es") {
    return [
      "Harry de Bookfront, Calgary.",
      `1) Sitio a medida: ${p.websiteMonthly}/mes + puesta en marcha ${p.websiteSetup}.`,
      `2) Sitio con reserva en linea, textos de confirmacion y recordatorios: ${p.bookingMonthly}/mes + puesta en marcha ${p.bookingSetup}.`,
      `3) Recepcionista IA que contesta y reserva 24/7: ${p.aiMonthly}/mes + puesta en marcha ${p.aiSetup}.`,
      `Navidad: ${p.offPercent}% de descuento si el ano se paga por adelantado, hasta ${p.promoEnds}.`,
      "En linea en unos dias.",
      "Cancele cuando quiera, tiempo no usado reembolsado.",
      `Puesta en marcha se conserva despues de ${p.cancelDays} dias.`,
      `Demos: ${p.link} Tel ${p.phone}.`,
      "Responda STOP para cancelar.",
    ].join(" ");
  }
  return [
    "Harry from Bookfront, Calgary.",
    `1) Custom website: ${p.websiteMonthly}/mo + ${p.websiteSetup} setup.`,
    `2) Website with online booking, text confirmations and reminders: ${p.bookingMonthly}/mo + ${p.bookingSetup} setup.`,
    `3) AI receptionist that answers calls and books 24/7: ${p.aiMonthly}/mo + ${p.aiSetup} setup.`,
    `Christmas deal: ${p.offPercent}% off when the year is paid up front, until ${p.promoEnds}.`,
    "Live in days.",
    "Cancel anytime, unused time refunded.",
    `Setup kept after ${p.cancelDays} days.`,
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
