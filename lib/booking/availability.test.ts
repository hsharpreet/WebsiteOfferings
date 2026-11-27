import { describe, expect, it } from "vitest";
import {
  availabilityDays,
  bookingToBusy,
  resolveSlot,
  slotStepFor,
} from "@/lib/booking/availability";
import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/** 2026-11-03 is a Tuesday (weekday 2). Open 9:00 to 18:00. */
const TUE = "2026-11-03";

function shop(over: Partial<TenantSite> = {}): TenantSite {
  return {
    slug: "fit-test",
    name: "Fit Test",
    wordmark: "Fit",
    kind: "barbershop",
    timezone: "America/Edmonton",
    theme: "glass",
    isDemo: false,
    hours: [{ weekday: 2, open: h(9), close: h(18) }],
    closedDates: [],
    services: [
      { id: "s15", name: "Line-up", durationMin: 15, bufferMin: 0, priceCents: 1500 },
      { id: "s30", name: "Shave", durationMin: 30, bufferMin: 0, priceCents: 3000 },
      { id: "s45", name: "Fade", durationMin: 45, bufferMin: 0, priceCents: 4000 },
      { id: "s60", name: "Fade + beard", durationMin: 60, bufferMin: 5, priceCents: 5500 },
    ],
    staff: [
      { id: "a", name: "Ana", role: "Barber", serviceIds: ["s15", "s30", "s45", "s60"] },
      { id: "b", name: "Ben", role: "Barber", serviceIds: ["s15", "s30", "s45", "s60"] },
    ],
    content: {
      version: 1,
      hero: { headline: "", subheadline: "", ctaLabel: "" },
      about: { body: "" },
      reviews: { items: [] },
      faq: { items: [] },
      contact: { address: "", phone: "", mapQuery: "" },
    },
    ...over,
  };
}

const startsOf = (site: TenantSite, serviceId: string, busy: Record<string, { start: number; end: number }[]>) =>
  availabilityDays({
    site,
    serviceId,
    staffId: "a",
    today: TUE,
    nowMinutes: 0,
    busyFor: (d) => (d === TUE ? busy : {}),
    daysAhead: 1,
    leadMin: 0,
  })[0].slots.map((s) => s.start);

describe("slotStepFor", () => {
  it("defaults to 15 and ignores values that are not allowed", () => {
    expect(slotStepFor({})).toBe(15);
    expect(slotStepFor({ slotStepMin: 30 })).toBe(30);
    expect(slotStepFor({ slotStepMin: 7 })).toBe(15);
    expect(slotStepFor({ slotStepMin: 0 })).toBe(15);
  });
});

describe("bookingToBusy", () => {
  it("blocks the service length plus its buffer", () => {
    expect(bookingToBusy({ startMin: h(17), durationMin: 45, bufferMin: 5 })).toEqual({ start: 1020, end: 1070 });
  });
});

