import type { LeadListBucket, LeadListFilter } from "@/lib/leads/list-filter";
import type { Locale } from "@/lib/i18n/types";

/** Words for the /leads call-list chips and the note shown when a save moves a card. */
export interface LeadsListCopy {
  filters: Record<LeadListFilter, string>;
  moved: Record<LeadListBucket, string>;
  interested: string;
  /** Visible label for status `no_answer`. The stored value does not change. */
  noAnswer: string;
  summary: (newToday: number, toCall: number, due: number) => string;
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
    summary: (newToday, toCall, due) => {
      const nuevo = newToday === 1 ? "nuevo" : "nuevos";
      const seg = due === 1 ? "seguimiento pendiente" : "seguimientos pendientes";
      return `${newToday} ${nuevo} hoy · ${toCall} por llamar · ${due} ${seg}`;
    },
  },
};
