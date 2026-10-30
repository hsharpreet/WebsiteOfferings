import { describe, expect, it } from "vitest";
import { AI_RECEPTIONIST, computeQuote, EXTRAS, isChristmasCode, PRICING } from "@/lib/pricing";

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

  it("discounts the AI receptionist 60% with a website: $250 → $99", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyRegular).toBe(125 + 250);
    expect(q.monthlyPayable).toBe(50 + 99);
  });

  it("adds the priority fee to due-now and never discounts it", () => {
    const q = computeQuote({ addons: [], delivery: "priority", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch + PRICING.priorityFee); // 199 + 99
    const priorityLine = q.dueNowLines.find((l) => l.label.startsWith("Priority"));
    expect(priorityLine?.regular).toBe(PRICING.priorityFee);
    expect(priorityLine?.payable).toBe(PRICING.priorityFee);
  });

  it("waives the AI setup fee with a website but still shows it struck through", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch); // AI setup is $0 with a website
    expect(q.dueNowRegular).toBe(PRICING.setupRegular + AI_RECEPTIONIST.setupFee);
    const setup = q.dueNowLines.find((l) => l.label.startsWith("AI receptionist setup"));
    expect(setup?.payable).toBe(0);
  });

  it("charges nothing for the AI receptionist unless it is chosen", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyLines.map((l) => l.label)).toEqual(["Website monthly"]);
    expect(q.dueNowLines.map((l) => l.label)).toEqual(["Website setup"]);
  });

  it("adds the managed domain at $10/mo, never discounted", () => {
    const q = computeQuote({ addons: [], delivery: "standard", domain: "managed", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(PRICING.monthlyLaunch + EXTRAS.managedDomainMonthly);
    const own = computeQuote({ addons: [], delivery: "standard", domain: "own", code: "CHRISTMAS" });
    expect(own.monthlyPayable).toBe(PRICING.monthlyLaunch); // connecting your own domain is free
  });
});

describe("computeQuote — AI receptionist on its own", () => {
  it("is 50% off with CHRISTMAS ($250 → $125) and charges the $99 setup", () => {
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(AI_RECEPTIONIST.launchAlone); // 125
    expect(q.monthlyRegular).toBe(AI_RECEPTIONIST.regularMonthly); // 250
    expect(q.dueNowPayable).toBe(AI_RECEPTIONIST.setupFee); // 99, not waived without a website
  });

  it("has no website lines, and ignores priority / domain choices", () => {
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "priority", domain: "managed", code: "" });
    const labels = [...q.dueNowLines, ...q.monthlyLines].map((l) => l.label);
    expect(labels.some((l) => l.startsWith("Website"))).toBe(false);
    expect(labels.some((l) => l.startsWith("Priority"))).toBe(false);
    expect(labels.some((l) => l.startsWith("Domain"))).toBe(false);
    expect(q.monthlyPayable).toBe(AI_RECEPTIONIST.regularMonthly); // no code → regular
  });

  it("adds Premium AI at full price on top of the discounted plan", () => {
    const q = computeQuote({ plan: "ai_only", addons: ["ai_premium"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(AI_RECEPTIONIST.launchAlone + AI_RECEPTIONIST.premiumMonthly); // 125 + 50
  });

  it("ignores ai_premium when no AI receptionist is chosen", () => {
    const q = computeQuote({ addons: ["ai_premium"], delivery: "standard", code: "" });
    expect(q.monthlyLines.some((l) => l.label.startsWith("Premium"))).toBe(false);
  });
});