describe("mixed service lengths fit the grid", () => {
  // The owner's case: a 45-minute booking at 5:00 pm blocks until 5:45 pm.
  const busy = { a: [bookingToBusy({ startMin: h(17), durationMin: 45, bufferMin: 0 })] };

  it("15-minute grid: the next free start after a 5:00 45-minute booking is 5:45", () => {
    const site = shop();
    const starts = startsOf(site, "s15", busy);
    expect(starts).not.toContain(h(17));
    expect(starts).not.toContain(h(17, 15));
    expect(starts).not.toContain(h(17, 30));
    expect(starts).toContain(h(17, 45));
  });

  it("30-minute grid: the next free start is 6:00, not 5:45", () => {
    const site = shop({ slotStepMin: 30 });
    const starts = startsOf(site, "s15", busy);
    expect(starts).not.toContain(h(17, 45));
    expect(starts).not.toContain(h(17, 30));
    expect(starts).toContain(h(16, 30)); // a 15-min line-up fits before 5:00
    expect(starts).not.toContain(h(18)); // 6:00 is closing: nothing starts then
  });

  it("a 45-minute service before a booking only shows starts that end by the booking", () => {
    const site = shop();
    const starts = startsOf(site, "s45", busy);
    expect(starts).toContain(h(16, 15)); // 4:15 to 5:00, back to back
    expect(starts).not.toContain(h(16, 30)); // would run to 5:15
    expect(starts).not.toContain(h(17, 45)); // 5:45 to 6:30 is past closing, so it must not show
  });

  it("never offers a start whose service runs past closing", () => {
    const site = shop();
    const starts = startsOf(site, "s45", {});
    expect(Math.max(...starts)).toBe(h(17, 15)); // 5:15 + 45 = 6:00 closing
    const sixty = startsOf(site, "s60", {});
    expect(Math.max(...sixty)).toBe(h(17)); // 5:00 + 60 = 6:00
  });

  it("keeps the buffer clear before the next booking", () => {
    const site = shop();
    const next = { a: [bookingToBusy({ startMin: h(10), durationMin: 30, bufferMin: 0 })] };
    const starts = startsOf(site, "s60", next); // 60 + 5 buffer
    expect(starts).not.toContain(h(9)); // 9:00 to 10:05 overlaps the 10:00 booking
    expect(starts).toContain(h(10, 30));
  });

  it("all four lengths (15/30/45/60) have a first start at opening on an empty day", () => {
    const site = shop();
    for (const id of ["s15", "s30", "s45", "s60"]) {
      expect(startsOf(site, id, {})[0]).toBe(h(9));
    }
  });
});

describe("any staff and day rules", () => {
  it("'any' lists a start when at least one person is free", () => {
    const site = shop();
    const busy = { a: [{ start: h(9), end: h(12) }] }; // Ana busy, Ben free
    const days = availabilityDays({
      site,
      serviceId: "s30",
      staffId: "any",
      today: TUE,
      nowMinutes: 0,
      busyFor: () => busy,
      daysAhead: 1,
      leadMin: 0,
    });
    const nine = days[0].slots.find((s) => s.start === h(9));
    expect(nine?.staffIds).toEqual(["b"]);
  });

  it("applies the same-day lead time only to today", () => {
    const site = shop();
    const days = availabilityDays({
      site,
      serviceId: "s30",
      staffId: "a",
      today: TUE,
      nowMinutes: h(10),
      busyFor: () => ({}),
      daysAhead: 8,
      leadMin: 30,
    });
    expect(days[0].isToday).toBe(true);
    expect(days[0].slots[0].start).toBe(h(10, 30));
    expect(days[7].date).toBe("2026-11-10");
    expect(days[7].slots[0].start).toBe(h(9)); // next Tuesday: no lead time
  });

  it("closed dates and non-working days have no slots", () => {
    const site = shop({ closedDates: ["2026-11-10"] });
    const days = availabilityDays({
      site,
      serviceId: "s30",
      staffId: "a",
      today: TUE,
      nowMinutes: 0,
      busyFor: () => ({}),
      daysAhead: 8,
      leadMin: 0,
    });
    expect(days[1].slots).toEqual([]); // Wednesday, shop closed
    expect(days[7].slots).toEqual([]); // closed date
  });
});

describe("resolveSlot (the server check before a save)", () => {
  const site = shop();
  const busy = { a: [bookingToBusy({ startMin: h(17), durationMin: 45, bufferMin: 0 })] };

  it("returns the person for a start that is still free", () => {
    expect(resolveSlot({ site, serviceId: "s15", staffId: "a", date: TUE, startMin: h(17, 45), busyByStaff: busy })).toBe("a");
  });

  it("returns null for a taken start, an off-grid start or a start after closing", () => {
    const base = { site, serviceId: "s30", staffId: "a", date: TUE, busyByStaff: busy };
    expect(resolveSlot({ ...base, startMin: h(17, 15) })).toBeNull();
    expect(resolveSlot({ ...base, startMin: h(10, 7) })).toBeNull();
    expect(resolveSlot({ ...base, startMin: h(18) })).toBeNull();
  });

  it("'any' falls through to the free person", () => {
    expect(resolveSlot({ site, serviceId: "s30", staffId: "any", date: TUE, startMin: h(17), busyByStaff: busy })).toBe("b");
  });
});
