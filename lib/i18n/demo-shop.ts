import type { Locale } from "@/lib/i18n/types";

/** Copy for the 30-minute sample on /demo-shop, and for its manage page. The 15-minute call stays in English. */
export interface DemoApptCopy {
  kicker: string;
  title: string;
  lead: string;
  service: string;
  meta: string;
  from403: string;
  stepTime: string;
  stepDetails: string;
  name: string;
  phone: string;
  phonePh: string;
  email: string;
  consent: string;
  tickNote: string;
  book: string;
  booking: string;
  pick: string;
  legalBefore: string;
  terms: string;
  privacy: string;
  messaging: string;
  legalAfter: string;
  errors: { slot_taken: string; too_many: string; invalid: string; unavailable: string };
  picker: { loading: string; failed: string; empty: string; more: string; day: string; times: string; zone: string };
  manage: {
    noteBefore: string;
    confirmed: (name: string) => string;
    booked: (name: string) => string;
    coming: (name: string) => string;
    cancelledTitle: string;
    passedTitle: string;
    serviceLine: string;
    confirm: string;
    confirming: string;
    change: string;
    cancel: string;
    cancelling: string;
    cancelAsk: string;
    keep: string;
    back: string;
    pickNew: string;
    moving: string;
    moveTo: (label: string) => string;
    pickTime: string;
    newText: string;
    newQuiet: string;
    movedText: string;
    movedQuiet: string;
    cancelledNote: string;
    bookAnother: string;
    textsTitle: string;
    sentConfirm: string;
    reminder: (label: string, when: string, sent: boolean) => string;
    asks: string;
    noneScheduled: string;
    previewTitle: string;
    previewNote: (left: number) => string;
    sending: string;
    previewSent: string;
    previewFailed: string;
    closed: string;
    slotTaken: string;
    limit: string;
    tooMany: string;
    generic: string;
  };
}

const en: DemoApptCopy = {
  kicker: "Demo 3 · Sample service",
  title: "Try a real booking: 30-minute appointment",
  lead: "This is a sample appointment at Bookfront Demo Shop. You get the same confirmation, reminder, change and cancel texts a shop's clients would get.",
  service: "30-minute appointment",
  meta: "Sample service · 30 minutes · Bookfront Demo Shop",
  from403: "Texts for this appointment come from our 403 number.",
  stepTime: "Pick a time",
  stepDetails: "Your details",
  name: "Name",
  phone: "Mobile number (Canada or US)",
  phonePh: "(403) 555-0123",
  email: "Email",
  consent:
    "Text me a confirmation, any change and reminders about this 30-minute appointment from Bookfront (Tru Agentic AI Inc.) on behalf of this demo shop. Up to 6 texts for this booking. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional: you can book without it.",
  tickNote: "Tick the box to see the texts. That is the point of this demo.",
  book: "Book",
  booking: "Booking…",
  pick: "Pick a time to book",
  legalBefore: "This books a real 30-minute appointment. By booking you agree to our",
  terms: "Terms",
  privacy: "Privacy Policy",
  messaging: "Messaging terms",
  legalAfter: ".",
  errors: {
    slot_taken: "That time was just taken. Please pick another.",
    too_many: "This number already has bookings. Use the link in your text to change one, or email hello@bookfront.ca.",
    invalid: "Please check your name, mobile number and email.",
    unavailable: "Booking is not available right now. Please try again in a minute, or email hello@bookfront.ca.",
  },
  picker: {
    loading: "Loading open times…",
    failed: "We could not load the open times. Please refresh the page, or email hello@bookfront.ca.",
    empty: "No open times in the next three weeks. Please email hello@bookfront.ca.",
    more: "More dates",
    day: "Day",
    times: "Times",
    zone: "All times are Alberta time (Mountain).",
  },
  manage: {
    noteBefore: "A demo booking site run by Bookfront at bookfront.ca/demo-shop. Questions? Email",
    confirmed: (name) => `You're confirmed, ${name}`,
    booked: (name) => `You're booked, ${name}`,
    coming: (name) => `Hi ${name}, are you still coming?`,
    cancelledTitle: "Your appointment is cancelled",
    passedTitle: "This appointment has passed",
    serviceLine: "30-minute appointment",
    confirm: "Confirm",
    confirming: "Confirming…",
    change: "Change",
    cancel: "Cancel",
    cancelling: "Cancelling…",
    cancelAsk: "Cancel this appointment? Reminders stop.",
    keep: "Keep this appointment",
    back: "← Back",
    pickNew: "Pick a new time",
    moving: "Moving…",
    moveTo: (label) => `Move to ${label}`,
    pickTime: "Pick a time",
    newText: "A confirmation text is on its way.",
    newQuiet: "You did not ask for texts, so none will be sent.",
    movedText: "Moved. We texted you the new time, and your reminders now follow it.",
    movedQuiet: "Moved.",
    cancelledNote: "No more reminders will be sent. Thanks for letting us know.",
    bookAnother: "Book another time",
    textsTitle: "The texts for this appointment",
    sentConfirm: "Confirmation, sent when you booked",
    reminder: (label, when, sent) => `Reminder ${label}: ${sent ? "sent" : when}`,
    asks: " (asks you to confirm)",
    noneScheduled: "Your appointment is under a day away, so no reminder is scheduled.",
    previewTitle: "Don't want to wait? See a reminder now.",
    previewNote: (left) => `We send the real reminder to your phone, marked as a preview. ${left} of 3 left.`,
    sending: "Sending…",
    previewSent: "Sent. Check your phone.",
    previewFailed: "We could not send that text. If you replied STOP earlier, texts are off for your number.",
    closed: "This appointment can no longer be changed.",
    slotTaken: "That time was just taken. Please pick another.",
    limit: "You have used the three previews for this booking.",
    tooMany: "Too many tries. Please wait a few minutes.",
    generic: "Something went wrong. Please try again, or email hello@bookfront.ca.",
  },
};

