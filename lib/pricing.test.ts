import { describe, expect, it } from "vitest";
import { AI_RECEPTIONIST, computeQuote, EXTRAS, FIRST_MONTH, isChristmasCode, launchPrice, oneMonthAfter, PRICING } from "@/lib/pricing";

describe("isChristmasCode", () => {
  it("matches regardless of case and surrounding space", () => {
    expect(isChristmasCode("CHRISTMAS")).toBe(true);
    expect(isChristmasCode("  christmas ")).toBe(true);
    expect(isChristmasCode("Christmas")).toBe(true);
  });
  it("stops at 11:59 pm Alberta time on 31 December 2026", () => {
    expect(isChristmasCode("CHRISTMAS", Date.UTC(2027, 0, 1, 5, 59))).toBe(true);
    expect(isChristmasCode("CHRISTMAS", Date.UTC(2027, 0, 1, 6, 0))).toBe(false);
  });
  it("rejects anything else", () => {
    expect(isChristmasCode("")).toBe(false);
    expect(isChristmasCode("XMAS")).toBe(false);
  });
});

describe("launchPrice", () => {
  it("is 60% off, rounded to the cent the way Stripe rounds a percentage coupon", () => {
    expect(launchPrice(49.99)).toBe(20);
    expect(launchPrice(99.99)).toBe(40);
    expect(launchPrice(249.99)).toBe(100);
    expect(launchPrice(224.99)).toBe(90);
    expect(launchPrice(150)).toBe(60);
    expect(launchPrice(4.99)).toBe(2);
  });
});

describe("first-month fees (ADR 0020)", () => {
  it("are the setup plus the first month", () => {
    expect(FIRST_MONTH.basic).toBe(199.99);
    expect(FIRST_MONTH.basicLaunch).toBe(80);
    expect(FIRST_MONTH.booking).toBe(299.99);
    expect(FIRST_MONTH.bookingLaunch).toBe(120);
    expect(AI_RECEPTIONIST.setupFee + AI_RECEPTIONIST.regularMonthly).toBe(AI_RECEPTIONIST.firstMonth);
    expect(AI_RECEPTIONIST.firstMonthLaunch).toBe(200);
  });
});

describe("computeQuote", () => {
  it("without a code: today is the first-month fee, then the regular monthly", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "" });
    expect(q.codeApplied).toBe(false);
    expect(q.todayPayable).toBe(299.99);
    expect(q.dueNowPayable).toBe(200);
    expect(q.monthlyPayable).toBe(99.99);
  });

  it("with CHRISTMAS, takes 60% off the first-month fee and the monthly", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.codeApplied).toBe(true);
    expect(q.todayPayable).toBe(120);
    expect(q.monthlyPayable).toBe(PRICING.monthlyLaunch); // 40
    expect(q.todayRegular).toBe(299.99);
    expect(q.monthlyRegular).toBe(PRICING.monthlyRegular);
  });

  it("with a website, the AI monthly is 10% lower, then 60% off with the code", () => {
    const q = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(40 + 90);
    expect(q.monthlyLater).toBe(99.99 + 224.99);
    const noCode = computeQuote({ addons: ["ai_receptionist"], delivery: "standard", code: "" });
    expect(noCode.monthlyPayable).toBe(324.98);
    expect(noCode.todayPayable).toBe(200 + 250 + 324.98);
  });

  it("adds the priority fee to today and discounts it with the code", () => {
    const q = computeQuote({ addons: [], delivery: "priority", code: "CHRISTMAS" });
    expect(q.dueNowPayable).toBe(80 + 99.6);
    const full = computeQuote({ addons: [], delivery: "priority", code: "" });
    expect(full.dueNowPayable).toBe(200 + 249);
  });

  it("charges nothing for the AI receptionist unless it is chosen", () => {
    const q = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyLines).toHaveLength(1);
    expect(q.dueNowLines).toHaveLength(1);
  });

  it("adds the managed domain at $4.99/mo, $2.00 with the code", () => {
    const q = computeQuote({ addons: [], delivery: "standard", domain: "managed", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(40 + EXTRAS.managedDomainLaunch);
    const own = computeQuote({ addons: [], delivery: "standard", domain: "own", code: "CHRISTMAS" });
    expect(own.monthlyPayable).toBe(PRICING.monthlyLaunch);
  });
});

