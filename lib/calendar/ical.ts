/**
 * RFC 5545 iCalendar feed generation — the one-way "Calendar feed" from ADR 0010.
 *
 * Pure and timezone-free: callers pass UTC `Date`s (bookings are stored in UTC, CLAUDE.md
 * rule 4) and this emits UTC times (`...Z`), which every calendar app renders in the viewer's
 * own zone. No network, no env — so the formatting is fully unit-tested (WEB-018 Slice A).
 */

export interface CalendarEvent {
  /** Globally unique, stable per booking so updates replace rather than duplicate. */
  uid: string;
  start: Date;
  end: Date;
  summary: string;
  description?: string;
  location?: string;
}

export interface CalendarFeedOptions {
  /** Shown as the calendar's name in most apps (X-WR-CALNAME). */
  calendarName: string;
  /** DTSTAMP for every event; defaults to now. Inject a fixed value in tests. */
  now?: Date;
  prodId?: string;
}

const CRLF = "\r\n";
const DEFAULT_PRODID = "-//Bookfront//Calendar Feed//EN";

/** UTC basic format, e.g. 2026-10-22T14:05:00Z → "20261022T140500Z". */
export function formatICalDate(date: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}` +
    `T${p(date.getUTCHours())}${p(date.getUTCMinutes())}${p(date.getUTCSeconds())}Z`
  );
}

/** Escape a TEXT value per RFC 5545 §3.3.11 (backslash, semicolon, comma, newlines). */
export function escapeICalText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\n|\r/g, "\\n");
}

/**
 * Fold a content line to ≤75 octets (RFC 5545 §3.1). Continuation lines begin with a single
 * space, which counts toward the limit. Folds on character boundaries so multi-byte UTF-8 is
 * never split mid-codepoint.
 */
export function foldLine(line: string): string {
  const out: string[] = [];
  let current = "";
  let bytes = 0;
  for (const ch of line) {
    const chBytes = Buffer.byteLength(ch, "utf8");
    if (bytes + chBytes > 75) {
      out.push(current);
      current = " " + ch; // continuation line starts with a space
      bytes = 1 + chBytes;
    } else {
      current += ch;
      bytes += chBytes;
    }
  }
  out.push(current);
  return out.join(CRLF);
}

function buildEvent(event: CalendarEvent, dtstamp: string): string {
  const lines = [
    "BEGIN:VEVENT",
    `UID:${event.uid}`,
    `DTSTAMP:${dtstamp}`,
    `DTSTART:${formatICalDate(event.start)}`,
    `DTEND:${formatICalDate(event.end)}`,
    `SUMMARY:${escapeICalText(event.summary)}`,
  ];
  if (event.description) lines.push(`DESCRIPTION:${escapeICalText(event.description)}`);
  if (event.location) lines.push(`LOCATION:${escapeICalText(event.location)}`);
  lines.push("END:VEVENT");
  return lines.map(foldLine).join(CRLF);
}

/** Build a complete VCALENDAR document (ends with a trailing CRLF). */
export function buildICalFeed(events: CalendarEvent[], options: CalendarFeedOptions): string {
  const dtstamp = formatICalDate(options.now ?? new Date());
  const header = [
    "BEGIN:VCALENDAR",
    `PRODID:${options.prodId ?? DEFAULT_PRODID}`,
    "VERSION:2.0",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeICalText(options.calendarName)}`,
  ]
    .map(foldLine)
    .join(CRLF);

  const body = events.map((event) => buildEvent(event, dtstamp)).join(CRLF);
  const parts = body ? [header, body, "END:VCALENDAR"] : [header, "END:VCALENDAR"];
  return parts.join(CRLF) + CRLF;
}
