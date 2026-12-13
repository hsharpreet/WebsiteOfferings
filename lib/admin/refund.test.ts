import { describe, expect, it } from "vitest";
import { CANCEL, EXTRAS, PACKS, PRICING } from "@/lib/pricing";
import { addCalendarMonths, calculateRefund, diffCalendarDays } from "@/lib/admin/refund";

describe("refund calculator (WEB-081)", () => {
  const bookingMonthly = {
    orderDate: "2026-11-01",
    setupPaid: PRICING.setupBundled, // $720 (Website + Booking, 10% bundle)
    prepaidPaid: PRICING.monthlyBundled, // $81
    prepaidMonths: 1,
    includedTextsMonthly: 500,
    includedMinutesMonthly: 0,
  };

  it("day 0: full refund including setup and priority, no deduction", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      priorityPaid: PRICING.priorityFee, // $249
      cancelDate: "2026-11-01",
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("within_7_days");
    expect(res.daysElapsed).toBe(0);
    expect(res.totalPaid).toBe(1050);
    expect(res.setupRefunded).toBe(720);
    expect(res.priorityRefunded).toBe(249);
    expect(res.prepaidRefunded).toBe(81);
    expect(res.overageTotal).toBe(0);
    expect(res.refundAmount).toBe(1050);
    expect(res.lines.some((l) => l.kind === "total" && l.amount === 1050)).toBe(true);
  });

  it("day 6: still within 7-day window, full refund including setup", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      cancelDate: "2026-11-07",
      textsUsed: 80,
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("within_7_days");
    expect(res.daysElapsed).toBe(6);
    expect(res.setupRefunded).toBe(720);
    expect(res.refundAmount).toBe(801);
    expect(res.overageTotal).toBe(0);
  });

  it("day 7: inclusive boundary of 7-day full refund window", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      cancelDate: "2026-11-08",
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("within_7_days");
    expect(res.daysElapsed).toBe(CANCEL.days);
    expect(res.setupRefunded).toBe(720);
    expect(res.setupKept).toBe(0);
    expect(res.refundAmount).toBe(801);
  });

  it("day 8: after 7-day window — setup kept, unused days of 30-day cycle refunded", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      cancelDate: "2026-11-09",
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("after_7_days");
    expect(res.daysElapsed).toBe(8);
    expect(res.totalPeriodDays).toBe(30);
    expect(res.usedPeriodDays).toBe(8);
    expect(res.unusedPeriodDays).toBe(22);
    expect(res.setupRefunded).toBe(0);
    expect(res.setupKept).toBe(720);
    // $81 * 22 / 30 = 59.40
    expect(res.prepaidRefunded).toBe(59.4);
    expect(res.refundAmount).toBe(59.4);
    expect(res.lines.some((l) => l.kind === "kept" && l.keptAmount === 720)).toBe(true);
  });

  it("mid-cycle (day 15 of 30): refunds exactly half of monthly fee, keeps setup and started priority", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      priorityPaid: PRICING.priorityFee,
      priorityWorkStarted: true,
      cancelDate: "2026-11-16",
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("after_7_days");
    expect(res.usedPeriodDays).toBe(15);
    expect(res.unusedPeriodDays).toBe(15);
    expect(res.setupKept).toBe(720);
    expect(res.priorityKept).toBe(249);
    expect(res.priorityRefunded).toBe(0);
    expect(res.prepaidRefunded).toBe(40.5);
    expect(res.refundAmount).toBe(40.5);
  });

  it("after 7 days with priority work NOT started: refunds priority along with unused days", () => {
    const res = calculateRefund({
      ...bookingMonthly,
      priorityPaid: PRICING.priorityFee,
      priorityWorkStarted: false,
      cancelDate: "2026-11-16",
    });
    expect(res.priorityRefunded).toBe(249);
    expect(res.priorityKept).toBe(0);
    expect(res.refundAmount).toBe(289.5); // $249 priority + $40.50 unused half month
  });

  it("usage overage within 7 days: deducts extra AI minutes ($0.35) and extra texts ($0.05) beyond 100 each", () => {
    const res = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2026-11-05", // day 4
      setupPaid: 2000,
      prepaidPaid: 450,
      prepaidMonths: 1,
      aiMinutesUsed: 140, // 40 over 100 -> 40 * $0.35 = $14.00
      textsUsed: 160, // 60 over 100 -> 60 * $0.05 = $3.00
      includedMinutesMonthly: 200,
      includedTextsMonthly: 500,
    });
    expect(res.window).toBe("within_7_days");
    expect(res.aiOverage).toBe(14);
    expect(res.textsOverage).toBe(3);
    expect(res.overageTotal).toBe(17);
    expect(res.refundAmount).toBe(2433);
    expect(res.balanceOwed).toBe(0);
  });

  it("usage overage after 7 days: deducts flat packs ($5/100 texts, $29/100 AI min) beyond plan allowances", () => {
    const res = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2026-11-16", // day 15 of 30
      setupPaid: 2000,
      prepaidPaid: 450, // 15/30 unused -> $225.00
      prepaidMonths: 1,
      aiMinutesUsed: 325, // 200 included -> 125 extra -> 2 packs × $29 = $58
      textsUsed: 550, // 500 included -> 50 extra -> 1 block × $5 = $5
      includedMinutesMonthly: 200,
      includedTextsMonthly: 500,
    });
    expect(res.window).toBe("after_7_days");
    expect(res.prepaidRefunded).toBe(225);
    expect(res.aiOverage).toBe(2 * PACKS.minutes.price); // 58
    expect(res.textsOverage).toBe(1 * PACKS.texts.price); // 5
    expect(res.overageTotal).toBe(63);
    expect(res.refundAmount).toBe(162);
    expect(res.balanceOwed).toBe(0);
  });

  it("clamps refund at $0 and reports balanceOwed when overage exceeds unused credit", () => {
    const res = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2026-11-28", // 27/30 used, 3/30 unused -> $50 * 3/30 = $5.00
      setupPaid: 500,
      prepaidPaid: 50,
      prepaidMonths: 1,
      textsUsed: 250, // 0 included -> 3 blocks × $5 = $15
      includedTextsMonthly: 0,
    });
    expect(res.prepaidRefunded).toBe(5);
    expect(res.overageTotal).toBe(15);
    expect(res.refundAmount).toBe(0);
    expect(res.balanceOwed).toBe(10);
  });

  it("prepaid multi-month: CHRISTMAS 3 months up front, cancel after 1 month", () => {
    // 2026-11-01 to 2027-02-01 = 30 (Nov) + 31 (Dec) + 31 (Jan) = 92 days
    const res = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2026-12-01", // 30 days elapsed -> 62 of 92 days unused
      setupPaid: PRICING.setupLaunch, // $288 (60% off $800, then 10% bundle)
      prepaidPaid: PRICING.monthlyLaunch * 3, // $32.40 * 3 = $97.20
      prepaidMonths: 3,
      includedTextsMonthly: 500,
    });
    expect(res.valid).toBe(true);
    expect(res.window).toBe("after_7_days");
    expect(res.periodEndDate).toBe("2027-02-01");
    expect(res.totalPeriodDays).toBe(92);
    expect(res.usedPeriodDays).toBe(30);
    expect(res.unusedPeriodDays).toBe(62);
    expect(res.setupKept).toBe(288);
    // $97.20 * 62 / 92 = 65.5043 -> $65.50
    expect(res.prepaidRefunded).toBe(65.5);
    expect(res.refundAmount).toBe(65.5);
  });

  it("prepaid 12-month CHRISTMAS year: cancel within 7 days vs after 3 months", () => {
    const within = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2026-11-06", // day 5
      setupPaid: PRICING.setupLaunch, // $288
      prepaidPaid: PRICING.monthlyLaunch * 12, // $388.80
      prepaidMonths: 12,
      includedTextsMonthly: 500,
    });
    expect(within.window).toBe("within_7_days");
    expect(within.refundAmount).toBe(676.8);

    // 2026-11-01 to 2027-11-01 = 365 days; cancel 2027-02-01 = 92 days used, 273 unused
    const after = calculateRefund({
      orderDate: "2026-11-01",
      cancelDate: "2027-02-01",
      setupPaid: PRICING.setupLaunch, // $288
      prepaidPaid: PRICING.monthlyLaunch * 12, // $388.80
      prepaidMonths: 12,
      includedTextsMonthly: 500,
    });
    expect(after.window).toBe("after_7_days");
    expect(after.totalPeriodDays).toBe(365);
    expect(after.usedPeriodDays).toBe(92);
    expect(after.unusedPeriodDays).toBe(273);
    expect(after.setupKept).toBe(288);
    // $388.80 * 273 / 365 = 290.8011 -> $290.80
    expect(after.prepaidRefunded).toBe(290.8);
    expect(after.refundAmount).toBe(290.8);
  });

  it("notes managed .ca domain transfer fee within first 12 months and free after", () => {
    const early = calculateRefund({
      ...bookingMonthly,
      cancelDate: "2026-11-20",
      managedDomain: true,
    });
    expect(early.notes.some((n) => n.includes(`$${EXTRAS.domainReleaseFee.toFixed(2)}`))).toBe(true);

    const late = calculateRefund({
      ...bookingMonthly,
      periodStartDate: "2027-11-01",
      cancelDate: "2027-11-15",
      managedDomain: true,
    });
    expect(late.notes.some((n) => n.includes("free"))).toBe(true);
  });

  it("returns invalid when cancelDate precedes orderDate or dates are malformed", () => {
    const before = calculateRefund({ ...bookingMonthly, cancelDate: "2026-10-31" });
    expect(before.valid).toBe(false);
    expect(before.error).toMatch(/before/i);

    const bad = calculateRefund({ ...bookingMonthly, cancelDate: "2026-02-30" });
    expect(bad.valid).toBe(false);
  });

  it("handles calendar month clamping and period-end exhaustion", () => {
    expect(addCalendarMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(diffCalendarDays("2026-11-01", "2026-12-01")).toBe(30);
    const expired = calculateRefund({ ...bookingMonthly, cancelDate: "2026-12-05" });
    expect(expired.unusedPeriodDays).toBe(0);
    expect(expired.prepaidRefunded).toBe(0);
    expect(expired.refundAmount).toBe(0);
  });

  it("CHRISTMAS50 monthly (prepaidMonths = 0): full refund within 7 days, $0 prepaid refund after 7 days", () => {
    const within = calculateRefund({
      orderDate: "2026-12-02",
      cancelDate: "2026-12-07", // day 5
      setupPaid: PRICING.setupMonthlyPromo, // $360
      prepaidPaid: PRICING.monthlyMonthlyPromo, // $40.50 first month
      prepaidMonths: 0,
      includedTextsMonthly: 500,
    });
    expect(within.valid).toBe(true);
    expect(within.window).toBe("within_7_days");
    expect(within.refundAmount).toBe(400.5);

    const after = calculateRefund({
      orderDate: "2026-12-02",
      cancelDate: "2026-12-15", // day 13
      setupPaid: PRICING.setupMonthlyPromo, // $360
      prepaidPaid: PRICING.monthlyMonthlyPromo, // $40.50
      prepaidMonths: 0,
      includedTextsMonthly: 500,
    });
    expect(after.valid).toBe(true);
    expect(after.window).toBe("after_7_days");
    expect(after.setupKept).toBe(360);
    expect(after.prepaidRefunded).toBe(0);
    expect(after.refundAmount).toBe(0);
    expect(after.lines.some((l) => /nothing prepaid/i.test(l.label))).toBe(true);
  });
});
