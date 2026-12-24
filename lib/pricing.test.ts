import { describe, expect, it } from "vitest";
import {
  ALL_PROMO_WORDS,
  INTERNAL_PLANS,
  PLAN_NAMES,
  publicInternalPlanKeys,
  AI_BOOKING,
  AI_RECEPTIONIST,
  AI_TILE,
  BUNDLE_SETUP,
  CANCEL,
  CHRISTMAS_CAP,
  CHRISTMAS_ENDS_MS,
  CHRISTMAS_PREPAID_MONTHS,
  christmasCodeEnded,
  christmasPromoVisible,
  clampTeamMembers,
  COUPON_ENDS_MS,
  COUPON_ZONE,
  computeQuote,
  couponOpen,
  CUSTOM_PRICING_TEXT,
  PACKS,
  EXTRAS,
  FIRST_MONTH,
  firstMonthlyCharge,
  isChristmasCode,
  launchPrice,
  matchPromoCodeWord,
  MONTHLY_PROMO,
  monthlyPromoPrice,
  PROMO_CODES,
  PROMO_END_TEXT,
  PROMO_OFFERS,
  resolvePromoCode,
  zonedLocalToUtcMs,
  money,
  monthsAfter,
  oneMonthAfter,
  PREPAID_YEAR,
  PRICING,
  quoteProducts,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
  type QuoteInput,
} from "@/lib/pricing";

/** A time while the offer runs, so the tests do not depend on today's date. */
const DURING = Date.UTC(2026, 10, 20);
const q = (input: Partial<QuoteInput>) => computeQuote({ addons: [], delivery: "standard", code: "", now: DURING, ...input });
const xmas = (input: Partial<QuoteInput>) => q({ code: "CHRISTMAS", ...input });

const edmonton = (local: string) => zonedLocalToUtcMs(local, COUPON_ZONE);

describe("isChristmasCode and two Christmas codes (WEB-114 / D-024)", () => {
  it("matches CHRISTMAS50, CHRISTMAS60, and legacy CHRISTMAS regardless of case and surrounding space", () => {
    expect(isChristmasCode("CHRISTMAS", DURING)).toBe(true);
    expect(isChristmasCode("  christmas ", DURING)).toBe(true);
    expect(isChristmasCode("Christmas", DURING)).toBe(true);
    expect(isChristmasCode("CHRISTMAS50", DURING)).toBe(true);
    expect(isChristmasCode("  christmas50 ", DURING)).toBe(true);
    expect(isChristmasCode("CHRISTMAS60", DURING)).toBe(true);
    expect(isChristmasCode("christmas60", DURING)).toBe(true);
    expect(resolvePromoCode("christmas50", DURING)).toEqual(PROMO_OFFERS[PROMO_CODES.monthly]);
    expect(resolvePromoCode("christmas60", DURING)).toEqual(PROMO_OFFERS[PROMO_CODES.prepaid]);
    expect(resolvePromoCode("christmas", DURING)).toEqual(PROMO_OFFERS[PROMO_CODES.prepaid]);
    expect(matchPromoCodeWord("CHRISTMAS50")?.prepaid).toBe(false);
    expect(matchPromoCodeWord("CHRISTMAS60")?.prepaid).toBe(true);
  });
  it("accepts 31 Jan 2027 23:59:59 Edmonton and rejects 1 Feb 2027 00:00:00 Edmonton for all codes", () => {
    const lastSecond = edmonton("2027-01-31T23:59:59");
    const feb1 = edmonton("2027-02-01T00:00:00");
    expect(COUPON_ENDS_MS).toBe(feb1);
    expect(CHRISTMAS_ENDS_MS).toBe(COUPON_ENDS_MS);
    expect(feb1 - lastSecond).toBe(1000);
    for (const word of ["CHRISTMAS", "CHRISTMAS50", "CHRISTMAS60"]) {
      // The old end (31 Dec 2026) no longer stops the codes.
      expect(isChristmasCode(word, edmonton("2027-01-01T00:00:00"))).toBe(true);
      expect(isChristmasCode(word, lastSecond)).toBe(true);
      expect(isChristmasCode(word.toLowerCase(), feb1)).toBe(false);
      expect(christmasCodeEnded(word, lastSecond)).toBe(false);
      expect(christmasCodeEnded(`  ${word.toLowerCase()} `, feb1)).toBe(true);
    }
    expect(christmasCodeEnded("XMAS", feb1)).toBe(false);
    expect(christmasPromoVisible(lastSecond)).toBe(true);
    expect(christmasPromoVisible(feb1)).toBe(false);
  });
  it("writes the same end date in EN, FR and ES copy as the instant it enforces", () => {
    const written = (ms: number, locale: string) =>
      new Intl.DateTimeFormat(locale, { timeZone: COUPON_ZONE, day: "numeric", month: "long", year: "numeric" }).format(ms);
    expect(PROMO_END_TEXT.en.full).toBe(written(COUPON_ENDS_MS - 1000, "en-GB"));
    expect(PROMO_END_TEXT.fr.full).toBe(written(COUPON_ENDS_MS - 1000, "fr-CA"));
    expect(PROMO_END_TEXT.es.full).toBe(written(COUPON_ENDS_MS - 1000, "es-ES"));
    expect(PROMO_END_TEXT.en.rises).toBe(written(COUPON_ENDS_MS, "en-US"));
    expect(EXTRAS.promoEnds).toBe(PROMO_END_TEXT.en.full);
  });
  it("lets a later coupon reuse the same end instant", () => {
    expect(couponOpen(COUPON_ENDS_MS, edmonton("2027-01-31T23:59:59"))).toBe(true);
    expect(couponOpen(COUPON_ENDS_MS, COUPON_ENDS_MS)).toBe(false);
  });
  it("caps CHRISTMAS at the first 100 businesses (D-013)", () => {
    expect(CHRISTMAS_CAP).toBe(100);
  });
  it("rejects anything else", () => {
    expect(isChristmasCode("", DURING)).toBe(false);
    expect(isChristmasCode("XMAS", DURING)).toBe(false);
  });
});