const fr: DemoApptCopy = {
  kicker: "Démo 3 · Service exemple",
  title: "Essayez une vraie réservation : rendez-vous de 30 minutes",
  lead: "Ceci est un rendez-vous exemple chez Bookfront Demo Shop. Vous recevez les textos de confirmation, de rappel, de changement et d'annulation qu'un client recevrait.",
  service: "Rendez-vous de 30 minutes",
  meta: "Service exemple · 30 minutes · Bookfront Demo Shop",
  from403: "Les textos pour ce rendez-vous viennent de notre numéro 403.",
  stepTime: "Choisissez une heure",
  stepDetails: "Vos coordonnées",
  name: "Nom",
  phone: "Cellulaire (Canada ou États-Unis)",
  phonePh: "(403) 555-0123",
  email: "Courriel",
  consent:
    "Envoyez-moi une confirmation, tout changement et des rappels au sujet de ce rendez-vous de 30 minutes, de Bookfront (Tru Agentic AI Inc.) au nom de cette boutique démo. Jusqu'à 6 textos pour cette réservation. Des frais de messagerie peuvent s'appliquer. Répondez STOP pour vous désabonner, HELP pour de l'aide. Facultatif : vous pouvez réserver sans cela.",
  tickNote: "Cochez la case pour voir les textos. C'est le but de cette démo.",
  book: "Réserver",
  booking: "Réservation…",
  pick: "Choisissez une heure",
  legalBefore: "Ceci réserve un vrai rendez-vous de 30 minutes. En réservant, vous acceptez nos",
  terms: "Conditions",
  privacy: "Politique de confidentialité",
  messaging: "Conditions de messagerie",
  legalAfter: ".",
  errors: {
    slot_taken: "Cette heure vient d'être prise. Choisissez-en une autre.",
    too_many: "Ce numéro a déjà des réservations. Utilisez le lien dans votre texto pour en modifier une, ou écrivez à hello@bookfront.ca.",
    invalid: "Vérifiez votre nom, votre cellulaire et votre courriel.",
    unavailable: "La réservation n'est pas disponible pour le moment. Réessayez dans une minute, ou écrivez à hello@bookfront.ca.",
  },
  picker: {
    loading: "Chargement des heures libres…",
    failed: "Impossible de charger les heures libres. Actualisez la page, ou écrivez à hello@bookfront.ca.",
    empty: "Aucune heure libre dans les trois prochaines semaines. Écrivez à hello@bookfront.ca.",
    more: "Plus de dates",
    day: "Jour",
    times: "Heures",
    zone: "Toutes les heures sont à l'heure de l'Alberta (Rocheuses).",
  },
  manage: {
    noteBefore: "Une boutique démo de Bookfront, à bookfront.ca/demo-shop. Des questions? Écrivez à",
    confirmed: (name) => `C'est confirmé, ${name}`,
    booked: (name) => `C'est réservé, ${name}`,
    coming: (name) => `Bonjour ${name}, venez-vous toujours?`,
    cancelledTitle: "Votre rendez-vous est annulé",
    passedTitle: "Ce rendez-vous est passé",
    serviceLine: "Rendez-vous de 30 minutes",
    confirm: "Confirmer",
    confirming: "Confirmation…",
    change: "Modifier",
    cancel: "Annuler",
    cancelling: "Annulation…",
    cancelAsk: "Annuler ce rendez-vous? Les rappels cessent.",
    keep: "Garder ce rendez-vous",
    back: "← Retour",
    pickNew: "Choisir une autre heure",
    moving: "Déplacement…",
    moveTo: (label) => `Déplacer au ${label}`,
    pickTime: "Choisissez une heure",
    newText: "Un texto de confirmation est en route.",
    newQuiet: "Vous n'avez pas demandé de textos, donc aucun ne sera envoyé.",
    movedText: "Déplacé. Nous vous avons texté la nouvelle heure, et vos rappels la suivent.",
    movedQuiet: "Déplacé.",
    cancelledNote: "Plus aucun rappel ne sera envoyé. Merci de nous avoir prévenus.",
    bookAnother: "Réserver une autre heure",
    textsTitle: "Les textos pour ce rendez-vous",
    sentConfirm: "Confirmation, envoyée quand vous avez réservé",
    reminder: (label, when, sent) => `Rappel ${label} : ${sent ? "envoyé" : when}`,
    asks: " (vous demande de confirmer)",
    noneScheduled: "Votre rendez-vous est dans moins d'un jour, donc aucun rappel n'est prévu.",
    previewTitle: "Vous ne voulez pas attendre? Voyez un rappel maintenant.",
    previewNote: (left) => `Nous envoyons le vrai rappel sur votre téléphone, marqué comme aperçu. ${left} sur 3 restants.`,
    sending: "Envoi…",
    previewSent: "Envoyé. Regardez votre téléphone.",
    previewFailed: "Nous n'avons pas pu envoyer ce texto. Si vous avez répondu STOP, les textos sont fermés pour votre numéro.",
    closed: "Ce rendez-vous ne peut plus être modifié.",
    slotTaken: "Cette heure vient d'être prise. Choisissez-en une autre.",
    limit: "Vous avez utilisé les trois aperçus pour cette réservation.",
    tooMany: "Trop d'essais. Attendez quelques minutes.",
    generic: "Quelque chose s'est mal passé. Réessayez, ou écrivez à hello@bookfront.ca.",
  },
};

