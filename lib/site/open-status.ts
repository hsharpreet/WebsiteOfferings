import type { Locale } from "@/lib/i18n/types";
import type { TenantSite } from "@/lib/site/types";
import { addDays, formatMinutes, formatMinutesFr, type LocalNow, WEEKDAY_NAMES, weekdayOf } from "@/lib/time/local";

const DAYS: Record<Exclude<Locale, "en">, string[]> = {
  fr: ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"],
  es: ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"],
};

export interface OpenStatus {
  open: boolean;
  label: string;
  /** Fits a small pill, e.g. "Opens Tue 9 am" */
  short: string;
}

/** "Open now until 7 pm" / "Opens today at 9 am" / "Closed. Opens Tuesday at 9 am" */
export function openStatus(
  site: Pick<TenantSite, "hours" | "closedDates">,
  now: LocalNow,
  locale: Locale = "en",
): OpenStatus {
  const windowsOn = (date: string) =>
    site.closedDates.includes(date)
      ? []
      : site.hours.filter((w) => w.weekday === weekdayOf(date)).sort((a, b) => a.open - b.open);

  const clock = locale === "fr" ? formatMinutesFr : formatMinutes;
  const today = windowsOn(now.date);
  const current = today.find((w) => now.minutes >= w.open && now.minutes < w.close);
  if (current) return say(locale, "open", clock(current.close));

  const laterToday = today.find((w) => w.open > now.minutes);
  if (laterToday) return say(locale, "later", clock(laterToday.open));

  for (let i = 1; i <= 14; i++) {
    const date = addDays(now.date, i);
    const first = windowsOn(date)[0];
    if (first) {
      const weekday = weekdayOf(date);
      const day = i === 1 ? "tomorrow" : locale === "en" ? WEEKDAY_NAMES[weekday] : DAYS[locale][weekday];
      return say(locale, "closed", clock(first.open), day, i === 1);
    }
  }
  return say(locale, "shut");
}

function say(
  locale: Locale,
  kind: "open" | "later" | "closed" | "shut",
  at = "",
  day = "",
  tomorrow = false,
): OpenStatus {
  if (locale === "fr") {
    if (kind === "open") return { open: true, label: `Ouvert maintenant jusqu'à ${at}`, short: `Ouvert jusqu'à ${at}` };
    if (kind === "later") return { open: false, label: `Ouvre aujourd'hui à ${at}`, short: `Ouvre à ${at}` };
    if (kind === "shut") return { open: false, label: "Fermé pour le moment", short: "Fermé" };
    const when = tomorrow ? "demain" : day;
    return {
      open: false,
      label: `Fermé. Ouvre ${when} à ${at}`,
      short: `Ouvre ${tomorrow ? "demain" : day.slice(0, 3)} ${at}`,
    };
  }
  if (locale === "es") {
    if (kind === "open") return { open: true, label: `Abierto ahora hasta las ${at}`, short: `Abierto hasta las ${at}` };
    if (kind === "later") return { open: false, label: `Abre hoy a las ${at}`, short: `Abre a las ${at}` };
    if (kind === "shut") return { open: false, label: "Cerrado por ahora", short: "Cerrado" };
    return {
      open: false,
      label: tomorrow ? `Cerrado. Abre mañana a las ${at}` : `Cerrado. Abre el ${day} a las ${at}`,
      short: `Abre ${tomorrow ? "mañana" : day.slice(0, 3)} ${at}`,
    };
  }
  if (kind === "open") return { open: true, label: `Open now until ${at}`, short: `Open until ${at}` };
  if (kind === "later") return { open: false, label: `Opens today at ${at}`, short: `Opens ${at}` };
  if (kind === "shut") return { open: false, label: "Closed for now", short: "Closed" };
  const when = tomorrow ? "tomorrow" : day;
  return {
    open: false,
    label: `Closed now. Opens ${when} at ${at}`,
    short: `Opens ${tomorrow ? "tomorrow" : day.slice(0, 3)} ${at}`,
  };
}