describe("renamed promo codes 50NY2027 / 60NY2027 and hidden legacy aliases (ADR 0036)", () => {
  const lastSecond = edmonton("2027-01-31T23:59:59");
  const feb1 = edmonton("2027-02-01T00:00:00");

  it("has the canonical words", () => {
    expect(PROMO_CODES.monthly).toBe("50NY2027");
    expect(PROMO_CODES.prepaid).toBe("60NY2027");
  });
  it("accepts the new codes in any case and with surrounding spaces", () => {
    for (const w of ["50NY2027", "50ny2027", "  50Ny2027 ", "60NY2027", "60ny2027", "  60nY2027  "]) {
      expect(isChristmasCode(w, DURING), w).toBe(true);
    }
    expect(resolvePromoCode(" 50ny2027 ", DURING)).toEqual(PROMO_OFFERS[PROMO_CODES.monthly]);
    expect(resolvePromoCode(" 60ny2027 ", DURING)).toEqual(PROMO_OFFERS[PROMO_CODES.prepaid]);
  });
  it("maps legacy CHRISTMAS50 to the 50% monthly offer, and CHRISTMAS60 / CHRISTMAS to the 60% prepaid offer", () => {
    expect(matchPromoCodeWord("CHRISTMAS50")).toEqual(PROMO_OFFERS[PROMO_CODES.monthly]);
    expect(matchPromoCodeWord("christmas50")?.kind).toBe("monthly_50");
    expect(matchPromoCodeWord(" CHRISTMAS60 ")).toEqual(PROMO_OFFERS[PROMO_CODES.prepaid]);
    expect(matchPromoCodeWord("Christmas")).toEqual(PROMO_OFFERS[PROMO_CODES.prepaid]);
    expect(matchPromoCodeWord("CHRISTMAS60")?.kind).toBe("prepaid_60");
    expect(matchPromoCodeWord("CHRISTMAS")?.kind).toBe("prepaid_60");
    expect(q({ plan: "website_basic", code: "CHRISTMAS50" }).promoCode).toBe(PROMO_CODES.monthly);
    expect(q({ plan: "website_basic", code: "CHRISTMAS60" }).promoCode).toBe(PROMO_CODES.prepaid);
    expect(q({ plan: "website_basic", code: "CHRISTMAS" }).promoCode).toBe(PROMO_CODES.prepaid);
  });
  it("rejects unknown and near-miss codes", () => {
    for (const w of ["", "NY2027", "50NY2026", "70NY2027", "50NY 2027", "XMAS", "CHRISTMAS70"]) {
      expect(matchPromoCodeWord(w), w).toBeNull();
      expect(isChristmasCode(w, DURING), w).toBe(false);
    }
  });
  it("lists all five words so the first-100 cap counts them together", () => {
    for (const w of ["50NY2027", "60NY2027", "CHRISTMAS50", "CHRISTMAS60", "CHRISTMAS"]) {
      expect(ALL_PROMO_WORDS).toContain(w);
    }
    expect(ALL_PROMO_WORDS).toHaveLength(5);
  });
  it("accepts every word at 31 Jan 2027 23:59:59 Edmonton and rejects every word at 1 Feb 2027 00:00", () => {
    for (const w of ALL_PROMO_WORDS) {
      expect(isChristmasCode(w, lastSecond), w).toBe(true);
      expect(resolvePromoCode(w, lastSecond), w).not.toBeNull();
      expect(isChristmasCode(w, feb1), w).toBe(false);
      expect(resolvePromoCode(w, feb1), w).toBeNull();
    }
  });
});

