import type { Minutes, Weekday } from "@/lib/site/types";

/** A wall-clock moment in the tenant's timezone. */
export interface LocalNow {
  /** YYYY-MM-DD in the tenant's zone */
  date: string;
  weekday: Weekday;
  minutes: Minutes;
}

/** Current local date, weekday and minute in an IANA timezone. */
export function localNow(timeZone: string, at: Date = new Date()): LocalNow {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "0";
  const date = `${get("year")}-${get("month")}-${get("day")}`;
  return { date, weekday: weekdayOf(date), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Weekday of a YYYY-MM-DD calendar date (timezone-free). */
export function weekdayOf(date: string): Weekday {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() as Weekday;
}

/** Calendar arithmetic on YYYY-MM-DD strings (timezone-free). */
export function addDays(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  const next = new Date(Date.UTC(y, m - 1, d + days));
  return next.toISOString().slice(0, 10);
}

/** 570 -> "9:30 am", 1140 -> "7 pm", 720 -> "12 pm" */
export function formatMinutes(total: Minutes): string {
  const hours24 = Math.floor(total / 60) % 24;
  const mins = total % 60;
  const suffix = hours24 < 12 ? "am" : "pm";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return mins === 0 ? `${hours12} ${suffix}` : `${hours12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

/** French Canadian clock: "10 h", "19 h 30". */
export function formatMinutesFr(total: Minutes): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return m === 0 ? `${h} h` : `${h} h ${String(m).padStart(2, "0")}`;
}

export const WEEKDAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
] as const;

/** "2026-10-20" -> "Tue, Oct 20" */
export function formatDateShort(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Intl.DateTimeFormat("en-CA", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, m - 1, d)));
}

/**
 * Convert a wall-clock date + minute in an IANA timezone to the exact UTC Date.
 * Uses two-pass offset convergence so DST transitions (spring forward / fall back)
 * settle cleanly without external timezone libraries.
 */
export function localToUtc(date: string, minutes: Minutes, timeZone: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const targetDayUtc = Date.UTC(y, m - 1, d);
  let guess = targetDayUtc + minutes * 60_000;
  for (let i = 0; i < 2; i++) {
    const obs = localNow(timeZone, new Date(guess));
    const [oy, om, od] = obs.date.split("-").map(Number);
    const obsDayUtc = Date.UTC(oy, om - 1, od);
    const diffMs = targetDayUtc - obsDayUtc + (minutes - obs.minutes) * 60_000;
    if (diffMs === 0) break;
    guess += diffMs;
  }
  return new Date(guess);
}
