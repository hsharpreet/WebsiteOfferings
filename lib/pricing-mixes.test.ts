import { describe, expect, it } from "vitest";
import { BOOKING_MONTHLY, BOOKING_SETUP, PRICING, TEAM_MEMBERS, computeQuote, type Plan } from "@/lib/pricing";

/** D-030 / D-031: Website $400 + $40, Booking $400 + $50, AI $2,000 + $450; code first, then -10% for 2+ products. */
const q = (plan: Plan, code = "", extra: { addons?: string[]; teamMembers?: number } = {}) =>
  computeQuote({ plan, addons: extra.addons ?? [], delivery: "standard", code, teamMembers: extra.teamMembers, now: 0 });

describe("product mixes (D-030, D-031)", () => {
  it("has the owner's constants", () => {
    expect([BOOKING_SETUP, BOOKING_MONTHLY, TEAM_MEMBERS.monthly, TEAM_MEMBERS.setupFee]).toEqual([400, 50, 10, 50]);
    expect([PRICING.setupRegular, PRICING.monthlyRegular, PRICING.setupBundled, PRICING.monthlyBundled]).toEqual([800, 90, 720, 81]);
  });

  it("Website alone and Booking alone have no bundle discount", () => {
    const w = q("website_basic");
    expect([w.bundle, w.dueNowPayable, w.monthlyPayable, w.todayPayable]).toEqual([false, 400, 40, 440]);
    const b = q("booking_only");
    expect([b.bundle, b.dueNowPayable, b.monthlyPayable, b.todayPayable, b.textsMonthly]).toEqual([false, 400, 50, 450, 500]);
  });

  it("Website + Booking, no code: $800 + $90 becomes $720 + $81", () => {
    const r = q("website");
    expect(r.bundle).toBe(true);
    expect([r.dueNowRegular, r.monthlyRegular]).toEqual([800, 90]);
    expect([r.dueNowPayable, r.monthlyPayable, r.todayPayable]).toEqual([720, 81, 801]);
  });

  it("Website + Booking with CHRISTMAS50: code first, then 10%", () => {
    const r = q("website", "CHRISTMAS50");
    expect(r.dueNowPayable).toBeCloseTo(360, 2); // 800 -> 400 -> 360
    expect(r.monthlyPayable).toBeCloseTo(40.5, 2); // 90 -> 45 -> 40.50
    expect(r.todayPayable).toBeCloseTo(400.5, 2);
  });

  it("Website + Booking with CHRISTMAS60: 12 months prepaid", () => {
    const r = q("website", "CHRISTMAS60");
    expect(r.dueNowPayable).toBeCloseTo(288, 2); // 800 -> 320 -> 288
    expect(r.monthlyPayable).toBeCloseTo(32.4, 2); // 90 -> 36 -> 32.40
    expect(r.todayPayable).toBeCloseTo(288 + 12 * 32.4, 2);
  });

  it("the PRICING promo figures match what computeQuote charges", () => {
    expect(PRICING.setupMonthlyPromo).toBeCloseTo(q("website", "CHRISTMAS50").dueNowPayable, 2);
    expect(PRICING.monthlyLaunch).toBeCloseTo(q("website", "CHRISTMAS60").monthlyPayable, 2);
  });

  it("Website + AI (P5): the AI part is $1,300 + $360, no 10%", () => {
    const r = q("website_basic", "", { addons: ["ai_receptionist"] });
    expect(r.bundle).toBe(false);
    expect(r.dueNowRegular).toBe(1700);
    expect(r.monthlyRegular).toBe(400);
    expect(r.dueNowPayable).toBeCloseTo(1700, 2);
    expect(r.monthlyPayable).toBeCloseTo(400, 2);
  });

  it("Booking + AI and Website + Booking + AI (P5): 10% only on Website + Booking", () => {
    const ba = q("booking_only", "", { addons: ["ai_receptionist"] });
    expect([ba.bundle, ba.dueNowRegular, ba.monthlyRegular]).toEqual([false, 1700, 410]);
    expect(ba.monthlyPayable).toBeCloseTo(410, 2);
    const all = q("website", "", { addons: ["ai_receptionist"] });
    expect([all.dueNowRegular, all.monthlyRegular]).toEqual([2100, 450]);
    expect(all.dueNowPayable).toBeCloseTo(2020, 2);
    expect(all.monthlyPayable).toBeCloseTo(441, 2);
    // with codes: the AI line takes only the code
    const half = q("website", "CHRISTMAS50", { addons: ["ai_receptionist"] });
    expect(half.dueNowPayable).toBeCloseTo(180 + 180 + 650, 2);
    expect(half.monthlyPayable).toBeCloseTo(18 + 22.5 + 180, 2);
  });

  it("AI alone is unchanged", () => {
    const r = q("ai_only");
    expect([r.bundle, r.dueNowPayable, r.monthlyPayable]).toEqual([false, 2000, 450]);
  });

  it("extra staff: $50 setup and $10/mo each, Booking only; staff do not count as a product", () => {
    const r = q("booking_only", "", { teamMembers: 2 });
    expect(r.bundle).toBe(false);
    expect([r.dueNowPayable, r.monthlyPayable, r.textsMonthly]).toEqual([500, 70, 1100]);
    expect(q("website_basic", "", { teamMembers: 2 }).teamMembers).toBe(0);
  });
});
