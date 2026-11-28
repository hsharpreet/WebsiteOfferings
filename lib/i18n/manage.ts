import type { Locale } from "@/lib/i18n/types";

/** Words on the /m/<token> manage-booking page (WEB-089 step 5). Canadian spelling in EN/FR/ES. */
export interface ManageCopy {
  pageTitle: string;
  heading: string;
  confirmedBadge: string;
  cancelledHeading: string;
  cancelledBody: string;
  pastHeading: string;
  pastBody: string;
  notFoundHeading: string;
  notFoundBody: string;
  withStaff: string;
  min: string;
  moveButton: string;
  cancelButton: string;
  pickNewTime: string;
  day: string;
  today: string;
  morning: string;
  afternoon: string;
  evening: string;
  noTimes: string;
  confirmMove: string;
  moving: string;
  movedBanner: string;
  cancelAsk: string;
  cancelConfirm: string;
  cancelling: string;
  keepBooking: string;
  back: string;
  bookNew: string;
  slotTaken: string;
  closedError: string;
  genericError: string;
  callUs: string;
  poweredBy: string;
  languageLabel: string;
}

export const MANAGE_COPY: Record<Locale, ManageCopy> = {
  en: {
    pageTitle: "Manage your appointment",
    heading: "Your appointment",
    confirmedBadge: "Confirmed",
    cancelledHeading: "Appointment cancelled",
    cancelledBody: "No further reminders will be sent for this appointment.",
    pastHeading: "This appointment has passed",
    pastBody: "This booking can no longer be changed.",
    notFoundHeading: "We couldn’t find that appointment",
    notFoundBody: "Check the link from your text, or contact the shop directly.",
    withStaff: "with",
    min: "min",
    moveButton: "Move appointment",
    cancelButton: "Cancel appointment",
    pickNewTime: "Pick a new time",
    day: "Day",
    today: "Today",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    noTimes: "No other times are open in the next two weeks. Please call the shop.",
    confirmMove: "Move to",
    moving: "Moving…",
    movedBanner: "Your appointment has been moved.",
    cancelAsk: "Cancel this appointment?",
    cancelConfirm: "Yes, cancel it",
    cancelling: "Cancelling…",
    keepBooking: "Keep my appointment",
    back: "Back",
    bookNew: "Book a new time",
    slotTaken: "That time was just taken. Please pick another.",
    closedError: "This appointment can no longer be changed.",
    genericError: "We couldn’t update that. Please try again or call the shop.",
    callUs: "Need help? Call the shop:",
    poweredBy: "Booking by Bookfront",
    languageLabel: "Language",
  },
  fr: {
    pageTitle: "Gérer votre rendez-vous",
    heading: "Votre rendez-vous",
    confirmedBadge: "Confirmé",
    cancelledHeading: "Rendez-vous annulé",
    cancelledBody: "Aucun autre rappel ne sera envoyé pour ce rendez-vous.",
    pastHeading: "Ce rendez-vous est passé",
    pastBody: "Ce rendez-vous ne peut plus être modifié.",
    notFoundHeading: "Rendez-vous introuvable",
    notFoundBody: "Vérifiez le lien dans votre texto ou appelez directement le commerce.",
    withStaff: "avec",
    min: "min",
    moveButton: "Déplacer le rendez-vous",
    cancelButton: "Annuler le rendez-vous",
    pickNewTime: "Choisissez une nouvelle heure",
    day: "Jour",
    today: "Aujourd’hui",
    morning: "Matin",
    afternoon: "Après-midi",
    evening: "Soir",
    noTimes: "Aucune autre heure libre dans les deux prochaines semaines. Veuillez appeler le commerce.",
    confirmMove: "Déplacer au",
    moving: "Déplacement…",
    movedBanner: "Votre rendez-vous a été déplacé.",
    cancelAsk: "Annuler ce rendez-vous?",
    cancelConfirm: "Oui, annuler",
    cancelling: "Annulation…",
    keepBooking: "Garder mon rendez-vous",
    back: "Retour",
    bookNew: "Réserver une autre heure",
    slotTaken: "Cette heure vient d’être prise. Veuillez en choisir une autre.",
    closedError: "Ce rendez-vous ne peut plus être modifié.",
    genericError: "Nous n’avons pas pu effectuer ce changement. Réessayez ou appelez le commerce.",
    callUs: "Besoin d’aide? Appelez le commerce :",
    poweredBy: "Réservation par Bookfront",
    languageLabel: "Langue",
  },
  es: {
    pageTitle: "Gestionar su cita",
    heading: "Su cita",
    confirmedBadge: "Confirmada",
    cancelledHeading: "Cita cancelada",
    cancelledBody: "No se enviarán más recordatorios para esta cita.",
    pastHeading: "Esta cita ya pasó",
    pastBody: "Esta reserva ya no se puede cambiar.",
    notFoundHeading: "No encontramos esa cita",
    notFoundBody: "Revise el enlace de su mensaje o comuníquese directamente con el negocio.",
    withStaff: "con",
    min: "min",
    moveButton: "Cambiar horario",
    cancelButton: "Cancelar cita",
    pickNewTime: "Elija un nuevo horario",
    day: "Día",
    today: "Hoy",
    morning: "Mañana",
    afternoon: "Tarde",
    evening: "Noche",
    noTimes: "No hay otros horarios en las próximas dos semanas. Llame al negocio.",
    confirmMove: "Cambiar al",
    moving: "Cambiando…",
    movedBanner: "Su cita fue reprogramada.",
    cancelAsk: "¿Cancelar esta cita?",
    cancelConfirm: "Sí, cancelar",
    cancelling: "Cancelando…",
    keepBooking: "Mantener mi cita",
    back: "Atrás",
    bookNew: "Reservar otro horario",
    slotTaken: "Ese horario se acaba de ocupar. Elija otro.",
    closedError: "Esta cita ya no se puede cambiar.",
    genericError: "No pudimos guardar el cambio. Intente de nuevo o llame al negocio.",
    callUs: "¿Necesita ayuda? Llame al negocio:",
    poweredBy: "Reservas por Bookfront",
    languageLabel: "Idioma",
  },
};