describe("launchPrice", () => {
  it("is 60% off by default, and 50% off when passed 50 (or via monthlyPromoPrice), rounded to the cent", () => {
    expect(launchPrice(50)).toBe(20);
    expect(launchPrice(130)).toBe(52);
    expect(launchPrice(400)).toBe(160);
    expect(launchPrice(360)).toBe(144);
    expect(launchPrice(500)).toBe(200);
    expect(launchPrice(10)).toBe(4);
    expect(launchPrice(20)).toBe(8);
    expect(launchPrice(19)).toBe(7.6);
    expect(launchPrice(500, 50)).toBe(250);
    expect(launchPrice(50, 50)).toBe(25);
    expect(launchPrice(1000, 50)).toBe(500);
    expect(launchPrice(130, 50)).toBe(65);
    expect(launchPrice(2000, 50)).toBe(1000);
    expect(launchPrice(450, 50)).toBe(225);
    expect(monthlyPromoPrice(130)).toBe(65);
    expect([MONTHLY_PROMO.basic, MONTHLY_PROMO.booking, MONTHLY_PROMO.aiAlone]).toEqual([220, 400.5, 1225]);
  });
});

describe("ADR 0021 numbers", () => {
  it("has the new setups and monthlies", () => {
    expect([PRICING.basicSetupRegular, PRICING.basicMonthlyRegular]).toEqual([400, 40]);
    // D-030: Website + Booking = $400 + $400 setup, $40 + $50 monthly; the 10% bundle takes it to $720 / $81.
    expect([PRICING.setupRegular, PRICING.monthlyRegular]).toEqual([800, 90]);
    expect([PRICING.setupBundled, PRICING.monthlyBundled]).toEqual([720, 81]);
    expect([AI_RECEPTIONIST.setupFee, AI_RECEPTIONIST.regularMonthly, AI_RECEPTIONIST.bundleMonthly]).toEqual([1500, 400, 405]);
    expect(EXTRAS).not.toHaveProperty("animatedMonthly");
    expect(AI_RECEPTIONIST).not.toHaveProperty("premiumMonthly");
    expect(CUSTOM_PRICING_TEXT).toMatch(/custom pricing/i);
  });
  it("keeps the AI's own setup in every mix, so the list setups are $2,400 (Website + AI) and $2,400 (Booking + AI)", () => {
    expect([AI_RECEPTIONIST.setupWithBasic, AI_RECEPTIONIST.setupWithBooking]).toEqual([1500, 1500]);
    expect([BUNDLE_SETUP.basicAi, BUNDLE_SETUP.bookingAi]).toEqual([2400, 2400]);
  });
  it("includes 200 AI minutes regular and +100 bonus with CHRISTMAS (300), no per-minute overage, 100-minute pack for $29, 2 calls at once", () => {
    expect(AI_RECEPTIONIST.baseMinutes).toBe(200);
    expect(AI_RECEPTIONIST.bonusMinutes).toBe(100);
    expect(AI_RECEPTIONIST.includedMinutes).toBe(200);
    expect(AI_RECEPTIONIST.christmasMinutes).toBe(300);
    expect(AI_RECEPTIONIST.baseMinutes + AI_RECEPTIONIST.bonusMinutes).toBe(AI_RECEPTIONIST.christmasMinutes);
    expect(AI_RECEPTIONIST).not.toHaveProperty("overagePerMinute");
    expect([AI_RECEPTIONIST.extraPackMinutes, AI_RECEPTIONIST.extraPackPrice]).toEqual([100, 29]);
    expect(PACKS).toEqual({ texts: { size: 100, price: 5 }, minutes: { size: 100, price: 29 } });
    expect(AI_RECEPTIONIST.simultaneousCalls).toBe(2);
  });
  it("texts, team members, cancel terms", () => {
    expect(SMS_ALLOWANCE).toMatchObject({ included: 500, perMember: 300, blockSize: 100, blockPrice: 5, oneTextChars: 160 });
    expect(TEAM_MEMBERS).toMatchObject({ setupFee: 50, monthly: 10, textsEach: 300 });
    expect(AI_BOOKING).toMatchObject({ key: "ai_booking", setupFee: 500, monthly: 50, texts: 500 });
    expect(CANCEL).toMatchObject({ days: 7, perMinute: 0.35, perText: 0.05, freeMinutes: 100, freeTexts: 100, refundsSetup: true, keepsSetupAfter: true, refundsUnusedPrepaid: true });
  });
  it("first-month fees without a code are setup + month 1", () => {
    expect(FIRST_MONTH.basic).toBe(440);
    expect(FIRST_MONTH.booking).toBe(801); // $720 + $81 (Website + Booking, 10% bundle)
    expect(AI_RECEPTIONIST.firstMonth).toBe(2450);
    expect(AI_TILE).toMatchObject({ plan: "ai_only", setup: 2000, monthly: 450, texts: 500 });
  });
  it("prepaid-year totals with CHRISTMAS", () => {
    expect(PREPAID_YEAR.basic).toBe(160 + 12 * 16); // 352
    expect(PREPAID_YEAR.booking).toBe(288 + 12 * 32.4); // 676.80: 60% code, then 10% bundle
    expect(PREPAID_YEAR.aiAlone).toBe(800 + 12 * 180); // 2960
  });
});

