/**
 * Plain confirmation email to the person who booked on /demo-shop (WEB-079).
 * Pure builders only: service.ts sends them after the response. EN for the 15-minute call;
 * EN/FR/ES for the 30-minute appointment (the booking locale).
 */
import { APPT_30_MIN, DEMO_SHOP, whenText, type AppointmentType, type BookingLocale } from "@/lib/demo-shop/reminders";

export type CustomerEmailKind = "booked" | "rescheduled" | "cancelled";

export interface CustomerEmailInput {
  kind: CustomerEmailKind;
  name: string;
  startsAt: string;
  type: AppointmentType;
  locale: BookingLocale;
  manageUrl: string;
}

export const CUSTOMER_REPLY_TO = "hello@bookfront.ca";

const COPY = {
  en: {
    hi: (n: string) => `Hi ${n},`,
    lead: {
      booked: "You're booked. Here are the details.",
      rescheduled: "Your booking was moved. Here is the new time.",
      cancelled: "Your booking was cancelled. No more reminders will be sent.",
    },
    subject: { booked: "Booked", rescheduled: "Moved to", cancelled: "Cancelled" },
    what: "What",
    when: "When",
    tz: "Alberta time",
    manage: "Confirm, change or cancel:",
    cancelledAgain: "Want a new time? Book again here:",
    bye: "Questions? Just reply to this email.",
    sign: "Harpreet, Bookfront",
    call: "Free 15-minute call",
    appt: "30-minute appointment",
  },
  fr: {
    hi: (n: string) => `Bonjour ${n},`,
    lead: {
      booked: "Votre rendez-vous est réservé. Voici les détails.",
      rescheduled: "Votre rendez-vous a été déplacé. Voici la nouvelle heure.",
      cancelled: "Votre rendez-vous a été annulé. Aucun autre rappel ne sera envoyé.",
    },
    subject: { booked: "Réservé", rescheduled: "Déplacé au", cancelled: "Annulé" },
    what: "Type",
    when: "Quand",
    tz: "heure de l'Alberta",
    manage: "Confirmer, modifier ou annuler :",
    cancelledAgain: "Envie d'une nouvelle heure ? Réservez à nouveau ici :",
    bye: "Des questions ? Répondez simplement à ce courriel.",
    sign: "Harpreet, Bookfront",
    call: "Appel gratuit de 15 minutes",
    appt: "Rendez-vous de 30 minutes",
  },
  es: {
    hi: (n: string) => `Hola ${n},`,
    lead: {
      booked: "Su cita está reservada. Aquí están los detalles.",
      rescheduled: "Su cita se movió. Aquí está la nueva hora.",
      cancelled: "Su cita fue cancelada. No se enviarán más recordatorios.",
    },
    subject: { booked: "Reservada", rescheduled: "Movida a", cancelled: "Cancelada" },
    what: "Tipo",
    when: "Cuándo",
    tz: "hora de Alberta",
    manage: "Confirmar, cambiar o cancelar:",
    cancelledAgain: "¿Quiere otra hora? Reserve de nuevo aquí:",
    bye: "¿Preguntas? Responda a este correo.",
    sign: "Harpreet, Bookfront",
    call: "Llamada gratis de 15 minutos",
    appt: "Cita de 30 minutos",
  },
} as const;

/** Local-time-free iCalendar stamp: 20261125T233000Z. */
function icsStamp(d: Date): string {
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function icsEscape(s: string): string {
  return s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** A one-event calendar file. The UID stays the same across moves, so the calendar updates in place. */
export function buildIcs(input: { uid: string; startsAt: string; type: AppointmentType; locale: BookingLocale; manageUrl: string; sequence?: number }): string {
  const c = COPY[input.locale];
  const start = new Date(input.startsAt);
  const end = new Date(start.getTime() + (input.type === "appt_30" ? APPT_30_MIN : DEMO_SHOP.durationMin) * 60_000);
  const title = `${DEMO_SHOP.name}: ${input.type === "appt_30" ? c.appt : c.call}`;
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Bookfront//Demo shop//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${input.uid}@bookfront.ca`,
    `SEQUENCE:${input.sequence ?? 0}`,
    `DTSTAMP:${icsStamp(new Date())}`,
    `DTSTART:${icsStamp(start)}`,
    `DTEND:${icsStamp(end)}`,
    `SUMMARY:${icsEscape(title)}`,
    `DESCRIPTION:${icsEscape(`${c.manage} ${input.manageUrl}`)}`,
    `URL:${input.manageUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

export function buildCustomerEmail(input: CustomerEmailInput): { subject: string; text: string } {
  const c = COPY[input.locale];
  const when = whenText(new Date(input.startsAt), DEMO_SHOP.timeZone, input.locale);
  const what = input.type === "appt_30" ? c.appt : c.call;
  const subject =
    input.kind === "cancelled"
      ? `${DEMO_SHOP.name}: ${c.subject.cancelled}, ${when}`
      : `${DEMO_SHOP.name}: ${c.subject[input.kind]} ${when}`;
  const lines = [c.hi(input.name.trim().split(/\s+/)[0] || input.name), "", c.lead[input.kind], "", `${DEMO_SHOP.name}`, `${c.what}: ${what}`, `${c.when}: ${when} (${c.tz})`, ""];
  lines.push(input.kind === "cancelled" ? c.cancelledAgain : c.manage, input.manageUrl, "", c.bye, c.sign);
  return { subject, text: lines.join("\n") };
}
