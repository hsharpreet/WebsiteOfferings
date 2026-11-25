import { describe, expect, it } from "vitest";
import { bookable, dateInZone, fallbackSlots, groupByDay, withoutOverlaps, zonedToUtc } from "@/lib/demo-shop/slots";

describe("zonedToUtc", () => {
  it("Alberta is UTC-6 all year since 1 Nov 2026", () => {
    expect(zonedToUtc("2026-11-16", 17 * 60, "America/Edmonton").toISOString()).toBe("2026-11-16T23:00:00.000Z");
    expect(zonedToUtc("2027-01-15", 10 * 60, "America/Edmonton").toISOString()).toBe("2027-01-15T16:00:00.000Z");
    expect(zonedToUtc("2027-07-10", 10 * 60, "America/Edmonton").toISOString()).toBe("2027-07-10T16:00:00.000Z");
  });

  it("follows clock changes in a zone that still has them", () => {
    // Toronto: UTC-5 in winter, UTC-4 in summer.
    expect(zonedToUtc("2027-01-15", 9 * 60, "America/Toronto").toISOString()).toBe("2027-01-15T14:00:00.000Z");
    expect(zonedToUtc("2027-07-15", 9 * 60, "America/Toronto").toISOString()).toBe("2027-07-15T13:00:00.000Z");
  });

  it("an evening time lands on the next UTC day but the same local day", () => {
    const at = zonedToUtc("2026-11-16", 18 * 60 + 45, "America/Edmonton");
    expect(at.toISOString()).toBe("2026-11-17T00:45:00.000Z");
    expect(dateInZone(at, "America/Edmonton")).toBe("2026-11-16");
  });
});

describe("fallbackSlots", () => {
  it("offers weekdays 5 to 7 PM and Saturdays 10 AM to 2 PM, nothing on Sunday", () => {
    // 2026-11-16 is a Monday.
    const week = fallbackSlots("2026-11-15", "2026-11-21", []);
    const days = groupByDay(week);
    expect(days.map((d) => d.date)).toEqual(["2026-11-16", "2026-11-17", "2026-11-18", "2026-11-19", "2026-11-20", "2026-11-21"]);
    expect(days[0].slots).toHaveLength(8); // 5:00 to 6:45
    expect(days[0].slots[0]).toBe("2026-11-16T23:00:00.000Z");
    expect(days[0].slots[7]).toBe("2026-11-17T00:45:00.000Z");
    expect(days[5].slots).toHaveLength(16); // Saturday 10:00 to 1:45
    expect(days[5].slots[0]).toBe("2026-11-21T16:00:00.000Z");
  });

  it("steps a 30-minute appointment through the same hours", () => {
    const monday = fallbackSlots("2026-11-16", "2026-11-16", [], 30);
    expect(monday).toEqual([
      "2026-11-16T23:00:00.000Z",
      "2026-11-16T23:30:00.000Z",
      "2026-11-17T00:00:00.000Z",
      "2026-11-17T00:30:00.000Z",
    ]);
    expect(fallbackSlots("2026-11-21", "2026-11-21", [], 30)).toHaveLength(8);
  });

  it("drops a 30-minute slot that would overlap a 15-minute call", () => {
    const grid = ["2026-11-16T23:00:00.000Z", "2026-11-16T23:30:00.000Z"];
    const free = withoutOverlaps(grid, 30, [{ startIso: "2026-11-16T23:15:00.000Z", durationMin: 15 }]);
    expect(free).toEqual(["2026-11-16T23:30:00.000Z"]);
  });

  it("leaves out times already taken", () => {
    const slots = fallbackSlots("2026-11-16", "2026-11-16", ["2026-11-16T23:15:00Z"]);
    expect(slots).toHaveLength(7);
    expect(slots).not.toContain("2026-11-16T23:15:00.000Z");
  });
});

describe("bookable", () => {
  it("needs an hour's notice and stays inside three weeks", () => {
    const now = new Date("2026-11-16T22:30:00Z");
    const kept = bookable(["2026-11-16T23:00:00.000Z", "2026-11-16T23:30:00.000Z", "2026-12-20T23:00:00.000Z"], now);
    expect(kept).toEqual(["2026-11-16T23:30:00.000Z"]);
  });
});
