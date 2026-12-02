/** 24 hours, measured from the stored UTC timestamp. */
export const INFO_TEXT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

/** True when a text already went out inside the last 24 hours. */
export function infoTextTooSoon(sentAt: string | null | undefined, now: number = Date.now()): boolean {
  if (!sentAt) return false;
  const t = Date.parse(sentAt);
  if (!Number.isFinite(t)) return false;
  return now - t < INFO_TEXT_COOLDOWN_MS;
}

/** Alberta wall time for the "Sent" line on the call list. */
export function formatInfoSentAt(iso: string, locale: "en" | "fr" | "es"): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return iso;
  const loc = locale === "fr" ? "fr-CA" : locale === "es" ? "es-CA" : "en-CA";
  return new Intl.DateTimeFormat(loc, {
    timeZone: "America/Edmonton",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(t);
}
