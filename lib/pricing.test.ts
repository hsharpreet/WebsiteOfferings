import { describe, expect, it } from "vitest";
import { AI_RECEPTIONIST, computeQuote, EXTRAS, isChristmasCode, launchPrice, PRICING } from "@/lib/pricing";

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

describe("launchPrice", () => {
  it("is 60% off, rounded to the cent the way Stripe rounds a percentage coupon", () => {
    expect(launchPrice(299)).toBe(119.6);
    expect(launchPrice(99)).toBe(39.6);
    expect(launchPrice(249)).toBe(99.6);
    expect(launchPrice(24.99)).toBe(10); // 9.996 rounds up to $10.00
  });
});

describe("computeQuote", () => {
  it("without a code, charges the regular rate", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "" });
    expect(q.codeApplied).toBe(false);
    expect(q.dueNowPayable).toBe(299);
    expect(q.monthlyPayable).toBe(99);
  });

  it("with CHRISTMAS, takes 60% off the setup and the monthly", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.codeApplied).toBe(true);
    expect(q.dueNowPayable).toBe(PRICING.setupLaunch); // 119.60
    expect(q.monthlyPayable).toBe(PRICING.monthlyLaunch); // 39.60
    // the regular price is still shown for the strike-through
    expect(q.dueNowRegular).toBe(PRICING.setupRegular);
    expect(q.monthlyRegular).toBe(PRICING.monthlyRegular);
  });

  it("discounts the AI receptionist and its setup 60% as well", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyRegular).toBe(99 + 249);
    expect(q.monthlyPayable).toBe(39.6 + 99.6);
    expect(q.dueNowRegular).toBe(299 + 299);
    expect(q.dueNowPayable).toBe(119.6 + 119.6);
  });

  it("charges the AI setup fee with a website when no code is used", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "" });
    const setup = q.dueNowLines.find((l) => l.label.startsWith("AI receptionist setup"));
    expect(setup?.payable).toBe(AI_RECEPTIONIST.setupFee);
    expect(q.dueNowPayable).toBe(598);
  });

  it("adds the priority fee to due-now and discounts it with the code", () => {
    const q = computeQuote({ addons: [], delivery: "priority", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(119.6 + 99.6);
    const priorityLine = q.dueNowLines.find((l) => l.label.startsWith("Priority"));
    expect(priorityLine?.regular).toBe(PRICING.priorityFee);
    expect(priorityLine?.payable).toBe(PRICING.priorityLaunch);
    const full = computeQuote({ addons: [], delivery: "priority", code: "" });
    expect(full.dueNowPayable).toBe(299 + 249);
  });

  it("charges nothing for the AI receptionist unless it is chosen", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyLines.map((l) => l.label)).toEqual(["Website monthly"]);
    expect(q.dueNowLines.map((l) => l.label)).toEqual(["Website setup"]);
  });

  it("adds the managed domain at $24.99/mo, $10 with the code", () => {
    const q = computeQuote({ addons: [], delivery: "standard", domain: "managed", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(39.6 + EXTRAS.managedDomainLaunch); // 49.60
    const regular = computeQuote({ addons: [], delivery: "standard", domain: "managed", code: "" });
    expect(regular.monthlyPayable).toBe(99 + 24.99);
    const own = computeQuote({ addons: [], delivery: "standard", domain: "own", code: "CHRISTMAS" });
    expect(own.monthlyPayable).toBe(PRICING.monthlyLaunch); // connecting your own domain is free
  });
});

describe("computeQuote — AI receptionist on its own", () => {
  it("costs the same as with a website: 60% off the monthly and the setup with CHRISTMAS", () => {
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(AI_RECEPTIONIST.launchMonthly); // 99.60
    expect(q.monthlyRegular).toBe(AI_RECEPTIONIST.regularMonthly); // 249
    expect(q.dueNowPayable).toBe(AI_RECEPTIONIST.setupLaunch); // 119.60
  });

  it("has no website lines, and ignores priority / domain choices", () => {
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "priority", domain: "managed", code: "" });
    const labels = [...q.dueNowLines, ...q.monthlyLines].map((l) => l.label);
    expect(labels.some((l) => l.startsWith("Website"))).toBe(false);
    expect(labels.some((l) => l.startsWith("Priority"))).toBe(false);
    expect(labels.some((l) => l.startsWith(".ca domain"))).toBe(false);
    expect(q.monthlyPayable).toBe(AI_RECEPTIONIST.regularMonthly); // no code → regular
    expect(q.dueNowPayable).toBe(AI_RECEPTIONIST.setupFee);
  });

  it("adds the Premium AI model at full price on top of the discounted plan", () => {
    const q = computeQuote({ plan: "ai_only", addons: ["ai_premium"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(99.6 + 49);
  });

  it("ignores ai_premium when no AI receptionist is chosen", () => {
    const q = computeQuote({ addons: ["ai_premium"], delivery: "standard", code: "" });
    expect(q.monthlyLines.some((l) => l.label.startsWith("Premium"))).toBe(false);
  });
});