describe("computeQuote without a code: setup + first month today, then monthly", () => {
  it("Custom Website: $440 today, then $40", () => {
    const r = q({ plan: "website_basic" });
    expect(r.codeApplied).toBe(false);
    expect(r.prepaidMonths).toBe(0);
    expect(r.todayPayable).toBe(440);
    expect(r.monthlyPayable).toBe(40);
    expect(r.monthlyLater).toBe(40);
    expect(r.monthlyStartsAfterMonths).toBe(1);
    expect(r.prepaidPayable).toBe(0);
    expect(r.yearSavings).toBe(0);
    expect(r.textsMonthly).toBe(0);
  });
  it("Website + Booking: $801 today ($720 setup + $81), then $81, 500 texts (10% bundle)", () => {
    const r = q({});
    expect(r.bundle).toBe(true);
    expect(r.todayPayable).toBe(801);
    expect(r.dueNowPayable).toBe(720);
    expect(r.dueNowRegular).toBe(800);
    expect(r.monthlyPayable).toBe(81);
    expect(r.monthlyRegular).toBe(90);
    expect(r.textsMonthly).toBe(500);
  });
  it("Booking alone: $450 today ($400 setup + $50), no bundle, 500 texts", () => {
    const r = q({ plan: "booking_only" });
    expect(r.bundle).toBe(false);
    expect([r.dueNowPayable, r.monthlyPayable, r.todayPayable]).toEqual([400, 50, 450]);
    expect(r.textsMonthly).toBe(500);
  });
  it("AI tile without code: $2450 today ($2000 setup), then $450, 200 minutes, 500 texts", () => {
    const r = q({ plan: "ai_only" });
    expect(r.todayPayable).toBe(2450);
    expect(r.dueNowPayable).toBe(2000);
    expect(r.monthlyLater).toBe(450);
    expect(r.aiMinutesMonthly).toBe(200);
    expect(r.allMonthlyLines.find((l) => l.key === "aiAlone")?.label).toContain("200 min a month");
    expect(r.textsMonthly).toBe(500);
  });
  it("Custom Website + AI without code (P5): AI part $1,300 + $360/mo, no bundle: $1,700 and $400/mo, 200 minutes", () => {
    const r = q({ plan: "website_basic", addons: ["ai_receptionist"] });
    expect(r.bundle).toBe(false);
    expect(r.dueNowRegular).toBe(1700);
    expect(r.dueNowPayable).toBe(1700);
    expect(r.monthlyRegular).toBe(400);
    expect(r.monthlyPayable).toBe(400);
    expect(r.todayPayable).toBe(1700 + 400);
    expect(r.allMonthlyLines.some((l) => l.key === "aiBundle")).toBe(true);
    expect(r.aiMinutesMonthly).toBe(200);
  });
  it("Website + Booking + AI (P5): the 10% only on Website + Booking: setup $2,020, $441/mo", () => {
    const r = q({ addons: ["ai_receptionist"] });
    expect(r.bundle).toBe(true);
    expect(r.dueNowPayable).toBe(360 + 360 + 1300);
    expect(r.dueNowLines.find((l) => l.key === "aiSetup")?.payable).toBe(800);
    expect(r.monthlyPayable).toBe(36 + 45 + 360);
  });
  it("Booking + AI (P5): AI part $1,300 + $360/mo, Booking at list: $1,700, $410/mo", () => {
    const r = q({ plan: "booking_only", addons: ["ai_receptionist"] });
    expect([r.bundle, r.dueNowPayable, r.monthlyPayable]).toEqual([false, 1700, 410]);
    expect(r.textsMonthly).toBe(500);
  });
  it("adds priority and managed domain; animated and Premium have no price and are ignored", () => {
    const r = q({ addons: ["ai_receptionist", "ai_premium", "animated"], delivery: "priority", domain: "managed" });
    expect(r.dueNowPayable).toBe(2020 + 249);
    expect(r.monthlyPayable).toBe(441 + 5);
    expect(r.monthlyLines.map((l) => l.key)).not.toContain("animated");
    expect(r.monthlyLines.map((l) => l.key)).not.toContain("premium");
  });
  it("ignores website extras on the AI alone, and Premium without the AI", () => {
    const ai = q({ plan: "ai_only", delivery: "priority", domain: "managed", addons: ["animated"], teamMembers: 3 });
    expect(ai.dueNowLines.map((l) => l.key)).toEqual(["aiSetup"]);
    expect(ai.monthlyLines.map((l) => l.key)).toEqual(["aiAlone"]);
    expect(ai.allDueNowLines.map((l) => l.key)).toEqual(["aiSetup", "aiBookingSetup"]);
    expect(q({ addons: ["ai_premium"] }).monthlyLines.some((l) => l.key === "premium")).toBe(false);
  });
});

