import { describe, expect, it, vi } from "vitest";
import type Stripe from "stripe";
import { PLAN_NAMES, PRICING, PROMO_CODES } from "@/lib/pricing";
import {
  buildRefundDefaults,
  deriveCustomerStatus,
  inferPlanSpecs,
  normalizePlanName,
  parsePaidTodayCad,
  stripeDashboardCustomerUrl,
  stripeDashboardPaymentUrl,
} from "@/lib/admin/normalize";
import {
  configuredStripeMode,
  readStripeCustomerSummary,
  type ReadOnlyStripeClient,
} from "@/lib/admin/stripe";
import {
  buildAdminInsights,
  buildCustomerSummary,
  buildCustomerTimeline,
} from "@/lib/admin/data";
import type { SignupRow } from "@/lib/admin/types";

describe("admin normalization & plan inference (WEB-081)", () => {
  it("normalizes legacy pre-r37 and current plan names to canonical PLAN_NAMES", () => {
    expect(normalizePlanName("Business website")).toBe(PLAN_NAMES.basic);
    expect(normalizePlanName("Business Website + Text Reminders")).toBe(PLAN_NAMES.booking);
    expect(normalizePlanName("Business website + AI receptionist")).toBe(`${PLAN_NAMES.basic} + ${PLAN_NAMES.ai}`);
    expect(normalizePlanName("Custom Website + Booking + 2 extra team members + 12 months prepaid")).toBe(
      `${PLAN_NAMES.booking} + 2 extra team members + 12 months prepaid`,
    );
    expect(normalizePlanName("AI receptionist + Phone bookings with text confirmations")).toBe(
      `${PLAN_NAMES.ai} + Phone bookings with text confirmations`,
    );
  });

  it("parses CAD paid_today strings safely", () => {
    expect(parsePaidTodayCad("1024.00 CAD")).toBe(1024);
    expect(parsePaidTodayCad("$1,130.00")).toBe(1130);
    expect(parsePaidTodayCad("")).toBe(0);
  });

  it("infers plan pricing, prepaid months, and included allowances", () => {
    const christmasBooking = inferPlanSpecs({
      ordered: "Custom Website + Booking + 2 extra team members + 12 months prepaid",
      code: "CHRISTMAS",
      delivery: "standard",
      domain: "Free bookfront.ca address",
    });
    expect(christmasBooking.plan).toBe("website");
    expect(christmasBooking.teamMembers).toBe(2);
    expect(christmasBooking.prepaidMonths).toBe(12);
    expect(christmasBooking.includedTextsMonthly).toBe(500 + 2 * 300);
    expect(christmasBooking.setupPaidCad).toBe(PRICING.setupLaunch + 2 * 18); // $288 + 2 x ($50 setup, 60% off, 10% bundle)

    const aiOnly = inferPlanSpecs({
      ordered: "Custom AI Receptionist + Phone bookings with text confirmations",
      code: "",
    });
    expect(aiOnly.plan).toBe("ai_only");
    expect(aiOnly.billingMode).toBe("monthly");
    expect(aiOnly.includedMinutesMonthly).toBe(200);
    expect(aiOnly.includedTextsMonthly).toBe(500);

    const xmas50 = inferPlanSpecs({
      ordered: "Custom Website + Booking",
      code: "CHRISTMAS50",
      delivery: "standard",
      domain: "Free bookfront.ca address",
    });
    // Legacy stored word still resolves; admin shows the new canonical code (ADR 0036).
    expect(xmas50.christmas).toBe(true);
    expect(xmas50.promoCode).toBe(PROMO_CODES.monthly);
    expect(xmas50.billingMode).toBe("monthly");
    expect(xmas50.prepaidMonths).toBe(0);
    expect(xmas50.setupPaidCad).toBe(PRICING.setupMonthlyPromo); // $360
    expect(xmas50.monthlyPayableCad).toBe(PRICING.monthlyMonthlyPromo); // $40.50
    expect(xmas50.monthlyRegularCad).toBe(PRICING.monthlyBundled); // $81

    const xmas60 = inferPlanSpecs({
      ordered: "Custom Website + Booking + 12 months prepaid",
      code: "CHRISTMAS60",
      delivery: "standard",
      domain: "Free bookfront.ca address",
    });
    expect(xmas60.christmas).toBe(true);
    expect(xmas60.promoCode).toBe(PROMO_CODES.prepaid);
    expect(xmas60.billingMode).toBe("prepaid_year");
    expect(xmas60.prepaidMonths).toBe(12);
    expect(xmas60.setupPaidCad).toBe(PRICING.setupLaunch); // $288
    expect(xmas60.monthlyPayableCad).toBe(PRICING.monthlyLaunch); // $32.40
  });

  it("recognizes new canonical codes too, and an unknown code is not a promo", () => {
    const base = { delivery: "standard", domain: "Free bookfront.ca address" };
    const n50 = inferPlanSpecs({ ordered: "Custom Website + Booking", code: PROMO_CODES.monthly, ...base });
    expect(n50.christmas).toBe(true);
    expect(n50.billingMode).toBe("monthly");
    const n60 = inferPlanSpecs({ ordered: "Custom Website + Booking + 12 months prepaid", code: PROMO_CODES.prepaid.toLowerCase(), ...base });
    expect(n60.christmas).toBe(true);
    expect(n60.billingMode).toBe("prepaid_year");
    const none = inferPlanSpecs({ ordered: "Custom Website + Booking", code: "NOPE", ...base });
    expect(none.christmas).toBe(false);
    expect(none.promoCode).toBeNull();
  });

  it("builds safe Stripe Dashboard links and rejects malformed IDs", () => {
    expect(stripeDashboardCustomerUrl("live", "cus_Abc123")).toBe("https://dashboard.stripe.com/customers/cus_Abc123");
    expect(stripeDashboardCustomerUrl("test", "cus_Abc123")).toBe("https://dashboard.stripe.com/test/customers/cus_Abc123");
    expect(stripeDashboardCustomerUrl("live", "../evil")).toBeNull();
    expect(stripeDashboardPaymentUrl("live", "pi_999")).toBe("https://dashboard.stripe.com/payments/pi_999");
    expect(stripeDashboardPaymentUrl("test", "ch_888")).toBe("https://dashboard.stripe.com/test/payments/ch_888");
    expect(stripeDashboardPaymentUrl("live", "javascript:alert(1)")).toBeNull();
  });

  it("builds pre-filled RefundInput defaults from a signup record", () => {
    const defaults = buildRefundDefaults(
      {
        date: "2026-11-10",
        ordered: "Custom Website + Booking + Priority delivery",
        delivery: "priority",
        paid_today: "1050.00 CAD", // $720 setup + $249 priority + $81 first month
        code: "",
      },
      "2026-11-10T18:00:00Z",
      42,
      new Date("2026-11-26T16:00:00Z"),
    );
    expect(defaults.orderDate).toBe("2026-11-10");
    expect(defaults.cancelDate).toBe("2026-11-26");
    expect(defaults.setupPaid).toBe(720);
    expect(defaults.priorityPaid).toBe(249);
    expect(defaults.prepaidPaid).toBe(81);
    expect(defaults.textsUsed).toBe(42);
  });
});

