import { describe, expect, it } from "vitest";
import { currentSeason } from "./season";

describe("currentSeason (America/Edmonton)", () => {
  it("is christmas from Dec 1 to Jan 6", () => {
    expect(currentSeason(new Date("2026-12-01T12:00:00Z"))).toBe("christmas");
    expect(currentSeason(new Date("2026-12-25T12:00:00Z"))).toBe("christmas");
    expect(currentSeason(new Date("2027-01-06T12:00:00Z"))).toBe("christmas");
  });
  it("is off outside the window", () => {
    expect(currentSeason(new Date("2026-11-30T12:00:00Z"))).toBeNull();
    expect(currentSeason(new Date("2027-01-07T12:00:00Z"))).toBeNull();
    expect(currentSeason(new Date("2026-07-01T12:00:00Z"))).toBeNull();
  });
  it("uses the Alberta calendar day, not UTC", () => {
    // 2026-12-01 03:00 UTC is still Nov 30, 20:00 in Edmonton.
    expect(currentSeason(new Date("2026-12-01T03:00:00Z"))).toBeNull();
    // 2027-01-07 05:00 UTC is Jan 6, 22:00 in Edmonton.
    expect(currentSeason(new Date("2027-01-07T05:00:00Z"))).toBe("christmas");
  });
});