const es: DemoApptCopy = {
  kicker: "Demo 3 · Servicio de muestra",
  title: "Pruebe una reserva de verdad: cita de 30 minutos",
  lead: "Esta es una cita de muestra en Bookfront Demo Shop. Recibe los mismos mensajes de confirmación, recordatorio, cambio y cancelación que recibiría un cliente.",
  service: "Cita de 30 minutos",
  meta: "Servicio de muestra · 30 minutos · Bookfront Demo Shop",
  from403: "Los mensajes de esta cita salen de nuestro número 403.",
  stepTime: "Elija una hora",
  stepDetails: "Sus datos",
  name: "Nombre",
  phone: "Celular (Canadá o EE. UU.)",
  phonePh: "(403) 555-0123",
  email: "Correo",
  consent:
    "Envíenme una confirmación, cualquier cambio y recordatorios de esta cita de 30 minutos, de Bookfront (Tru Agentic AI Inc.) en nombre de esta tienda de demostración. Hasta 6 mensajes por esta reserva. Pueden aplicarse tarifas de mensajes y datos. Responda STOP para cancelar, HELP para ayuda. Opcional: puede reservar sin esto.",
  tickNote: "Marque la casilla para ver los mensajes. Ese es el punto de esta demo.",
  book: "Reservar",
  booking: "Reservando…",
  pick: "Elija una hora para reservar",
  legalBefore: "Esto reserva una cita real de 30 minutos. Al reservar acepta nuestros",
  terms: "Términos",
  privacy: "Política de privacidad",
  messaging: "Términos de mensajes",
  legalAfter: ".",
  errors: {
    slot_taken: "Esa hora acaba de ocuparse. Elija otra.",
    too_many: "Este número ya tiene reservas. Use el enlace de su mensaje para cambiar una, o escriba a hello@bookfront.ca.",
    invalid: "Revise su nombre, su celular y su correo.",
    unavailable: "La reserva no está disponible ahora. Inténtelo en un minuto, o escriba a hello@bookfront.ca.",
  },
  picker: {
    loading: "Cargando horas libres…",
    failed: "No pudimos cargar las horas libres. Actualice la página, o escriba a hello@bookfront.ca.",
    empty: "No hay horas libres en las próximas tres semanas. Escriba a hello@bookfront.ca.",
    more: "Más fechas",
    day: "Día",
    times: "Horas",
    zone: "Todas las horas son de Alberta (Montaña).",
  },
  manage: {
    noteBefore: "Un sitio de reservas de demostración de Bookfront en bookfront.ca/demo-shop. ¿Preguntas? Escriba a",
    confirmed: (name) => `Está confirmada, ${name}`,
    booked: (name) => `Ya está reservada, ${name}`,
    coming: (name) => `Hola ${name}, ¿sigue viniendo?`,
    cancelledTitle: "Su cita está cancelada",
    passedTitle: "Esta cita ya pasó",
    serviceLine: "Cita de 30 minutos",
    confirm: "Confirmar",
    confirming: "Confirmando…",
    change: "Cambiar",
    cancel: "Cancelar",
    cancelling: "Cancelando…",
    cancelAsk: "¿Cancelar esta cita? Los recordatorios se detienen.",
    keep: "Conservar esta cita",
    back: "← Volver",
    pickNew: "Elegir otra hora",
    moving: "Moviendo…",
    moveTo: (label) => `Mover al ${label}`,
    pickTime: "Elija una hora",
    newText: "Un mensaje de confirmación va en camino.",
    newQuiet: "No pidió mensajes, así que no se enviará ninguno.",
    movedText: "Movida. Le enviamos la nueva hora, y sus recordatorios la siguen.",
    movedQuiet: "Movida.",
    cancelledNote: "No se enviarán más recordatorios. Gracias por avisarnos.",
    bookAnother: "Reservar otra hora",
    textsTitle: "Los mensajes de esta cita",
    sentConfirm: "Confirmación, enviada cuando reservó",
    reminder: (label, when, sent) => `Recordatorio ${label}: ${sent ? "enviado" : when}`,
    asks: " (le pide confirmar)",
    noneScheduled: "Su cita es en menos de un día, así que no hay recordatorio programado.",
    previewTitle: "¿No quiere esperar? Vea un recordatorio ahora.",
    previewNote: (left) => `Enviamos el recordatorio real a su teléfono, marcado como vista previa. Quedan ${left} de 3.`,
    sending: "Enviando…",
    previewSent: "Enviado. Revise su teléfono.",
    previewFailed: "No pudimos enviar ese mensaje. Si respondió STOP, los mensajes están apagados para su número.",
    closed: "Esta cita ya no se puede cambiar.",
    slotTaken: "Esa hora acaba de ocuparse. Elija otra.",
    limit: "Ya usó las tres vistas previas de esta reserva.",
    tooMany: "Demasiados intentos. Espere unos minutos.",
    generic: "Algo salió mal. Inténtelo de nuevo, o escriba a hello@bookfront.ca.",
  },
};

export const demoApptCopy: Record<Locale, DemoApptCopy> = { en, fr, es };

export const demoPageIntro: Record<Locale, { title: string; lead: string }> = {
  en: {
    title: "Try it yourself: the texts and the Custom AI Receptionist",
    lead: "Three demos on one page. Book a free 15-minute call and get texts from our toll-free number, book a 30-minute appointment and get texts from our 403 number, or phone our Custom AI Receptionist and hear it answer. All three are real.",
  },
  fr: {
    title: "Essayez vous-même : les textos et la Réceptionniste IA personnalisée",
    lead: "Trois démos sur une page. Réservez un appel gratuit de 15 minutes (textos de notre numéro sans frais), réservez un rendez-vous de 30 minutes (textos de notre numéro 403), ou téléphonez à notre Réceptionniste IA personnalisée. Les trois sont réelles.",
  },
  es: {
    title: "Pruébelo usted: los mensajes y la Recepcionista IA personalizada",
    lead: "Tres demos en una página. Reserve una llamada gratis de 15 minutos (mensajes de nuestro número gratuito), reserve una cita de 30 minutos (mensajes de nuestro número 403), o llame a nuestra Recepcionista IA personalizada. Las tres son reales.",
  },
};
