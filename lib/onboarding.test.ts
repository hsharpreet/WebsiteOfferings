import { describe, expect, it } from "vitest";
import { parseBusinessTypeSeed } from "@/lib/onboarding";

describe("parseBusinessTypeSeed", () => {
  it("returns 'other' for missing input", () => {
    expect(parseBusinessTypeSeed(null)).toBe("other");
    expect(parseBusinessTypeSeed("")).toBe("other");
  });

  it("returns 'other' for malformed JSON", () => {
    expect(parseBusinessTypeSeed("{nope")).toBe("other");
  });

  it("returns 'other' for a non-object or empty business type", () => {
    expect(parseBusinessTypeSeed("42")).toBe("other");
    expect(parseBusinessTypeSeed(JSON.stringify({ businessType: "" }))).toBe("other");
    expect(parseBusinessTypeSeed(JSON.stringify({ businessType: 5 }))).toBe("other");
  });

  it("returns the stored business type when present", () => {
    expect(parseBusinessTypeSeed(JSON.stringify({ businessType: "barbershop" }))).toBe("barbershop");
    expect(parseBusinessTypeSeed(JSON.stringify({ businessType: "nail_studio" }))).toBe("nail_studio");
  });
});
