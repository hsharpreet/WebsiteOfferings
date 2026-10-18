import { describe, expect, it } from "vitest";
import { generateSlots, overlaps, slotsForService, windowsFor } from "@/lib/booking/slots";
import { northline } from "@/lib/demo/northline";

const day = (start: number, end: number) => [{ start, end }];

describe("generateSlots", () => {
  it("fills an empty window on a 15-minute grid", () => {
    const slots = generateSlots({ windows: day(540, 600), durationMin: 30, bufferMin: 0, busy: [] });
    expect(slots).toEqual([540, 555, 570]);
  });

  it("never runs a service past closing", () => {
    const slots = generateSlots({ windows: day(540, 600), durationMin: 45, bufferMin: 0, busy: [] });
    expect(slots).toEqual([540, 555]);
  });

  it("skips slots that collide with a booking", () => {
    const slots = generateSlots({
      windows: day(540, 660),
      durationMin: 30,
      bufferMin: 0,
      busy: [{ start: 570, end: 600 }],
    });
    expect(slots).not.toContain(555);
    expect(slots).not.toContain(570);
    expect(slots).toContain(540);
    expect(slots).toContain(600);
  });

  it("allows back-to-back bookings (end equals start)", () => {
    const slots = generateSlots({
      windows: day(540, 660),
      durationMin: 30,
      bufferMin: 0,
      busy: [{ start: 600, end: 630 }],
    });
    expect(slots).toContain(570);
    expect(slots).toContain(630);
  });

  it("keeps the buffer clear before the next booking", () => {
    const slots = generateSlots({
      windows: day(540, 660),
      durationMin: 30,
      bufferMin: 10,
      busy: [{ start: 600, end: 630 }],
    });
    expect(slots).not.toContain(570); // 570 + 30 + 10 = 610 overlaps 600
    expect(slots).toContain(555);
  });

  it("hides slots before notBefore", () => {
    const slots = generateSlots({
      windows: day(540, 660),
      durationMin: 30,
      bufferMin: 0,
      busy: [],
      notBefore: 600,
    });
    expect(slots[0]).toBe(600);
  });

  it("returns nothing for a closed day or a bad duration", () => {
    expect(generateSlots({ windows: [], durationMin: 30, bufferMin: 0, busy: [] })).toEqual([]);
    expect(generateSlots({ windows: day(540, 600), durationMin: 0, bufferMin: 0, busy: [] })).toEqual([]);
  });

  it("handles split windows (lunch break)", () => {
    const slots = generateSlots({
      windows: [
        { start: 540, end: 600 },
        { start: 660, end: 720 },
      ],
      durationMin: 60,
      bufferMin: 0,
      busy: [],
    });
    expect(slots).toEqual([540, 660]);
  });
});

describe("overlaps", () => {
  it("treats touching intervals as free", () => {
    expect(overlaps({ start: 0, end: 30 }, { start: 30, end: 60 })).toBe(false);
    expect(overlaps({ start: 0, end: 31 }, { start: 30, end: 60 })).toBe(true);
  });
});

describe("windowsFor", () => {
  it("returns nothing on a closed date", () => {
    expect(windowsFor(northline, northline.staff[0], "2026-12-25")).toEqual([]);
  });

  it("returns nothing on a day the shop is closed (Monday)", () => {
    expect(windowsFor(northline, northline.staff[0], "2026-10-19")).toEqual([]);
  });

  it("uses personal hours, clipped to shop hours", () => {
    const priya = northline.staff.find((s) => s.id === "priya")!;
    // Wednesday 2026-10-21: Priya 11-19, shop 9-19
    expect(windowsFor(northline, priya, "2026-10-21")).toEqual([{ start: 660, end: 1140 }]);
    // Tuesday: Priya has no hours
    expect(windowsFor(northline, priya, "2026-10-20")).toEqual([]);
  });
});

describe("slotsForService", () => {
  it("offers only barbers who do the service", () => {
    const slots = slotsForService({
      site: northline,
      serviceId: "shave",
      staffId: "any",
      date: "2026-10-20",
      busyByStaff: {},
    });
    expect(slots.length).toBeGreaterThan(0);
    for (const s of slots) expect(s.staffIds).toEqual(["jon"]);
  });

  it("merges barbers for 'any' and keeps slots sorted", () => {
    const slots = slotsForService({
      site: northline,
      serviceId: "cut",
      staffId: "any",
      date: "2026-10-23", // Friday: all three work
      busyByStaff: {},
    });
    const starts = slots.map((s) => s.start);
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    expect(slots.find((s) => s.start === 720)?.staffIds.sort()).toEqual(["jon", "marcus", "priya"]);
  });

  it("returns nothing for an unknown service", () => {
    expect(
      slotsForService({ site: northline, serviceId: "nope", staffId: "any", date: "2026-10-23", busyByStaff: {} }),
    ).toEqual([]);
  });
});
