import { describe, expect, it } from "vitest";
import { contrast, readableAccent, textOn } from "./contrast";

describe("contrast helpers", () => {
  it("measures known pairs", () => {
    expect(contrast("#ffffff", "#000000")).toBeCloseTo(21, 0);
    expect(contrast("#ff4d5e", "#ffffff")).toBeCloseTo(3.24, 1);
  });

  it("picks dark text on bright fills and white on deep ones", () => {
    expect(textOn("#f97316")).not.toBe("#ffffff");
    expect(textOn("#0f766e")).toBe("#ffffff");
  });

  it("keeps an accent that already passes", () => {
    expect(readableAccent("#0f766e", ["#ffffff"])).toBe("#0f766e");
  });

  it("darkens a light accent until it reads on every background", () => {
    const out = readableAccent("#e2622b", ["#ffffff", "#fff4ea"]);
    expect(contrast(out, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(out, "#fff4ea")).toBeGreaterThanOrEqual(4.5);
  });
});