describe("computeQuote with CHRISTMAS: a prepaid year", () => {
  it("Custom Website: 40% setup + 12 x 40% monthly today, regular monthly from month 13", () => {
    const r = xmas({ plan: "website_basic" });
    expect(r.codeApplied).toBe(true);
    expect(r.prepaidMonths).toBe(CHRISTMAS_PREPAID_MONTHS);
    expect(r.dueNowPayable).toBe(160);
    expect(r.monthlyPayable).toBe(16);
    expect(r.prepaidPayable).toBe(192);
    expect(r.todayPayable).toBe(352);
    expect(r.todayRegular).toBe(Math.round((400 + 12 * 40) * 100) / 100);
    expect(r.monthlyLater).toBe(40);
    expect(r.monthlyStartsAfterMonths).toBe(12);
    expect(r.yearSavings).toBe(Math.round((r.todayRegular - r.todayPayable) * 100) / 100);
  });
  it("Website + Booking: 60% code then 10% bundle = $288 setup + 12 x $32.40 = $676.80 today", () => {
    const r = xmas({});
    expect(r.dueNowPayable).toBe(288);
    expect(r.monthlyPayable).toBe(32.4);
    expect(r.todayPayable).toBe(676.8);
    expect(r.monthlyLater).toBe(81);
  });
  it("AI tile with CHRISTMAS: $2,960 today (800 + 12 x 180), then $450, 300 minutes (200 + 100 bonus)", () => {
    const r = xmas({ plan: "ai_only" });
    expect(r.todayPayable).toBe(2960);
    expect(r.monthlyLater).toBe(450);
    expect(r.aiMinutesMonthly).toBe(300);
    expect(r.allMonthlyLines.find((l) => l.key === "aiAlone")?.label).toContain("200 + 100 bonus min a month");
  });
  it("AI mixes (P5): 40% of the list setup, the 10% only on Website + Booking, CHRISTMAS adds +100 bonus minutes", () => {
    expect(xmas({ plan: "website_basic", addons: ["ai_receptionist"] }).dueNowPayable).toBe(680);
    const r = xmas({ addons: ["ai_receptionist"] });
    expect(r.dueNowPayable).toBe(808);
    expect(r.monthlyPayable).toBe(176.4);
    expect(r.todayPayable).toBe(Math.round((808 + 12 * 176.4) * 100) / 100);
    expect(r.monthlyLater).toBe(441);
    expect(r.aiMinutesMonthly).toBe(300);
    expect(r.allMonthlyLines.find((l) => l.key === "aiBundle")?.label).toContain("200 + 100 bonus min a month");
  });
  it("ignores Premium AI (no price): same total as the AI tile", () => {
    const r = xmas({ plan: "ai_only", addons: ["ai_premium"] });
    expect(r.monthlyPayable).toBe(180);
    expect(r.todayPayable).toBe(2960);
    expect(r.monthlyLines.find((l) => l.key === "premium")).toBeUndefined();
  });
  it("keeps priority ($249) and managed .ca domain ($5/mo) flat (never discounted by CHRISTMAS); animated is ignored", () => {
    expect(PRICING).not.toHaveProperty("priorityLaunch");
    expect(EXTRAS).not.toHaveProperty("managedDomainLaunch");
    const r = xmas({ plan: "website_basic", addons: ["animated"], delivery: "priority", domain: "managed" });
    expect(r.dueNowPayable).toBe(160 + 249);
    const prio = r.allDueNowLines.find((l) => l.key === "priority");
    expect(prio).toMatchObject({ regular: 249, payable: 249, discounted: false });
    const dom = r.allMonthlyLines.find((l) => l.key === "domain");
    expect(dom).toMatchObject({ regular: 5, payable: 5, later: 5, discounted: false });
    expect(r.monthlyPayable).toBe(16 + 5);
    expect(r.todayPayable).toBe(160 + 249 + 12 * (16 + 5));
  });
  it("never discounts packs: flat $5 / $29, no launch price", () => {
    expect(PACKS.texts.price).toBe(5);
    expect(PACKS.minutes.price).toBe(29);
    expect(JSON.stringify(PACKS)).not.toMatch(/launch/i);
  });
  it("is not applied after the offer ends: the order is setup + month 1 again, and AI gets 200 minutes", () => {
    const r = computeQuote({ addons: [], delivery: "standard", code: "CHRISTMAS", now: CHRISTMAS_ENDS_MS });
    expect(r.codeApplied).toBe(false);
    expect(r.prepaidMonths).toBe(0);
    expect(r.todayPayable).toBe(801);
    const aiAfter = computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: "CHRISTMAS", now: CHRISTMAS_ENDS_MS });
    expect(aiAfter.codeApplied).toBe(false);
    expect(aiAfter.aiMinutesMonthly).toBe(200);
  });
});

