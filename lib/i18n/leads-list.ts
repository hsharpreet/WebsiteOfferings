import type { LeadListBucket, LeadListFilter } from "@/lib/leads/list-filter";
import {
  INFO_TEXT_MAX_CHARS,
  type InfoTextInterest,
  type InfoTextRecipientStatus,
} from "@/lib/leads/text-info";
import type { Locale } from "@/lib/i18n/types";

/** Words for the /leads call-list chips and the note shown when a save moves a card. */
export interface LeadsListCopy {
  filters: Record<LeadListFilter, string>;
  moved: Record<LeadListBucket, string>;
  interested: string;
  /** Visible label for status `no_answer`. The stored value does not change. */
  noAnswer: string;
  /** Top search across every list at once (phone + business name + owner + notes). */
  searchPlaceholder: string;
  searchLabel: string;
  searchClear: string;
  searchResults: (count: number) => string;
  searchEmpty: string;
  searchShowAll: (count: number) => string;
  summary: (newToday: number, toCall: number, due: number) => string;
  /** Label for the 0–100 fit score (WEB-137) and the heading above its reasons. */
  fit: string;
  fitHeading: string;
  /** After the call: verbal yes, then one info text. */
  textBoxTitle: string;
  textYes: string;
  textSendTo: string;
  textSendToHelp: string;
  textSendToPlaceholder: string;
  textBadNumber: (raw: string) => string;
  textTooManyNumbers: (max: number) => string;
  textResultStatus: Record<InfoTextRecipientStatus, string>;
  textInterest: string;
  textInterests: Record<InfoTextInterest, string>;
  textMessageLabel: string;
  textEdit: string;
  textDoneEditing: string;
  textReset: string;
  textEditedBadge: string;
  textClickToEdit: string;
  textStopAutoNote: string;
  textEmpty: string;
  textTooLong: (chars: number, maxChars: number) => string;
  textTooManySegments: (segments: number, maxSegments: number, encoding: "gsm7" | "ucs2") => string;
  textPreviewMeta: (chars: number, texts: number, encoding?: "gsm7" | "ucs2") => string;
  textPartsHeading: (count: number) => string;
  textPartFailed: (part: number, total: number) => string;
  textPartTimeout: (part: number, total: number) => string;
  textPartStopped: (part: number, total: number) => string;
  textSend: string;
  textSending: string;
  textSent: (when: string) => string;
  textLang: string;
  textYourName: string;
  textOff: string;
  textLandline: string;
  textTimeout: string;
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
    searchPlaceholder: "Search by phone or business name",
    searchLabel: "Search all lists by phone or business name",
    searchClear: "Clear",
    searchResults: (count) => (count === 1 ? "1 match across all lists" : `${count} matches across all lists`),
    searchEmpty: "No businesses match that search.",
    searchShowAll: (count) => `Show all ${count} matches`,
    summary: (newToday, toCall, due) =>
      `${newToday} new today · ${toCall} to call · ${due} follow-up${due === 1 ? "" : "s"} due`,
    fit: "Fit",
    fitHeading: "Why this business",
    textBoxTitle: "Send SMS",
    textYes: "They said yes to a text",
    textSendTo: "Send to",
    textSendToHelp: "Ask for a cell number if this is a landline. Separate several with commas.",
    textSendToPlaceholder: "403-555-0100, 587-555-0199",
    textBadNumber: (raw) => `"${raw}" is not a valid 10-digit North American number.`,
    textTooManyNumbers: (max) => `Up to ${max} numbers at a time.`,
    textResultStatus: {
      sent: "Sent ✓",
      sms_failed: "Can't get texts",
      sms_timeout: "Timed out — may still arrive",
      bad_number: "Invalid number",
      opted_out: "Opted out",
    },
    textInterest: "They want",
    textInterests: {
      website: "Website",
      booking: "Website + Booking",
      ai: "AI receptionist",
      all: "All",
    },
    textMessageLabel: "Message to send",
    textEdit: "Edit",
    textDoneEditing: "Done",
    textReset: "Reset to standard text",
    textEditedBadge: "Edited",
    textClickToEdit: "Click to edit",
    textStopAutoNote: "The opt-out line will be added automatically when sent.",
    textEmpty: "Message cannot be empty.",
    textTooLong: (chars, maxChars) => `${chars}/${maxChars} chars — shorten to ${maxChars} characters or fewer.`,
    textTooManySegments: (segments, maxSegments, encoding) =>
      `${segments} segments (${encoding === "ucs2" ? "Unicode" : "GSM-7"}) — max is ${maxSegments} segments.`,
    textPreviewMeta: (chars, texts, encoding) =>
      `${chars}/${INFO_TEXT_MAX_CHARS} chars · ${texts} ${texts === 1 ? "text" : "texts"}${encoding ? ` (${encoding === "ucs2" ? "Unicode" : "GSM-7"})` : ""}`,
    textPartsHeading: (count) => `Sent as ${count} texts:`,
    textPartFailed: (part, total) => `Failed on part ${part}/${total} — stopped`,
    textPartTimeout: (part, total) => `Timed out on part ${part}/${total} — may still arrive`,
    textPartStopped: (part, total) => `Part ${part} of ${total} failed. Remaining parts were not sent.`,
    textSend: "Text them the info",
    textSending: "Sending…",
    textSent: (when) => `Sent ✓ ${when}`,
    textLang: "Text language",
    textYourName: "Your name",
    textOff: "Texts are off. The owner can turn them on in the Admin portal.",
    textLandline: "This number can't get texts. Try email.",
    textTimeout: "The texting service didn't answer in time. The text may still arrive. Wait a minute before trying again.",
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
    searchPlaceholder: "Rechercher par téléphone ou nom d'entreprise",
    searchLabel: "Rechercher dans toutes les listes par téléphone ou nom d'entreprise",
    searchClear: "Effacer",
    searchResults: (count) => (count === 1 ? "1 résultat dans toutes les listes" : `${count} résultats dans toutes les listes`),
    searchEmpty: "Aucune entreprise ne correspond à cette recherche.",
    searchShowAll: (count) => `Afficher les ${count} résultats`,
    textBoxTitle: "Envoyer un texto",
    textYes: "Ils ont dit oui pour un texto",
    textSendTo: "Envoyer au",
    textSendToHelp: "Demandez un numéro de cellulaire s'il s'agit d'une ligne fixe. Séparez plusieurs numéros par des virgules.",
    textSendToPlaceholder: "403-555-0100, 587-555-0199",
    textBadNumber: (raw) => `« ${raw} » n'est pas un numéro nord-américain valide à 10 chiffres.`,
    textTooManyNumbers: (max) => `Jusqu'à ${max} numéros à la fois.`,
    textResultStatus: {
      sent: "Envoyé ✓",
      sms_failed: "Ne peut pas recevoir de textos",
      sms_timeout: "Délai dépassé — peut encore arriver",
      bad_number: "Numéro invalide",
      opted_out: "Désabonné",
    },
    textInterest: "Ils veulent",
    textInterests: {
      website: "Site web",
      booking: "Site + Réservation",
      ai: "Réceptionniste IA",
      all: "Tout",
    },
    textMessageLabel: "Message à envoyer",
    textEdit: "Modifier",
    textDoneEditing: "Terminer",
    textReset: "Rétablir le texte standard",
    textEditedBadge: "Modifié",
    textClickToEdit: "Cliquer pour modifier",
    textStopAutoNote: "La mention STOP sera ajoutée automatiquement à l'envoi.",
    textEmpty: "Le message ne peut pas être vide.",
    textTooLong: (chars, maxChars) => `${chars}/${maxChars} car. — raccourcissez à ${maxChars} caractères ou moins.`,
    textTooManySegments: (segments, maxSegments, encoding) =>
      `${segments} segments (${encoding === "ucs2" ? "Unicode" : "GSM-7"}) — maximum ${maxSegments} segments.`,
    textPreviewMeta: (chars, texts, encoding) =>
      `${chars}/${INFO_TEXT_MAX_CHARS} car. · ${texts} ${texts === 1 ? "texto" : "textos"}${encoding ? ` (${encoding === "ucs2" ? "Unicode" : "GSM-7"})` : ""}`,
    textPartsHeading: (count) => `Envoyé en ${count} textos :`,
    textPartFailed: (part, total) => `Échec à la partie ${part}/${total} — arrêté`,
    textPartTimeout: (part, total) => `Délai dépassé à la partie ${part}/${total} — peut encore arriver`,
    textPartStopped: (part, total) => `La partie ${part} sur ${total} a échoué. Les parties suivantes n'ont pas été envoyées.`,
    textSend: "Leur texter l'info",
    textSending: "Envoi…",
    textSent: (when) => `Envoyé ✓ ${when}`,
    textLang: "Langue du texto",
    textYourName: "Votre nom",
    textOff: "Les textos sont désactivés. Le propriétaire peut les activer dans le portail Admin.",
    textLandline: "Ce numéro ne peut pas recevoir de textos. Essayez le courriel.",
    textTimeout: "Le service de textos n'a pas répondu à temps. Le texto peut encore arriver. Attendez une minute avant de réessayer.",
    textFailed: "Le texto n'a pas été envoyé. Réessayez.",
    textOptedOut: "Ce numéro s'est désabonné des textos.",
    textNoCall: "Ce prospect est marqué ne plus appeler.",
    textTooSoon: "Déjà envoyé dans les dernières 24 heures.",
    summary: (newToday, toCall, due) => {
      const nouveau = newToday === 1 ? "nouveau" : "nouveaux";
      const suivi = due === 1 ? "suivi à faire" : "suivis à faire";
      return `${newToday} ${nouveau} aujourd'hui · ${toCall} à appeler · ${due} ${suivi}`;
    },
    fit: "Potentiel",
    fitHeading: "Pourquoi cette entreprise",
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
    searchPlaceholder: "Buscar por teléfono o nombre del negocio",
    searchLabel: "Buscar en todas las listas por teléfono o nombre del negocio",
    searchClear: "Borrar",
    searchResults: (count) => (count === 1 ? "1 resultado en todas las listas" : `${count} resultados en todas las listas`),
    searchEmpty: "Ningún negocio coincide con esa búsqueda.",
    searchShowAll: (count) => `Mostrar los ${count} resultados`,
    textBoxTitle: "Enviar SMS",
    textYes: "Dijeron que sí a un texto",
    textSendTo: "Enviar a",
    textSendToHelp: "Pida un número de celular si es una línea fija. Separe varios números con comas.",
    textSendToPlaceholder: "403-555-0100, 587-555-0199",
    textBadNumber: (raw) => `"${raw}" no es un número norteamericano válido de 10 dígitos.`,
    textTooManyNumbers: (max) => `Hasta ${max} números a la vez.`,
    textResultStatus: {
      sent: "Enviado ✓",
      sms_failed: "No puede recibir textos",
      sms_timeout: "Sin respuesta a tiempo — aún puede llegar",
      bad_number: "Número inválido",
      opted_out: "Dado de baja",
    },
    textInterest: "Quieren",
    textInterests: {
      website: "Sitio web",
      booking: "Sitio + Reservas",
      ai: "Recepcionista IA",
      all: "Todo",
    },
    textMessageLabel: "Mensaje a enviar",
    textEdit: "Editar",
    textDoneEditing: "Listo",
    textReset: "Restablecer texto estándar",
    textEditedBadge: "Editado",
    textClickToEdit: "Haz clic para editar",
    textStopAutoNote: "La línea STOP se añadirá automáticamente al enviar.",
    textEmpty: "El mensaje no puede estar vacío.",
    textTooLong: (chars, maxChars) => `${chars}/${maxChars} car. — acorte a ${maxChars} caracteres o menos.`,
    textTooManySegments: (segments, maxSegments, encoding) =>
      `${segments} segmentos (${encoding === "ucs2" ? "Unicode" : "GSM-7"}) — máximo ${maxSegments} segmentos.`,
    textPreviewMeta: (chars, texts, encoding) =>
      `${chars}/${INFO_TEXT_MAX_CHARS} car. · ${texts} ${texts === 1 ? "texto" : "textos"}${encoding ? ` (${encoding === "ucs2" ? "Unicode" : "GSM-7"})` : ""}`,
    textPartsHeading: (count) => `Se enviará en ${count} textos:`,
    textPartFailed: (part, total) => `Falló en la parte ${part}/${total} — detenido`,
    textPartTimeout: (part, total) => `Sin respuesta en la parte ${part}/${total} — aún puede llegar`,
    textPartStopped: (part, total) => `Falló la parte ${part} de ${total}. Las partes restantes no se enviaron.`,
    textSend: "Enviarles la info por texto",
    textSending: "Enviando…",
    textSent: (when) => `Enviado ✓ ${when}`,
    textLang: "Idioma del texto",
    textYourName: "Su nombre",
    textOff: "Los textos están desactivados. El propietario puede activarlos en el portal de administración.",
    textLandline: "Este número no puede recibir textos. Pruebe el correo.",
    textTimeout: "El servicio de textos no respondió a tiempo. El texto aún puede llegar. Espere un minuto antes de intentarlo de nuevo.",
    textFailed: "El texto no se envió. Inténtelo de nuevo.",
    textOptedOut: "Este número se dio de baja de los textos.",
    textNoCall: "Este prospecto está marcado como no llamar.",
    textTooSoon: "Ya se envió en las últimas 24 horas.",
    summary: (newToday, toCall, due) => {
      const nuevo = newToday === 1 ? "nuevo" : "nuevos";
      const seg = due === 1 ? "seguimiento pendiente" : "seguimientos pendientes";
      return `${newToday} ${nuevo} hoy · ${toCall} por llamar · ${due} ${seg}`;
    },
    fit: "Potencial",
    fitHeading: "Por qué este negocio",
  },
};
