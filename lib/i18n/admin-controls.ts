import type { Locale } from "@/lib/i18n/types";

/**
 * EN/FR/ES copy for the /admin Controls section (WEB-119, r100):
 * 1. Daily new businesses (scraping) On/Pause
 * 2. "Text them the info" texts On/Off (with "Locked off on the server" when env flag is off)
 */
export interface AdminControlsCopy {
  heading: string;
  subtitle: string;
  loading: string;
  unavailable: string;
  saveError: string;
  dailyLabel: string;
  dailyOn: string;
  dailyPaused: string;
  dailyPauseAction: string;
  dailyTurnOnAction: string;
  dailySchedule: (count: number) => string;
  dailyPausedLog: (when: string, by: string) => string;
  dailyResumedLog: (when: string, by: string) => string;
  textInfoLabel: string;
  textInfoOn: string;
  textInfoOff: string;
  textInfoLockedOff: string;
  textInfoTurnOnAction: string;
  textInfoTurnOffAction: string;
  textInfoHelp: string;
  textInfoLockedHelp: string;
  textInfoOnLog: (when: string, by: string) => string;
  textInfoOffLog: (when: string, by: string) => string;
  defaultActor: string;
}

export const adminControlsCopy: Record<Locale, AdminControlsCopy> = {
  en: {
    heading: "Controls",
    subtitle: "Owner-only switches for /leads. Callers cannot change these.",
    loading: "…",
    unavailable: "Unavailable",
    saveError: "Could not save that. Try again.",
    dailyLabel: "Daily new businesses",
    dailyOn: "On",
    dailyPaused: "Paused",
    dailyPauseAction: "Pause",
    dailyTurnOnAction: "Turn on",
    dailySchedule: (count) =>
      `Adds ${count} ${count === 1 ? "business" : "businesses"} each weekday at 7:30 AM Alberta time.`,
    dailyPausedLog: (when, by) => `Paused on ${when} by ${by}`,
    dailyResumedLog: (when, by) => `Turned on ${when} by ${by}`,
    textInfoLabel: '"Text them the info" texts',
    textInfoOn: "On",
    textInfoOff: "Off",
    textInfoLockedOff: "Locked off on the server",
    textInfoTurnOnAction: "Turn on",
    textInfoTurnOffAction: "Turn off",
    textInfoHelp: "Lets callers on /leads send the follow-up info text after a verbal yes.",
    textInfoLockedHelp: "Locked off on the server. Set LEADS_TEXT_INFO_ENABLED=1 on the server before turning this on.",
    textInfoOnLog: (when, by) => `Turned on ${when} by ${by}`,
    textInfoOffLog: (when, by) => `Turned off ${when} by ${by}`,
    defaultActor: "admin portal",
  },
  fr: {
    heading: "Contrôles",
    subtitle: "Interrupteurs réservés au propriétaire pour /leads. Les appelants ne peuvent pas les modifier.",
    loading: "…",
    unavailable: "Indisponible",
    saveError: "Impossible d'enregistrer. Réessayez.",
    dailyLabel: "Nouvelles entreprises par jour",
    dailyOn: "Activé",
    dailyPaused: "En pause",
    dailyPauseAction: "Mettre en pause",
    dailyTurnOnAction: "Activer",
    dailySchedule: (count) =>
      `Ajoute ${count} ${count === 1 ? "entreprise" : "entreprises"} chaque jour de semaine à 7 h 30 (heure de l'Alberta).`,
    dailyPausedLog: (when, by) => `Mis en pause le ${when} par ${by}`,
    dailyResumedLog: (when, by) => `Activé le ${when} par ${by}`,
    textInfoLabel: "Textos « Leur texter l'info »",
    textInfoOn: "Activé",
    textInfoOff: "Désactivé",
    textInfoLockedOff: "Verrouillé sur le serveur",
    textInfoTurnOnAction: "Activer",
    textInfoTurnOffAction: "Désactiver",
    textInfoHelp: "Permet aux appelants sur /leads d'envoyer le texto d'info après un oui verbal.",
    textInfoLockedHelp:
      "Verrouillé sur le serveur. Réglez LEADS_TEXT_INFO_ENABLED=1 sur le serveur avant d'activer cet interrupteur.",
    textInfoOnLog: (when, by) => `Activé le ${when} par ${by}`,
    textInfoOffLog: (when, by) => `Désactivé le ${when} par ${by}`,
    defaultActor: "admin portal",
  },
  es: {
    heading: "Controles",
    subtitle: "Interruptores solo para el propietario de /leads. Quienes llaman no pueden cambiarlos.",
    loading: "…",
    unavailable: "No disponible",
    saveError: "No se pudo guardar. Inténtelo de nuevo.",
    dailyLabel: "Nuevos negocios diarios",
    dailyOn: "Activado",
    dailyPaused: "En pausa",
    dailyPauseAction: "Pausar",
    dailyTurnOnAction: "Activar",
    dailySchedule: (count) =>
      `Agrega ${count} ${count === 1 ? "negocio" : "negocios"} cada día hábil a las 7:30 a. m., hora de Alberta.`,
    dailyPausedLog: (when, by) => `Pausado el ${when} por ${by}`,
    dailyResumedLog: (when, by) => `Activado el ${when} por ${by}`,
    textInfoLabel: 'Textos "Enviarles la info"',
    textInfoOn: "Activado",
    textInfoOff: "Desactivado",
    textInfoLockedOff: "Bloqueado en el servidor",
    textInfoTurnOnAction: "Activar",
    textInfoTurnOffAction: "Desactivar",
    textInfoHelp: "Permite a quienes llaman en /leads enviar el texto informativo después de un sí verbal.",
    textInfoLockedHelp:
      "Bloqueado en el servidor. Configure LEADS_TEXT_INFO_ENABLED=1 en el servidor antes de activar este interruptor.",
    textInfoOnLog: (when, by) => `Activado el ${when} por ${by}`,
    textInfoOffLog: (when, by) => `Desactivado el ${when} por ${by}`,
    defaultActor: "admin portal",
  },
};
