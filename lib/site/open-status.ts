import type { TenantSite } from "@/lib/site/types";
import { addDays, formatMinutes, type LocalNow, WEEKDAY_NAMES, weekdayOf } from "@/lib/time/local";

export interface OpenStatus {
  open: boolean;
  label: string;
  /** Fits a small pill, e.g. "Opens Tue 9 am" */
  short: string;
}

/** "Open now until 7 pm" / "Opens today at 9 am" / "Closed. Opens Tuesday at 9 am" */
export function openStatus(site: Pick<TenantSite, "hours" | "closedDates">, now: LocalNow): OpenStatus {
  const windowsOn = (date: string) =>
    site.closedDates.includes(date)
      ? []
      : site.hours.filter((w) => w.weekday === weekdayOf(date)).sort((a, b) => a.open - b.open);

  const today = windowsOn(now.date);
  const current = today.find((w) => now.minutes >= w.open && now.minutes < w.close);
  if (current)
    return { open: true, label: `Open now until ${formatMinutes(current.close)}`, short: `Open until ${formatMinutes(current.close)}` };

  const laterToday = today.find((w) => w.open > now.minutes);
  if (laterToday) {
    const at = formatMinutes(laterToday.open);
    return { open: false, label: `Opens today at ${at}`, short: `Opens ${at}` };
  }

  for (let i = 1; i <= 14; i++) {
    const date = addDays(now.date, i);
    const first = windowsOn(date)[0];
    if (first) {
      const day = i === 1 ? "tomorrow" : WEEKDAY_NAMES[weekdayOf(date)];
      const at = formatMinutes(first.open);
      return {
        open: false,
        label: `Closed now. Opens ${day} at ${at}`,
        short: `Opens ${i === 1 ? "tomorrow" : day.slice(0, 3)} ${at}`,
      };
    }
  }
  return { open: false, label: "Closed for now", short: "Closed" };
}