describe("computeQuote — AI receptionist on its own", () => {
  it("first month $499.99, then $249.99; $200 and $100 with CHRISTMAS", () => {
    expect(computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: "" }).todayPayable).toBe(499.99);
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: "CHRISTMAS" });
    expect(q.todayPayable).toBe(200);
    expect(q.monthlyPayable).toBe(100);
    expect(q.monthlyLater).toBe(249.99);
  });

  it("has no website lines, and ignores priority / domain choices", () => {
    const q = computeQuote({ plan: "ai_only", addons: [], delivery: "priority", domain: "managed", code: "" });
    const labels = [...q.dueNowLines, ...q.monthlyLines].map((l) => l.label);
    expect(labels.some((l) => l.startsWith("Business website"))).toBe(false);
    expect(labels.some((l) => l.startsWith("Priority"))).toBe(false);
    expect(labels.some((l) => l.startsWith(".ca domain"))).toBe(false);
  });

  it("adds the Premium AI model at full price on top of the discounted plan", () => {
    const q = computeQuote({ plan: "ai_only", addons: ["ai_premium"], delivery: "standard", code: "CHRISTMAS" });
    expect(q.monthlyPayable).toBe(100 + 49);
  });

  it("ignores ai_premium when no AI receptionist is chosen", () => {
    const q = computeQuote({ addons: ["ai_premium"], delivery: "standard", code: "" });
    expect(q.monthlyLines.some((l) => l.label.startsWith("Premium"))).toBe(false);
  });
});

describe("computeQuote: the Business website without booking", () => {
  it("first month $199.99, then $49.99; $80 and $20 with CHRISTMAS", () => {
    const regular = computeQuote({ plan: "website_basic", addons: [], delivery: "standard", code: "" });
    expect(regular.todayPayable).toBe(199.99);
    expect(regular.monthlyPayable).toBe(49.99);
    const offer = computeQuote({ plan: "website_basic", addons: [], delivery: "standard", code: "christmas" });
    expect(offer.todayPayable).toBe(80);
    expect(offer.monthlyPayable).toBe(20);
    expect(offer.monthlyLater).toBe(49.99);
  });
});

describe("animated design upgrade", () => {
  it("adds $9.99 a month on either website plan, from the first month; $4 with CHRISTMAS", () => {
    const basic = computeQuote({ plan: "website_basic", addons: ["animated"], delivery: "standard", code: "CHRISTMAS" });
    expect(basic.monthlyPayable).toBeCloseTo(24, 2);
    expect(EXTRAS.animatedLaunch).toBe(4);
    expect(basic.todayPayable).toBeCloseTo(84, 2);
    expect(computeQuote({ plan: "website_basic", addons: ["animated"], delivery: "standard", code: "" }).todayPayable).toBe(209.98);
  });
  it("is ignored on the AI receptionist alone", () => {
    const q = computeQuote({ plan: "ai_only", addons: ["animated"], delivery: "standard", code: "" });
    expect(q.monthlyLines.some((l) => l.label === "Animated design")).toBe(false);
  });
});

describe("oneMonthAfter", () => {
  it("is the same day next month, clamped to the month's end", () => {
    expect(oneMonthAfter(new Date(2026, 10, 17)).getDate()).toBe(17);
    expect(oneMonthAfter(new Date(2026, 10, 17)).getMonth()).toBe(11);
    const jan31 = oneMonthAfter(new Date(2027, 0, 31));
    expect([jan31.getMonth(), jan31.getDate()]).toEqual([1, 28]);
    const dec = oneMonthAfter(new Date(2026, 11, 20));
    expect([dec.getFullYear(), dec.getMonth()]).toEqual([2027, 0]);
  });
});
