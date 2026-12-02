import type { LeadListBucket, LeadListFilter } from "@/lib/leads/list-filter";
import type { InfoTextInterest } from "@/lib/leads/text-info";
import type { Locale } from "@/lib/i18n/types";

/** Words for the /leads call-list chips and the note shown when a save moves a card. */
export interface LeadsListCopy {
  filters: Record<LeadListFilter, string>;
  moved: Record<LeadListBucket, string>;
  interested: string;
  /** Visible label for status `no_answer`. The stored value does not change. */
  noAnswer: string;
  summary: (newToday: number, toCall: number, due: number) => string;
  /** After the call: verbal yes, then one info text. */
  textBoxTitle: string;
  textYes: string;
  textInterest: string;
  textInterests: Record<InfoTextInterest, string>;
  textPreviewMeta: (chars: number, segments: number) => string;
  textSend: string;
  textSending: string;
  textSent: (when: string) => string;
  textLang: string;
  textYourName: string;
  textOff: string;
  textLandline: string;
  textFailed: string;
  textOptedOut: string;
  textNoCall: string;
  textTooSoon: string;
}

export const leadsListCopy: Record<Locale, LeadsListCopy> = {
  en: {
    filters: {
      to_call: "To call",
      follow_up: "Follow-ups",
      completed: "Completed",
      all: "All",
    },
    moved: {
      to_call: "Moved to To call",
      follow_up: "Moved to Follow-ups",
      completed: "Moved to Completed",
    },
    interested: "Interested",
    noAnswer: "No answer / busy",
    summary: (newToday, toCall, due) =>
      `${newToday} new today · ${toCall} to call · ${due} follow-up${due === 1 ? "" : "s"} due`,
    textBoxTitle: "Send SMS",
    textYes: "They said yes to a text",
    textInterest: "They want",
    textInterests: {
      website: "Website",
      booking: "Website + Booking",
      ai: "AI receptionist",
      all: "All",
    },
    textPreviewMeta: (chars, segments) => `${chars} chars · ${segments} ${segments === 1 ? "segment" : "segments"}`,
    textSend: "Text them the info",
    textSending: "Sending…",
    textSent: (when) => `Sent ✓ ${when}`,
    textLang: "Text language",
    textYourName: "Your name",
    textOff: "Texting is not switched on yet",
    textLandline: "This number can't get texts. Try email.",
    textFailed: "The text was not sent. Try again.",
    textOptedOut: "This number has opted out of texts.",
    textNoCall: "This lead is marked do not call.",
    textTooSoon: "Already sent in the last 24 hours.",
  },
  fr: {
    filters: {
      to_call: "À appeler",
      follow_up: "Suivis",
      completed: "Terminés",
      all: "Tous",
    },
    moved: {
      to_call: "Déplacé vers À appeler",
      follow_up: "Déplacé vers Suivis",
      completed: "Déplacé vers Terminés",
    },
    interested: "Intéressé",
    noAnswer: "Pas de réponse / occupé",
    textBoxTitle: "Envoyer un texto",
    textYes: "Ils ont dit oui pour un texto",
    textInterest: "Ils veulent",
    textInterests: {
      website: "Site web",
      booking: "Site + Réservation",
      ai: "Réceptionniste IA",
      all: "Tout",
    },
    textPreviewMeta: (chars, segments) => `${chars} car. · ${segments} ${segments === 1 ? "segment" : "segments"}`,
    textSend: "Leur texter l'info",
    textSending: "Envoi…",
    textSent: (when) => `Envoyé ✓ ${when}`,
    textLang: "Langue du texto",
    textYourName: "Votre nom",
    textOff: "Les textos ne sont pas encore activés.",
    textLandline: "Ce numéro ne peut pas recevoir de textos. Essayez le courriel.",
    textFailed: "Le texto n'a pas été envoyé. Réessayez.",
    textOptedOut: "Ce numéro s'est désabonné des textos.",
    textNoCall: "Ce prospect est marqué ne plus appeler.",
    textTooSoon: "Déjà envoyé dans les dernières 24 heures.",
    summary: (newToday, toCall, due) => {
      const nouveau = newToday === 1 ? "nouveau" : "nouveaux";
      const suivi = due === 1 ? "suivi à faire" : "suivis à faire";
      return `${newToday} ${nouveau} aujourd'hui · ${toCall} à appeler · ${due} ${suivi}`;
    },
  },
  es: {
    filters: {
      to_call: "Por llamar",
      follow_up: "Seguimientos",
      completed: "Completados",
      all: "Todos",
    },
    moved: {
      to_call: "Movido a Por llamar",
      follow_up: "Movido a Seguimientos",
      completed: "Movido a Completados",
    },
    interested: "Interesado",
    noAnswer: "No contesta / ocupado",
    textBoxTitle: "Enviar SMS",
    textYes: "Dijeron que sí a un texto",
    textInterest: "Quieren",
    textInterests: {
      website: "Sitio web",
      booking: "Sitio + Reservas",
      ai: "Recepcionista IA",
      all: "Todo",
    },
    textPreviewMeta: (chars, segments) => `${chars} car. · ${segments} ${segments === 1 ? "segmento" : "segmentos"}`,
    textSend: "Enviarles la info por texto",
    textSending: "Enviando…",
    textSent: (when) => `Enviado ✓ ${when}`,
    textLang: "Idioma del texto",
    textYourName: "Su nombre",
    textOff: "Los textos aún no están activados.",
    textLandline: "Este número no puede recibir textos. Pruebe el correo.",
    textFailed: "El texto no se envió. Inténtelo de nuevo.",
    textOptedOut: "Este número se dio de baja de los textos.",
    textNoCall: "Este prospecto está marcado como no llamar.",
    textTooSoon: "Ya se envió en las últimas 24 horas.",
    summary: (newToday, toCall, due) => {
      const nuevo = newToday === 1 ? "nuevo" : "nuevos";
      const seg = due === 1 ? "seguimiento pendiente" : "seguimientos pendientes";
      return `${newToday} ${nuevo} hoy · ${toCall} por llamar · ${due} ${seg}`;
    },
  },
};
