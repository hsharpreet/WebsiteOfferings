import type { Locale } from "@/lib/i18n/types";

/**
 * Booking-text opt-in (run 55). The optional, unticked box on /book/<shop>.
 * Twilio reviewers compare this exact wording with the toll-free verification form
 * (docs/19b-twilio-booking-number.md): change one, change the other, and bump the version.
 */

/** The second toll-free number that sends booking texts (+1 888-998-8266). Sending stays off until BOOKING_TEXTS_ENABLED=1. */
export const BOOKING_SMS_NUMBER: string = "(888) 998-8266";

/** Bump when the box wording changes, so each stored consent says which wording the person saw. */
export const BOOKING_SMS_CONSENT_VERSION = "2026-11-27-v1";

/** The exact words next to the box. With no number yet, it says "from Bookfront" and nothing more. */
export function bookingSmsConsentText(locale: Locale, shop: string, number: string = BOOKING_SMS_NUMBER): string {
  const n = number.trim();
  if (locale === "fr") {
    return `Envoyez-moi par texto les confirmations et rappels de mes rendez-vous chez ${shop}, de la part de Bookfront${n ? ` au ${n}` : ""}. Fréquence variable (habituellement 1 à 4 par réservation). Des frais de messages et de données peuvent s’appliquer. Répondez STOP pour vous désabonner, HELP pour de l’aide. Facultatif : pas nécessaire pour réserver.`;
  }
  if (locale === "es") {
    return `Envíenme por texto las confirmaciones y recordatorios de mi cita en ${shop}, de parte de Bookfront${n ? ` desde el ${n}` : ""}. La frecuencia varía (normalmente de 1 a 4 por reserva). Pueden aplicar tarifas de mensajes y datos. Responda STOP para cancelar, HELP para ayuda. Opcional, no es necesario para reservar.`;
  }
  return `Text me booking confirmations and reminders for ${shop} from Bookfront${n ? ` at ${n}` : ""}. Msg frequency varies (usually 1–4 per booking). Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to book.`;
}

export const BOOKING_SMS_TERMS_URL = "https://bookfront.ca/terms";
export const BOOKING_SMS_PRIVACY_URL = "https://bookfront.ca/privacy";

/** Line under the box (run 74, Twilio checklist): consent is optional, plus Terms and Privacy links. Rendered as real links. */
export function bookingSmsLegalLine(locale: Locale): { before: string; terms: string; between: string; privacy: string; after: string } {
  if (locale === "fr") {
    return { before: "Le consentement n’est pas requis pour réserver. Consultez nos ", terms: "Conditions", between: " et notre ", privacy: "Politique de confidentialité", after: "." };
  }
  if (locale === "es") {
    return { before: "El consentimiento no es necesario para reservar. Consulte nuestros ", terms: "Términos", between: " y nuestra ", privacy: "Política de privacidad", after: "." };
  }
  return { before: "Consent is not required to book. See our ", terms: "Terms", between: " and ", privacy: "Privacy Policy", after: "." };
}

/** Sample booking texts, word for word, shown on /messaging and pasted into the Twilio form (docs/19b). */
export const BOOKING_SMS_SAMPLE_SHOP = "Northline Barbers";
export const BOOKING_SMS_SAMPLES = [
  `Bookfront for ${BOOKING_SMS_SAMPLE_SHOP}: You're booked for Mon, Nov 30 at 5:00 PM (Fade, 45 min). Change or cancel: bookfront.ca/m/x7k2p Msg & data rates may apply. Reply STOP to opt out, HELP for help.`,
  `Bookfront for ${BOOKING_SMS_SAMPLE_SHOP}: Reminder: your Fade is tomorrow, Mon, Nov 30 at 5:00 PM. Change or cancel: bookfront.ca/m/x7k2p`,
  `Bookfront for ${BOOKING_SMS_SAMPLE_SHOP}: Your appointment on Mon, Nov 30 at 5:00 PM is cancelled. You can book a new time here: bookfront.ca/m/x7k2p`,
] as const;
export const BOOKING_SMS_HELP_REPLY = "Bookfront for booking texts: For help, email hello@bookfront.ca or visit bookfront.ca. Reply STOP to opt out.";
export const BOOKING_SMS_STOP_REPLY = "Bookfront: You're unsubscribed from booking texts and won't get more. Reply START to opt back in.";
export const BOOKING_SMS_START_REPLY = "Bookfront: You're opted back in to booking texts. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.";

export interface SmsConsentRecord {
  given: boolean;
  /** Wording version the person saw; only set when given. */
  version?: string;
  /** ISO 8601 UTC time of the tick; only set when given. */
  at?: string;
  locale?: Locale;
}

export interface BookingPayload {
  slug: string;
  serviceId: string;
  staffId: string;
  date: string;
  startMinutes: number;
  name: string;
  phone: string;
  email: string;
  smsConsent: SmsConsentRecord;
}

/** Consent record for the payload (step 4 stores it). Unticked box = `{ given: false }`, nothing else. */
export function buildSmsConsent(ticked: boolean, locale: Locale, now: Date = new Date()): SmsConsentRecord {
  if (!ticked) return { given: false };
  return { given: true, version: BOOKING_SMS_CONSENT_VERSION, at: now.toISOString(), locale };
}
