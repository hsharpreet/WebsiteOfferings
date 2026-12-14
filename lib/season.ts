/** Seasonal touches for the home hero. Add more seasons to `SEASONS` later. */
export type Season = "christmas";

const ZONE = "America/Edmonton";

interface Window {
  season: Season;
  /** First day, as [month, day] (1-based month). */
  from: [number, number];
  /** Last day, inclusive. A window with from after to wraps over New Year. */
  to: [number, number];
}

const SEASONS: Window[] = [{ season: "christmas", from: [12, 1], to: [1, 6] }];

/** Month and day of `date` in the given IANA zone. */
function monthDay(date: Date, timeZone: string): [number, number] {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, month: "numeric", day: "numeric" }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return [get("month"), get("day")];
}

/** The season active on `date` (Alberta calendar day), or null outside every window. */
export function currentSeason(date: Date = new Date(), timeZone: string = ZONE): Season | null {
  const [m, d] = monthDay(date, timeZone);
  const key = m * 100 + d;
  for (const w of SEASONS) {
    const from = w.from[0] * 100 + w.from[1];
    const to = w.to[0] * 100 + w.to[1];
    const inside = from <= to ? key >= from && key <= to : key >= from || key <= to;
    if (inside) return w.season;
  }
  return null;
}
