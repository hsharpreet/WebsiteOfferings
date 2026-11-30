import type { Locale } from "@/lib/i18n/types";

/** "Our two text numbers" comparison at the top of /messaging (run 76). Only restates facts already on the page. */
export interface MessagingCompareCopy {
  heading: string;
  who: string;
  what: string;
  where: string;
  jump: string;
  account: { title: string; who: string; what: string; where: string };
  booking: { title: string; who: string; what: string; where: string };
  both: string;
  screenshotAlt: string;
  screenshotCaption: string;
}

export const messagingCompareCopy: Record<Locale, MessagingCompareCopy> = {
  en: {
    heading: "Our two text numbers",
    who: "Who gets them",
    what: "What they are",
    where: "Where you opt in",
    jump: "Read the details",
    account: {
      title: "Bookfront account texts",
      who: "People who sign up for Bookfront or book a call with us.",
      what: "Account and call updates.",
      where: "Our sign-up and call forms.",
    },
    booking: {
      title: "Booking texts",
      who: "Customers who book at a shop through a Bookfront booking page and tick the optional box.",
      what: "Confirmation, change, cancel, reminders and a manage link. Every text starts “Bookfront for <Shop>:”.",
      where: "The shop’s Bookfront booking page.",
    },
    both: "Both numbers are operated by Bookfront (Tru Agentic AI Inc.). Reply STOP to either to opt out of that number; HELP for help.",
    screenshotAlt:
      "A shop’s Bookfront booking page, light theme: name and mobile phone fields with an empty, optional text-message checkbox below the phone number.",
    screenshotCaption: "The optional, unticked box on a shop’s booking page (example: Royal Fades demo).",
  },
  fr: {
    heading: "Nos deux numéros de texto",
    who: "Qui les reçoit",
    what: "Ce que c’est",
    where: "Où vous acceptez",
    jump: "Voir les détails",
    account: {
      title: "Textos de compte Bookfront",
      who: "Les personnes qui s’inscrivent à Bookfront ou réservent un appel avec nous.",
      what: "Mises à jour du compte et de l’appel.",
      where: "Nos formulaires d’inscription et d’appel.",
    },
    booking: {
      title: "Textos de réservation",
      who: "Les clients qui réservent chez un commerce par une page de réservation Bookfront et cochent la case facultative.",
      what: "Confirmation, modification, annulation, rappels et lien de gestion. Chaque texto commence par « Bookfront for <Shop> : ».",
      where: "La page de réservation Bookfront du commerce.",
    },
    both: "Les deux numéros sont exploités par Bookfront (Tru Agentic AI Inc.). Répondez STOP à l’un ou l’autre pour vous désabonner de ce numéro; HELP pour de l’aide.",
    screenshotAlt:
      "La page de réservation Bookfront d’un commerce, thème clair : champs du nom et du cellulaire avec, sous le numéro, une case facultative décochée pour les textos.",
    screenshotCaption: "La case facultative et décochée sur la page de réservation d’un commerce (exemple : démo Royal Fades).",
  },
  es: {
    heading: "Nuestros dos números de texto",
    who: "Quién los recibe",
    what: "Qué son",
    where: "Dónde acepta",
    jump: "Ver los detalles",
    account: {
      title: "Textos de cuenta de Bookfront",
      who: "Personas que se registran en Bookfront o reservan una llamada con nosotros.",
      what: "Novedades de la cuenta y de la llamada.",
      where: "Nuestros formularios de registro y de llamada.",
    },
    booking: {
      title: "Textos de reserva",
      who: "Clientes que reservan en un negocio con una página de reservas de Bookfront y marcan la casilla opcional.",
      what: "Confirmación, cambio, cancelación, recordatorios y enlace para gestionar. Cada texto empieza con “Bookfront for <Shop>:”.",
      where: "La página de reservas de Bookfront del negocio.",
    },
    both: "Ambos números los opera Bookfront (Tru Agentic AI Inc.). Responda STOP a cualquiera para cancelar ese número; HELP para ayuda.",
    screenshotAlt:
      "La página de reservas de Bookfront de un negocio, tema claro: campos de nombre y celular con una casilla opcional sin marcar para mensajes de texto bajo el teléfono.",
    screenshotCaption: "La casilla opcional y sin marcar en la página de reservas de un negocio (ejemplo: demo Royal Fades).",
  },
};
