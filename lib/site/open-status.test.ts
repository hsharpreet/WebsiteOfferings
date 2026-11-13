import { describe, expect, it } from "vitest";
import { openStatus } from "@/lib/site/open-status";
import { northline } from "@/lib/demo/northline";
import { addDays, formatMinutes, localNow, weekdayOf } from "@/lib/time/local";

describe("openStatus", () => {
  it("is open mid-morning on a Tuesday", () => {
    expect(openStatus(northline, { date: "2026-10-20", weekday: 2, minutes: 600 })).toEqual({
      open: true,
      label: "Open now until 7 pm",
      short: "Open until 7 pm",
    });
  });

  it("has a short label that fits the phone booking bar", () => {
    expect(openStatus(northline, { date: "2026-10-18", weekday: 0, minutes: 840 }).short).toBe("Opens Tue 9 am");
    expect(openStatus(northline, { date: "2026-10-22", weekday: 4, minutes: 1230 }).short).toBe(
      "Opens tomorrow 9 am",
    );
  });

  it("opens later today before 9 am", () => {
    expect(openStatus(northline, { date: "2026-10-20", weekday: 2, minutes: 480 }).label).toBe(
      "Opens today at 9 am",
    );
  });

  it("points Sunday visitors to Tuesday", () => {
    expect(openStatus(northline, { date: "2026-10-18", weekday: 0, minutes: 840 }).label).toBe(
      "Closed now. Opens Tuesday at 9 am",
    );
  });

  it("says tomorrow after closing on a Thursday", () => {
    expect(openStatus(northline, { date: "2026-10-22", weekday: 4, minutes: 1230 }).label).toBe(
      "Closed now. Opens tomorrow at 9 am",
    );
  });

  it("says the same facts in French", () => {
    expect(openStatus(northline, { date: "2026-10-22", weekday: 4, minutes: 1230 }, "fr").label).toBe(
      "Fermé. Ouvre demain à 9 am",
    );
  });

  it("skips a holiday", () => {
    // Christmas Eve Thursday after close -> Dec 25 and 26 closed -> Sun, Mon closed -> Tue Dec 29
    expect(openStatus(northline, { date: "2026-12-24", weekday: 4, minutes: 1230 }).label).toBe(
      "Closed now. Opens Tuesday at 9 am",
    );
  });
});

describe("time helpers", () => {
  it("formats minutes the Canadian way", () => {
    expect(formatMinutes(570)).toBe("9:30 am");
    expect(formatMinutes(720)).toBe("12 pm");
    expect(formatMinutes(1140)).toBe("7 pm");
  });

  it("adds days across a month and DST boundary", () => {
    expect(addDays("2026-10-31", 2)).toBe("2026-11-02");
    expect(weekdayOf("2026-11-01")).toBe(0);
  });

  it("reads wall-clock time in Edmonton on both sides of the DST change", () => {
    // Uses the 2025 change, which every time-zone database agrees on. Alberta stopped changing
    // clocks on 2026-11-01 (permanent UTC-6), so a 2026 date gives different answers depending
    // on how new the machine's time-zone data is.
    // DST ended at 08:00 UTC on Nov 2, 2025 (2 am MDT -> 1 am MST), so 08:30 UTC is 1:30 am MST
    expect(localNow("America/Edmonton", new Date("2025-11-02T08:30:00Z"))).toMatchObject({
      date: "2025-11-02",
      minutes: 90,
    });
    // 2025-11-01 18:00 UTC = 12 pm MDT
    expect(localNow("America/Edmonton", new Date("2025-11-01T18:00:00Z")).minutes).toBe(720);
  });
});
