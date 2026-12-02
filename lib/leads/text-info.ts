/**
 * The sales text a caller sends after a verbal yes (WEB-110).
 * Prices come from lib/pricing.ts. The body stays in GSM-7 so three segments stay near 450 characters.
 * French and Spanish drop letters VoIP.ms would bill as Unicode (ê, ç, á, í, ó, ú).
 */
import { CANCEL, PRICING, money } from "@/lib/pricing";

export type InfoTextLocale = "en" | "fr" | "es";

export const TEXTS_OFF_MESSAGE = "Texting is not switched on yet";
export const NOT_SMS_MESSAGE = "This number can't get texts. Try email.";

/** VoIP.ms has no landline code. `sms_failed` means the number was not delivered an SMS. */
const NOT_SMS = new Set(["sms_failed", "landline", "not_sms_capable", "sms_not_supported", "invalid_destination"]);

export interface InfoTextPrices {
  /** Already formatted with money() from lib/pricing.ts. */
  monthly: string;
  setup: string;
  offPercent: number;
  cancelDays: number;
  /** Host and path, no scheme, e.g. "bookfront.ca/demos". */
  link: string;
}

/** CHRISTMAS year-up-front price for the Custom Website. Never a handwritten dollar amount. */
export function infoTextPrices(link: string): InfoTextPrices {
  return {
    monthly: money(PRICING.basicMonthlyLaunch),
    setup: money(PRICING.basicSetupLaunch),
    offPercent: PRICING.launchOffPercent,
    cancelDays: CANCEL.days,
    link,
  };
}

export function leadInfoMessage(locale: InfoTextLocale, prices: InfoTextPrices): string {
  const p = prices;
  if (locale === "fr") {
    return [
      "Harry de Bookfront, Calgary, Canada.",
      "Site avec reservation en ligne: vos clients reservent 24/7.",
      "Receptionniste IA en option: elle repond quand vous travaillez.",
      `Noel: ${p.offPercent}% de rabais. Site des ${p.monthly}/mois si l'annee est payee d'avance, plus mise en place ${p.setup}.`,
      "En ligne en quelques jours.",
      `Annulez en tout temps: temps prepaye inutilise rembourse. Mise en place gardee apres ${p.cancelDays} jours.`,
      `${p.link} Repondez STOP pour vous desabonner.`,
    ].join(" ");
  }
  if (locale === "es") {
    return [
      "Harry de Bookfront, Calgary, Canada.",
      "Sitio con reserva en linea: sus clientes reservan 24/7.",
      "Recepcionista IA opcional que contesta cuando usted trabaja.",
      `Navidad: ${p.offPercent}% de descuento. Sitio desde ${p.monthly}/mes si el ano se paga por adelantado, mas puesta en marcha ${p.setup}.`,
      "En linea en unos dias.",
      `Cancele cuando quiera: tiempo pagado no usado se reembolsa. Puesta en marcha se conserva despues de ${p.cancelDays} dias.`,
      `${p.link} Responda STOP para cancelar.`,
    ].join(" ");
  }
  return [
    "Harry at Bookfront in Calgary, Canada.",
    "A website with online booking so customers book 24/7.",
    "An AI receptionist answers calls when you are busy (optional).",
    `Christmas: ${p.offPercent}% off. Website from ${p.monthly}/mo when the year is paid up front, plus one-time setup ${p.setup}.`,
    "Live in days.",
    `Cancel anytime: unused prepaid time is refunded. Setup is kept after ${p.cancelDays} days.`,
    `${p.link} Reply STOP to opt out.`,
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