describe("computeQuote with CHRISTMAS50 (50% off monthly, cancel anytime) and CHRISTMAS60 (60% off prepaid year)", () => {
  const xmas50 = (input: Partial<QuoteInput>) => q({ code: "CHRISTMAS50", ...input });
  const xmas60 = (input: Partial<QuoteInput>) => q({ code: "CHRISTMAS60", ...input });

  it("Custom Website: CHRISTMAS50 = $200 setup + $20/mo ($220 today), CHRISTMAS60 = $352 today", () => {
    const m = xmas50({ plan: "website_basic" });
    expect(m.codeApplied).toBe(true);
    expect(m.promoCode).toBe(PROMO_CODES.monthly);
    expect(m.promoKind).toBe("monthly_50");
    expect(m.discountPercent).toBe(50);
    expect(m.prepaidMonths).toBe(0);
    expect(m.discountedMonths).toBe(12);
    expect(m.dueNowPayable).toBe(200);
    expect(m.monthlyPayable).toBe(20);
    expect(m.monthlyLater).toBe(40);
    expect(m.todayPayable).toBe(220);
    expect(m.todayRegular).toBe(440);
    expect(m.monthlyStartsAfterMonths).toBe(1);
    expect(m.regularMonthlyStartsAfterMonths).toBe(12);
    expect(m.yearPayable).toBe(440);
    expect(m.yearSavings).toBe(440);

    const p = xmas60({ plan: "website_basic" });
    expect(p.promoCode).toBe(PROMO_CODES.prepaid);
    expect(p.promoKind).toBe("prepaid_60");
    expect(p.discountPercent).toBe(60);
    expect(p.prepaidMonths).toBe(12);
    expect(p.todayPayable).toBe(352);
    expect(p).toEqual(xmas({ plan: "website_basic" }));
  });

  it("Website + Booking: CHRISTMAS50 = $360 setup + $40.50/mo ($400.50 today), CHRISTMAS60 = $676.80 today", () => {
    const m = xmas50({});
    expect(m.dueNowPayable).toBe(360);
    expect(m.monthlyPayable).toBe(40.5);
    expect(m.todayPayable).toBe(400.5);
    expect(xmas60({}).todayPayable).toBe(676.8);
  });

  it("Custom AI Receptionist: CHRISTMAS50 = $1,000 setup + $225/mo ($1,225 today) + 300 min/mo; CHRISTMAS60 = $2,960 today", () => {
    const m = xmas50({ plan: "ai_only" });
    expect(m.dueNowPayable).toBe(1000);
    expect(m.monthlyPayable).toBe(225);
    expect(m.todayPayable).toBe(1225);
    expect(m.monthlyLater).toBe(450);
    expect(m.aiMinutesMonthly).toBe(300);
    expect(xmas60({ plan: "ai_only" }).todayPayable).toBe(2960);
  });

  it("CHRISTMAS50 keeps priority ($249) and managed .ca domain ($5/mo) un-discounted, and discounts extra team members 50%", () => {
    const m = xmas50({ delivery: "priority", domain: "managed", teamMembers: 2 });
    // Team members are part of the order, so the 10% bundle applies to them too (after the 50% code).
    expect(m.dueNowPayable).toBe(360 + 249 + 45);
    expect(m.monthlyPayable).toBe(40.5 + 9 + 5);
    expect(m.todayPayable).toBe(654 + 54.5);
    expect(m.monthlyLater).toBe(81 + 18 + 5);
  });
});

