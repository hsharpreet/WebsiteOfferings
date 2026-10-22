import { describe, expect, it } from "vitest";
import {
  buildICalFeed,
  escapeICalText,
  foldLine,
  formatICalDate,
  type CalendarEvent,
} from "@/lib/calendar/ical";

const CRLF = "\r\n";
const at = (iso: string) => new Date(iso);

describe("formatICalDate", () => {
  it("emits UTC basic format with a Z suffix", () => {
    expect(formatICalDate(at("2026-10-22T14:05:09Z"))).toBe("20261022T140509Z");
  });
  it("zero-pads every field", () => {
    expect(formatICalDate(at("2026-01-02T03:04:05Z"))).toBe("20260102T030405Z");
  });
});

describe("escapeICalText", () => {
  it("escapes backslash, semicolon, comma and newlines", () => {
    expect(escapeICalText("a\\b;c,d\ne")).toBe("a\\\\b\\;c\\,d\\ne");
  });
  it("leaves plain text untouched", () => {
    expect(escapeICalText("Haircut with Marcus")).toBe("Haircut with Marcus");
  });
});

describe("foldLine", () => {
  it("leaves short lines unchanged", () => {
    expect(foldLine("SUMMARY:Haircut")).toBe("SUMMARY:Haircut");
  });
  it("folds long lines to <=75 octets with a space-prefixed continuation", () => {
    const line = "DESCRIPTION:" + "x".repeat(100);
    const folded = foldLine(line);
    const segments = folded.split(CRLF);
    expect(segments.length).toBeGreaterThan(1);
    expect(Buffer.byteLength(segments[0], "utf8")).toBeLessThanOrEqual(75);
    for (const seg of segments.slice(1)) {
      expect(seg.startsWith(" ")).toBe(true);
      expect(Buffer.byteLength(seg, "utf8")).toBeLessThanOrEqual(75);
    }
    // unfolding (drop CRLF + leading space) restores the original
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });
});

describe("buildICalFeed", () => {
  const opts = { calendarName: "Northline Barber Co.", now: at("2026-10-20T12:00:00Z") };
  const event: CalendarEvent = {
    uid: "booking-1@bookfront.ca",
    start: at("2026-10-21T20:00:00Z"),
    end: at("2026-10-21T20:30:00Z"),
    summary: "Haircut with Marcus",
    description: "Client: Sam; phone 403-555-0100",
    location: "123 Main St",
  };

  it("wraps a valid, CRLF-terminated VCALENDAR", () => {
    const ics = buildICalFeed([event], opts);
    expect(ics.startsWith("BEGIN:VCALENDAR" + CRLF)).toBe(true);
    expect(ics.endsWith("END:VCALENDAR" + CRLF)).toBe(true);
    expect(ics).toContain("VERSION:2.0");
    expect(ics.split(CRLF).every((l) => !l.includes("\n"))).toBe(true);
  });

  it("emits one VEVENT per event with the required properties", () => {
    const ics = buildICalFeed([event], opts);
    expect((ics.match(/BEGIN:VEVENT/g) ?? []).length).toBe(1);
    expect(ics).toContain("UID:booking-1@bookfront.ca");
    expect(ics).toContain("DTSTAMP:20261020T120000Z");
    expect(ics).toContain("DTSTART:20261021T200000Z");
    expect(ics).toContain("DTEND:20261021T203000Z");
    expect(ics).toContain("SUMMARY:Haircut with Marcus");
    // description text is escaped (semicolon)
    expect(ics).toContain("DESCRIPTION:Client: Sam\\; phone 403-555-0100");
    expect(ics).toContain("LOCATION:123 Main St");
  });

  it("produces a valid empty calendar when there are no events", () => {
    const ics = buildICalFeed([], opts);
    expect(ics).not.toContain("BEGIN:VEVENT");
    expect(ics.startsWith("BEGIN:VCALENDAR")).toBe(true);
    expect(ics.endsWith("END:VCALENDAR" + CRLF)).toBe(true);
  });

  it("escapes the calendar name", () => {
    const ics = buildICalFeed([], { calendarName: "Sam, Jo & Co; Barbers" });
    expect(ics).toContain("X-WR-CALNAME:Sam\\, Jo & Co\\; Barbers");
  });
});
