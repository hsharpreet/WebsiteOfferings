import { describe, expect, it } from "vitest";
import { computeQuote, isChristmasCode, PRICING } from "@/lib/pricing";

describe("isChristmasCode", () => {
  it("matches regardless of case and surrounding space", () => {
    expect(isChristmasCode("CHRISTMAS")).toBe(true);
    expect(isChristmasCode("  christmas ")).toBe(true);
    expect(isChristmasCode("Christmas")).toBe(true);
  });
  it("rejects anything else", () => {
    expect(isChristmasCode("")).toBe(false);
    expect(isChristmasCode("XMAS")).toBe(false);
  });
});

describe("computeQuote", () => {
  it("without a code, charges the regular rate", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "" });
    expect(q.codeApplied).toBe(false);
    expect(q.dueNowPayable).toBe(PRICING.setupRegular); // 499
    expect(q.monthlyPayable).toBe(PRICING.monthlyRegular); // 125
  });

  it("with CHRISTMAS, charges the launch rate on the core package", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.codeApplied).toBe(true);
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch); // 199
    expect(q.monthlyPayable).toBe(PRICING.monthlyLaunch); // 50
    // the regular price is still shown for the strike-through
    expect(q.dueNowRegular).toBe(PRICING.setupRegular);
    expect(q.monthlyRegular).toBe(PRICING.monthlyRegular);
  });

  it("discounts the AI receptionist add-on too", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyRegular).toBe(125 + 247.5);
    expect(q.monthlyPayable).toBe(50 + 99);
  });

  it("adds the priority fee to due-now and never discounts it", () => {
    const q = computeQuote({ addons: [], delivery: "priority", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch + PRICING.priorityFee); // 199 + 99
    const priorityLine = q.dueNowLines.find((l) => l.label.startsWith("Priority"));
    expect(priorityLine?.regular).toBe(PRICING.priorityFee);
    expect(priorityLine?.payable).toBe(PRICING.priorityFee);
  });

  it("keeps the AI add-on out of the one-time total", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch); // AI is recurring only
  });
});