describe("extra team members (booking plan only)", () => {
  it("adds $50 setup and $10/mo each (10% bundle with the website), with 300 more texts each", () => {
    const r = q({ teamMembers: 2 });
    expect(r.teamMembers).toBe(2);
    expect(r.allDueNowLines.find((l) => l.key === "teamSetup")).toMatchObject({ regular: 100, payable: 90, quantity: 2 });
    expect(r.allMonthlyLines.find((l) => l.key === "teamMonthly")).toMatchObject({ regular: 20, payable: 18, later: 18, quantity: 2 });
    expect(r.todayPayable).toBe(Math.round((720 + 90 + 81 + 18) * 100) / 100);
    // Booking alone: no bundle, so staff are at list price.
    const alone = q({ plan: "booking_only", teamMembers: 2 });
    expect(alone.allMonthlyLines.find((l) => l.key === "teamMonthly")).toMatchObject({ payable: 20, quantity: 2 });
    expect(alone.todayPayable).toBe(400 + 100 + 50 + 20);
    expect(r.textsMonthly).toBe(500 + 600);
    // Existing UI lists keep only the keys it can label; totals still include the members.
    expect(r.dueNowLines.some((l) => (l.key as string) === "teamSetup")).toBe(false);
  });
  it("CHRISTMAS applies: $20 setup and $4/mo each before the bundle, prepaid", () => {
    const r = xmas({ teamMembers: 2 });
    expect(r.dueNowPayable).toBe(288 + 36);
    expect(r.monthlyPayable).toBe(Math.round((32.4 + 7.2) * 100) / 100);
    expect(r.todayPayable).toBe(Math.round((324 + 12 * 39.6) * 100) / 100);
    expect(r.monthlyLater).toBe(99);
  });
  it("is ignored on the Custom Website and the AI alone, and clamped to 0..20", () => {
    expect(q({ plan: "website_basic", teamMembers: 3 }).teamMembers).toBe(0);
    expect(q({ plan: "ai_only", teamMembers: 3 }).teamMembers).toBe(0);
    expect(q({ teamMembers: 99 }).teamMembers).toBe(20);
    expect(q({ teamMembers: -4 }).teamMembers).toBe(0);
    expect(clampTeamMembers("abc")).toBe(0);
    expect(clampTeamMembers(2.7)).toBe(2);
  });
});

describe("Phone bookings are always included on the AI tile (D-002 = B)", () => {
  it("quote with or without the ai_booking key is identical: $2000 setup, $450/mo, 500 texts", () => {
    const r = q({ plan: "ai_only", addons: ["ai_booking"] });
    expect(r.dueNowPayable).toBe(1500 + 500);
    expect(r.monthlyPayable).toBe(400 + 50);
    expect(r.textsMonthly).toBe(500);
    expect(q({ plan: "ai_only", addons: [] })).toEqual(r);
  });
  it("CHRISTMAS applies", () => {
    const r = xmas({ plan: "ai_only", addons: ["ai_booking"] });
    expect(r.dueNowPayable).toBe(600 + 200);
    expect(r.monthlyPayable).toBe(180);
    expect(r.todayPayable).toBe(Math.round((800 + 12 * 180) * 100) / 100);
  });
  it("is the same order with or without the key on a website + AI order", () => {
    const r = q({ addons: ["ai_receptionist", "ai_booking"] });
    expect(r).toEqual(q({ addons: ["ai_receptionist"] }));
    expect(r.allDueNowLines.filter((l) => l.key === "aiBookingSetup")).toHaveLength(1);
  });
});

describe("dates", () => {
  it("oneMonthAfter is the same day next month, clamped to the month's end", () => {
    expect(oneMonthAfter(new Date(2026, 10, 17)).getDate()).toBe(17);
    expect(oneMonthAfter(new Date(2026, 10, 17)).getMonth()).toBe(11);
    const jan31 = oneMonthAfter(new Date(2027, 0, 31));
    expect([jan31.getMonth(), jan31.getDate()]).toEqual([1, 28]);
    const dec = oneMonthAfter(new Date(2026, 11, 20));
    expect([dec.getFullYear(), dec.getMonth()]).toEqual([2027, 0]);
  });
  it("monthsAfter(12) is the same day next year; firstMonthlyCharge follows the quote", () => {
    const d = monthsAfter(new Date(2026, 10, 19), 12);
    expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2027, 10, 19]);
    const order = new Date(2026, 10, 19);
    expect(firstMonthlyCharge(xmas({}), order).getFullYear()).toBe(2027);
    expect(firstMonthlyCharge(q({}), order).getMonth()).toBe(11);
  });
});

describe("money", () => {
  it("formats with thousands separators", () => {
    expect(money(2250)).toBe("$2,250");
    expect(money(1130)).toBe("$1,130");
    expect(money(676.8)).toBe("$676.80");
    expect(money(7.6)).toBe("$7.60");
  });
});

describe("renew the year at 30% off (ADR 0022)", () => {
  it("keeps whole dollars; Premium AI has no price so it adds nothing; .ca domain stays full price", async () => {
    const { renewalPrice, renewalMonthly, computeQuote: cq } = await import("@/lib/pricing");
    expect([renewalPrice(50), renewalPrice(130), renewalPrice(400), renewalPrice(360), renewalPrice(20), renewalPrice(10)]).toEqual([35, 91, 280, 252, 14, 7]);
    const r = cq({ plan: "ai_only", addons: ["ai_premium"], delivery: "standard", code: "CHRISTMAS", now: Date.UTC(2026, 10, 20) });
    expect(renewalMonthly(r)).toBe(280 + 35);
    const withDomain = cq({ plan: "website_basic", addons: [], delivery: "standard", domain: "managed", code: "CHRISTMAS", now: Date.UTC(2026, 10, 20) });
    expect(renewalMonthly(withDomain)).toBe(28 + 5);
  });
});

