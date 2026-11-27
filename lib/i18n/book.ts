import type { Locale } from "@/lib/i18n/types";

/** Words on the embeddable /book/<shop> page. Canadian spelling in all three languages. */
export interface BookCopy {
  title: string;
  service: string;
  staff: string;
  anyone: string;
  anyoneDetail: string;
  time: string;
  today: string;
  min: string;
  loading: string;
  noTimes: string;
  morning: string;
  afternoon: string;
  evening: string;
  details: string;
  name: string;
  phone: string;
  email: string;
  nameError: string;
  phoneError: string;
  emailError: string;
  book: string;
  soonTitle: string;
  soonBody: string;
  callUs: string;
  poweredBy: string;
  back: string;
  day: string;
}

export const BOOK_COPY: Record<Locale, BookCopy> = {
  en: {
    title: "Book online",
    service: "Choose a service",
    staff: "Choose who",
    anyone: "Anyone",
    anyoneDetail: "First open time",
    time: "Pick a time",
    today: "Today",
    min: "min",
    loading: "Loading times…",
    noTimes: "No times left in the next two weeks. Please call the shop.",
    morning: "Morning",
    afternoon: "Afternoon",
    evening: "Evening",
    details: "Your details",
    name: "Name",
    phone: "Mobile number",
    email: "Email (optional)",
    nameError: "Enter your name.",
    phoneError: "Enter a 10-digit mobile number.",
    emailError: "Check the email address.",
    book: "Book",
    soonTitle: "Online booking opens soon",
    soonBody: "Nothing was booked yet. Please call to book this time.",
    callUs: "Prefer to call?",
    poweredBy: "Booking by Bookfront",
    back: "Back",
    day: "Day",
  },
  fr: {
    title: "Réserver en ligne",
    service: "Choisissez un service",
    staff: "Choisissez avec qui",
    anyone: "Peu importe",
    anyoneDetail: "Première heure libre",
    time: "Choisissez une heure",
    today: "Aujourd’hui",
    min: "min",
    loading: "Chargement des heures…",
    noTimes: "Aucune heure libre dans les deux prochaines semaines. Veuillez appeler le salon.",
    morning: "Matin",
    afternoon: "Après-midi",
    evening: "Soir",
    details: "Vos coordonnées",
    name: "Nom",
    phone: "Numéro de cellulaire",
    email: "Courriel (facultatif)",
    nameError: "Entrez votre nom.",
    phoneError: "Entrez un numéro de cellulaire à 10 chiffres.",
    emailError: "Vérifiez l’adresse courriel.",
    book: "Réserver",
    soonTitle: "La réservation en ligne ouvre bientôt",
    soonBody: "Rien n’a encore été réservé. Veuillez appeler pour réserver cette heure.",
    callUs: "Vous préférez appeler?",
    poweredBy: "Réservation par Bookfront",
    back: "Retour",
    day: "Jour",
  },
  es: {
    title: "Reserve en línea",
    service: "Elija un servicio",
    staff: "Elija con quién",
    anyone: "Cualquiera",
    anyoneDetail: "Primera hora libre",
    time: "Elija una hora",
    today: "Hoy",
    min: "min",
    loading: "Cargando horarios…",
    noTimes: "No quedan horarios en las próximas dos semanas. Llame al negocio.",
    morning: "Mañana",
    afternoon: "Tarde",
    evening: "Noche",
    details: "Sus datos",
    name: "Nombre",
    phone: "Número de celular",
    email: "Correo (opcional)",
    nameError: "Escriba su nombre.",
    phoneError: "Escriba un celular de 10 dígitos.",
    emailError: "Revise el correo.",
    book: "Reservar",
    soonTitle: "La reserva en línea abre pronto",
    soonBody: "Todavía no se reservó nada. Llame para reservar este horario.",
    callUs: "¿Prefiere llamar?",
    poweredBy: "Reservas por Bookfront",
    back: "Atrás",
    day: "Día",
  },
};