describe("read-only Stripe reader (WEB-081)", () => {
  it("detects live vs test mode without exposing keys", () => {
    expect(configuredStripeMode("sk_live_abc")).toBe("live");
    expect(configuredStripeMode("sk_test_xyz")).toBe("test");
    expect(configuredStripeMode("")).toBeNull();
  });

  it("skips Stripe calls when key mode does not match signup mode", async () => {
    const retrieve = vi.fn();
    const list = vi.fn();
    const client = { subscriptions: { retrieve }, charges: { list } } as unknown as ReadOnlyStripeClient;
    const summary = await readStripeCustomerSummary({
      mode: "test",
      customerId: "cus_Test1",
      subscriptionId: "sub_Test1",
      keyMode: "live",
      client,
    });
    expect(summary.source).toBe("skipped_mode");
    expect(summary.available).toBe(false);
    expect(summary.dashboardCustomerUrl).toBe("https://dashboard.stripe.com/test/customers/cus_Test1");
    expect(retrieve).not.toHaveBeenCalled();
    expect(list).not.toHaveBeenCalled();
  });

  it("reads subscription & charges cleanly without writing to Stripe", async () => {
    const fakeSub = {
      id: "sub_Live1",
      status: "active",
      cancel_at_period_end: false,
      trial_end: null,
      items: {
        data: [
          {
            current_period_end: 1_798_761_600,
            quantity: 1,
            price: { unit_amount: 13000, recurring: { interval: "month", interval_count: 1 } },
          },
        ],
      },
    } as unknown as Stripe.Subscription;

    const fakeCharge = {
      id: "ch_Live1",
      payment_intent: "pi_Live1",
      amount: 113000,
      amount_refunded: 0,
      currency: "cad",
      status: "succeeded",
      refunded: false,
      created: 1_796_083_200,
      description: "Initial checkout",
      receipt_url: "https://pay.stripe.com/receipts/1",
    } as unknown as Stripe.Charge;

    const client: ReadOnlyStripeClient = {
      subscriptions: { retrieve: vi.fn(async () => fakeSub) },
      charges: { list: vi.fn(async () => ({ data: [fakeCharge] })) },
    };

    const summary = await readStripeCustomerSummary({
      mode: "live",
      customerId: "cus_Live1",
      subscriptionId: "sub_Live1",
      keyMode: "live",
      client,
    });

    expect(summary.available).toBe(true);
    expect(summary.subscriptionStatus).toBe("active");
    expect(summary.recurringMonthlyCad).toBe(130);
    expect(summary.lastPaymentAmountCad).toBe(1130);
    expect(summary.lastPaymentId).toBe("pi_Live1");
    expect(summary.dashboardPaymentUrl).toBe("https://dashboard.stripe.com/payments/pi_Live1");
    expect(summary.nextChargeDate).toBe(new Date(1_798_761_600 * 1000).toISOString());
    expect(summary.payments).toHaveLength(1);
  });
});