describe("Booking system as its own product (D-030 / D-031)", () => {
  it("has the agreed numbers", () => {
    const b = INTERNAL_PLANS.bookingOnly;
    expect([b.setupRegular, b.monthlyRegular]).toEqual([400, 50]);
    expect([b.setupLaunch, b.monthlyLaunch]).toEqual([160, 20]);
    expect(b.prepaidYear).toBe(400);
    expect(b.renewalMonthly).toBe(35);
    expect(b.texts).toBe(500);
    expect(b.staffIncluded).toBe(1);
  });

  it("is public and orderable: listed as a public plan, named Booking system", () => {
    expect(INTERNAL_PLANS.bookingOnly.public).toBe(true);
    expect(publicInternalPlanKeys()).toContain("booking_only");
    expect(PLAN_NAMES.bookingOnly).toBe("Booking system");
  });
});

describe("quoteProducts (D-030 bundle: 2+ products take an extra 10% after the code)", () => {
  it("Website + Booking regular is $800 setup and $90/mo, with the 10% bundle taken off what is payable", () => {
    const r = quoteProducts(["website", "booking"]);
    expect(r.bundle).toBe(true);
    expect(r.bundleOffPercent).toBe(10);
    expect([r.setupRegular, r.monthlyRegular]).toEqual([800, 90]);
    expect([r.setupPayable, r.monthlyPayable]).toEqual([720, 81]);
  });
  it("code 50 then bundle: setup 800 -> 400 -> 360, monthly 90 -> 45 -> 40.5", () => {
    const r = quoteProducts(["website", "booking"], 50);
    expect(r.codePercent).toBe(50);
    expect(r.lines.map((l) => l.setupAfterCode)).toEqual([200, 200]);
    expect([r.setupPayable, r.monthlyPayable]).toEqual([360, 40.5]);
  });
  it("code 60 then bundle: setup 800 -> 320 -> 288, monthly 90 -> 36 -> 32.4 (rounded to the cent)", () => {
    const r = quoteProducts(["website", "booking"], 60);
    expect([r.setupPayable, r.monthlyPayable]).toEqual([288, 32.4]);
  });
  it("a single product has no bundle discount, at any code", () => {
    for (const code of [0, 50, 60] as const) {
      const r = quoteProducts(["website"], code);
      expect(r.bundle).toBe(false);
      expect(r.bundleOffPercent).toBe(0);
      expect(r.setupPayable).toBe(r.lines[0].setupAfterCode);
    }
    expect([quoteProducts(["website"], 50).setupPayable, quoteProducts(["website"], 50).monthlyPayable]).toEqual([200, 20]);
  });
  it("Booking alone is $400 setup and $50/mo", () => {
    const r = quoteProducts(["booking"]);
    expect([r.setupRegular, r.monthlyRegular, r.setupPayable, r.monthlyPayable]).toEqual([400, 50, 400, 50]);
  });
  it("three products (P5): AI part $1,300 + $360 never takes the 10%; Website + Booking do", () => {
    const none = quoteProducts(["website", "booking", "ai"]);
    expect([none.setupRegular, none.monthlyRegular]).toEqual([2100, 450]);
    expect([none.setupPayable, none.monthlyPayable]).toEqual([2020, 441]);
    const xmas = quoteProducts(["website", "booking", "ai"], 60);
    expect([xmas.setupPayable, xmas.monthlyPayable]).toEqual([808, 176.4]);
  });
  it("AI with one other product (P5): $1,300 + $360 added at list, no bundle; AI alone $2,000 + $450", () => {
    const wa = quoteProducts(["website", "ai"]);
    expect([wa.bundle, wa.setupPayable, wa.monthlyPayable]).toEqual([false, 1700, 400]);
    const ba = quoteProducts(["booking", "ai"], 50);
    expect([ba.setupPayable, ba.monthlyPayable]).toEqual([850, 205]);
    const ai = quoteProducts(["ai"]);
    expect([ai.setupPayable, ai.monthlyPayable]).toEqual([2000, 450]);
  });
  it("ignores order and an empty selection quotes zero", () => {
    expect(quoteProducts(["booking", "website"])).toEqual(quoteProducts(["website", "booking"]));
    const e = quoteProducts([]);
    expect([e.bundle, e.setupPayable, e.monthlyPayable]).toEqual([false, 0, 0]);
  });
});