describe("insights & customer timeline builder (WEB-081)", () => {
  const sampleRow: SignupRow = {
    id: "11111111-1111-4111-8111-111111111111",
    stripe_session: "cs_live_AbCdEf123456",
    mode: "live",
    business_name: "Northline Barbers",
    email: "sam@northline.ca",
    created_at: "2026-11-24T17:00:00.000Z",
    record: {
      date: "2026-11-24",
      mode: "live",
      business_name: "Northline Barbers",
      owner_name: "Sam Lee",
      email: "sam@northline.ca",
      phone: "(403) 555-0142",
      sms_opt_in: "yes",
      ordered: "Custom Website + Booking",
      paid_today: "1130.00 CAD",
      first_monthly_charge: "2026-12-24",
      code: "",
      stripe_customer: "cus_Live1",
      stripe_subscription: "sub_Live1",
      stripe_session: "cs_live_AbCdEf123456",
    },
  };

  it("builds customer summary, insights tiles, and chronological timeline", () => {
    const now = new Date("2026-11-26T16:00:00.000Z");
    const stripe = {
      available: true,
      source: "stripe" as const,
      subscriptionStatus: "active",
      lastPaymentDate: "2026-11-24T17:00:05.000Z",
      lastPaymentAmountCad: 1130,
      lastPaymentId: "pi_Live1",
      nextChargeDate: "2026-12-24T17:00:00.000Z",
      nextChargeAmountCad: 130,
      recurringMonthlyCad: 130,
      dashboardCustomerUrl: "https://dashboard.stripe.com/customers/cus_Live1",
      dashboardPaymentUrl: "https://dashboard.stripe.com/payments/pi_Live1",
      payments: [
        {
          id: "pi_Live1",
          date: "2026-11-24T17:00:05.000Z",
          amountCad: 1130,
          currency: "CAD",
          status: "succeeded",
          description: "Initial invoice",
          dashboardUrl: "https://dashboard.stripe.com/payments/pi_Live1",
          receiptUrl: null,
        },
      ],
    };

    const summary = buildCustomerSummary(sampleRow, stripe, true, new Set(["+14035550142"]), now);
    expect(summary.requestNumber).toBe("BF-123456");
    expect(summary.planDisplay).toBe(PLAN_NAMES.booking);
    expect(summary.smsOptedOut).toBe(true);
    expect(summary.monthlyEstimateCad).toBe(130);
    expect(deriveCustomerStatus(stripe, true, false).status).toBe("Active");

    const insights = buildAdminInsights({
      customers: [summary],
      smsThisMonth: [
        { id: "1", booking_id: null, kind: "signup_thank_you", to_phone: "+14035550142", body: "Thanks", provider: "twilio", twilio_sid: "SM1", ok: true, error: null, created_at: "2026-11-24T17:01:00Z" },
        { id: "2", booking_id: null, kind: "inbound_reply", to_phone: "+14035550142", body: "Use blue", provider: "twilio", twilio_sid: "SM2", ok: true, error: null, created_at: "2026-11-24T17:05:00Z" },
      ],
      demoBookings: [
        { id: "d1", name: "Alex", phone: "+14035550100", email: "a@b.ca", starts_at: "2026-11-28T18:00:00Z", status: "booked", created_at: "2026-11-25T15:00:00Z" },
      ],
      callList: [
        { id: "c1", status: "no_answer", last_called_at: "2026-11-25T15:00:00Z" },
        { id: "c2", status: "new", last_called_at: null },
      ],
      callAttemptsCount: 3,
      stripeMode: "live",
      now,
    });

    expect(insights.signupsThisWeek).toBe(1);
    expect(insights.signupsThisMonth).toBe(1);
    expect(insights.mrrEstimateCad).toBe(130);
    expect(insights.textsSentThisMonth).toBe(1); // inbound_reply excluded from sent count
    expect(insights.textsIncludedThisMonth).toBe(500);
    expect(insights.demoBookingsThisMonth).toBe(1);
    expect(insights.demoBookingsUpcoming).toBe(1);
    expect(insights.leadsCalled).toBe(1);
    expect(insights.callAttemptsTotal).toBe(3);

    const timeline = buildCustomerTimeline({
      row: sampleRow,
      summary,
      onboardings: [
        { id: "ob1", stripe_session: sampleRow.stripe_session, business_name: "Northline Barbers", email: "sam@northline.ca", details: { team: [{ name: "Sam" }], services: [{ name: "Cut" }], city: "Calgary" }, created_at: "2026-11-24T17:10:00.000Z" },
      ],
      smsRows: [
        { id: "s1", booking_id: null, kind: "signup_thank_you", to_phone: "+14035550142", body: "Thanks!", provider: "twilio", twilio_sid: "SM1", ok: true, error: null, created_at: "2026-11-24T17:01:00.000Z" },
        { id: "s2", booking_id: null, kind: "inbound_reply", to_phone: "+14035550142", body: "Please use brass", provider: "twilio", twilio_sid: "SM2", ok: true, error: null, created_at: "2026-11-24T17:15:00.000Z" },
        { id: "s3", booking_id: null, kind: "inbound_stop", to_phone: "+14035550142", body: "STOP", provider: "twilio", twilio_sid: "SM3", ok: true, error: null, created_at: "2026-11-25T09:00:00.000Z" },
      ],
      optouts: [{ phone: "+14035550142", created_at: "2026-11-25T09:00:01.000Z" }],
    });

    expect(timeline.map((e) => e.kind)).toEqual(["opt_out", "opt_out", "sms_in", "onboarding", "sms_out", "payment", "order"]);
  });
});
