import { describe, expect, it } from "vitest";
import type Stripe from "stripe";
import {
  addMonthsUtc, buildCheckout, buildCheckoutSessionParams, ChristmasEndingError, findPriceMismatches, sessionTotalMatches,
  type CheckoutConfig, type CheckoutInput, type PriceFacts,
} from "@/lib/checkout";
import { CHRISTMAS_ENDS_MS } from "@/lib/pricing";

const config: CheckoutConfig = {
  priceMonthly: "price_monthly",
  priceMonthlyBasic: "price_basic",
  priceAiReceptionist: "price_ai",
  priceAiReceptionistBundle: "price_ai_bundle",
  priceManagedDomain: "price_domain",
  priceTeamMember: "price_team",
  priceAiBooking: "price_ai_booking",
  couponChristmas50: "coupon_christmas50_12m",
  appUrl: "https://app.bookfront.ca",
};

const base: CheckoutInput = {
  businessName: "Northline Barber Co.",
  businessType: "barbershop",
  ownerName: "Jordan Smith",
  email: "jordan@example.com",
  phone: "4035550123",
  city: "Calgary, AB",
  addons: [],
  delivery: "standard",
  code: "",
};
const xmas: CheckoutInput = { ...base, code: "CHRISTMAS" };

/** 19 Nov 2026, noon in Alberta: inside the offer. */
const NOW = new Date(Date.UTC(2026, 10, 19, 18, 0));
const build = (input: CheckoutInput, cfg: CheckoutConfig = config) => buildCheckoutSessionParams(input, cfg, NOW);

type Line = Stripe.Checkout.SessionCreateParams.LineItem;
const lines = (p: Stripe.Checkout.SessionCreateParams) => (p.line_items ?? []) as Line[];
/** Fixed recurring price IDs, in order. */
const recurring = (p: Stripe.Checkout.SessionCreateParams) => lines(p).filter((l) => l.price).map((l) => l.price);
/** Inline one-time lines as [name, unit cents, quantity]. */
const inline = (p: Stripe.Checkout.SessionCreateParams) =>
  lines(p).filter((l) => l.price_data).map((l) => [l.price_data!.product_data!.name, l.price_data!.unit_amount, l.quantity]);
/** What Stripe charges today: inline lines, plus the first month of recurring lines when there is no trial. */
const inlineTotalCents = (p: Stripe.Checkout.SessionCreateParams) =>
  lines(p).filter((l) => l.price_data).reduce((t, l) => t + (l.price_data!.unit_amount ?? 0) * (l.quantity ?? 1), 0);

describe("buildCheckoutSessionParams: metadata", () => {
  it("carries the address, tax info and notes, splitting long notes across two keys", () => {
    const notes = "a".repeat(700);
    const p = build({ ...base, address: "12 Main St", taxInfo: "GST 123", notes });
    expect(p.metadata?.address).toBe("12 Main St");
    expect(p.metadata?.tax_info).toBe("GST 123");
    expect(p.metadata?.notes).toHaveLength(500);
    expect(p.metadata?.notes_2).toHaveLength(200);
  });

  it("records the SMS opt-in only when it was ticked", () => {
    expect(build(base).metadata?.sms_opt_in).toBe("no");
    expect(build({ ...base, smsOptIn: true }).metadata?.sms_opt_in).toBe("yes");
  });

  it("never exceeds Stripe's 500-character limit on any metadata value", () => {
    const long = "b".repeat(5000);
    const p = build({ ...xmas, address: long, taxInfo: long, notes: long, domain: "managed", wantedDomain: long });
    for (const value of Object.values(p.metadata ?? {})) expect(String(value).length).toBeLessThanOrEqual(500);
  });

  it("records the customer's own domain and chosen languages for the build", () => {
    const p = build({ ...base, domain: "own", ownDomain: "northlinebarber.ca", languages: ["English", "French"] });
    expect(p.metadata?.own_domain).toBe("northlinebarber.ca");
    expect(p.metadata?.languages).toBe("English,French");
    expect(recurring(p)).not.toContain("price_domain");
  });

  it("declines Managed Payments and never shows Stripe's promo field or a coupon", () => {
    for (const input of [base, xmas]) {
      const p = build(input);
      expect((p as unknown as { managed_payments: { enabled: boolean } }).managed_payments.enabled).toBe(false);
      expect(p.allow_promotion_codes).toBeUndefined();
      expect(p.discounts).toBeUndefined();
    }
  });
});

describe("no code: setup + first month today, then monthly", () => {
  it("booking website: $1,000 setup inline + the monthly price, no trial", () => {
    const p = build(base);
    expect(p.mode).toBe("subscription");
    expect(inline(p)).toEqual([["Custom Website + Booking: setup", 100000, 1]]);
    expect(recurring(p)).toEqual(["price_monthly"]);
    expect(p.subscription_data?.trial_end).toBeUndefined();
    expect(p.metadata?.christmas).toBe("no");
    expect(p.metadata?.prepaid_months).toBe("0");
    expect(p.metadata?.first_monthly_charge).toBe("2026-12-19");
  });

  it("Custom Website: $500 setup + the basic monthly; refuses without the basic price; animated is ignored (no price)", () => {
    const p = build({ ...base, plan: "website_basic", addons: ["animated"] });
    expect(inline(p)).toEqual([["Custom Website: setup", 50000, 1]]);
    expect(recurring(p)).toEqual(["price_basic"]);
    expect(() => build({ ...base, plan: "website_basic" }, { ...config, priceMonthlyBasic: undefined })).toThrow(/STRIPE_PRICE_MONTHLY_BASIC/);
  });

  it("with the AI: the AI setup is the bundle difference ($1,300 / $1,250) and the AI monthly is the bundle price", () => {
    const basic = build({ ...base, plan: "website_basic", addons: ["ai_receptionist"] });
    expect(inlineTotalCents(basic)).toBe(180000);
    const booking = build({ ...base, addons: ["ai_receptionist"] });
    expect(inline(booking)).toEqual([
      ["Custom Website + Booking: setup", 100000, 1],
      ["Custom AI Receptionist: setup", 125000, 1],
    ]);
    expect(recurring(booking)).toEqual(["price_monthly", "price_ai_bundle"]);
    // No silent fallback to the $400 price: a missing bundle price refuses the order (WEB-032).
    expect(() => build({ ...base, addons: ["ai_receptionist"] }, { ...config, priceAiReceptionistBundle: undefined })).toThrow(/STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE/);
  });

  it("adds priority inline and the managed domain as a monthly item; Premium is ignored (no price)", () => {
    const p = build({ ...base, delivery: "priority", addons: ["ai_receptionist", "ai_premium"], domain: "managed", wantedDomain: "northlinebarber.ca" });
    expect(inline(p).map((l) => l[0])).toContain("Priority build (2 business days)");
    expect(recurring(p)).toEqual(["price_monthly", "price_domain", "price_ai_bundle"]);
    expect(p.metadata?.wanted_domain).toBe("northlinebarber.ca");
  });

  it("extra team members: $50 setup each inline and the $19 monthly with quantity", () => {
    const p = build({ ...base, teamMembers: 3 });
    expect(inline(p)).toContainEqual(["Extra team members: setup", 5000, 3]);
    expect(lines(p).find((l) => l.price === "price_team")?.quantity).toBe(3);
    expect(p.metadata?.team_members).toBe("3");
    expect(() => build({ ...base, teamMembers: 1 }, { ...config, priceTeamMember: undefined })).toThrow(/STRIPE_PRICE_TEAM_MEMBER/);
  });

  it("AI tile: $1500 + $500 Phone bookings setup and both monthlies (D-002), no website details", () => {
    const p = build({ ...base, plan: "ai_only", delivery: "priority", domain: "managed", addons: ["animated"] });
    expect(inline(p)).toEqual([["Custom AI Receptionist: setup", 150000, 1], ["Phone bookings with text confirmations: setup", 50000, 1]]);
    expect(recurring(p)).toEqual(["price_ai", "price_ai_booking"]);
    expect(p.metadata?.plan).toBe("ai_only");
    expect(p.metadata?.delivery).toBe("");
    expect(p.metadata?.domain).toBe("");
  });

  it("AI alone + Phone bookings: $500 setup and its own monthly price", () => {
    const p = build({ ...base, plan: "ai_only", addons: ["ai_booking"] });
    expect(inlineTotalCents(p)).toBe(150000 + 50000);
    expect(recurring(p)).toEqual(["price_ai", "price_ai_booking"]);
    expect(() => build({ ...base, plan: "ai_only", addons: ["ai_booking"] }, { ...config, priceAiBooking: undefined })).toThrow(/STRIPE_PRICE_AI_BOOKING/);
  });
});

describe("CHRISTMAS: setup + 12 months prepaid today, regular monthly from month 13", () => {
  it("booking website: 40% setup + 12 x $52 inline, the regular monthly price on a 12-month trial", () => {
    const p = build(xmas);
    expect(inline(p)).toEqual([
      ["Custom Website + Booking: setup", 40000, 1],
      ["Custom Website + Booking, monthly: 12 months prepaid", 62400, 1],
    ]);
    expect(inlineTotalCents(p)).toBe(102400);
    expect(recurring(p)).toEqual(["price_monthly"]);
    expect(p.subscription_data?.trial_end).toBe(Date.UTC(2027, 10, 19, 18, 0) / 1000);
    expect(p.metadata?.christmas).toBe("yes");
    expect(p.metadata?.prepaid_months).toBe("12");
    expect(p.metadata?.first_monthly_charge).toBe("2027-11-19");
    expect(p.subscription_data?.metadata?.prepaid_months).toBe("12");
  });

  it("charges today exactly what the quote shows, for every plan", () => {
    const cases: [CheckoutInput, number][] = [
      [{ ...xmas, plan: "website_basic" }, 44000],
      [{ ...xmas, plan: "ai_only" }, 296000],
      [{ ...xmas, plan: "website_basic", addons: ["ai_receptionist"] }, 72000 + 12 * (2000 + 14400)],
      [{ ...xmas, addons: ["ai_receptionist"] }, 90000 + 12 * (5200 + 14400)],
    ];
    for (const [input, cents] of cases) expect(inlineTotalCents(build(input))).toBe(cents);
  });

  it("Premium AI has no price: no line, same charge as the plain AI tile", () => {
    const p = build({ ...xmas, plan: "ai_only", addons: ["ai_premium"] });
    expect(inline(p).map((l) => l[0]).join("|")).not.toMatch(/Premium/);
    expect(inlineTotalCents(p)).toBe(296000);
    expect(recurring(p)).toEqual(["price_ai", "price_ai_booking"]);
  });

  it("team members and Phone bookings are discounted too", () => {
    const team = build({ ...xmas, teamMembers: 2 });
    expect(inline(team)).toContainEqual(["Extra team members: setup", 2000, 2]);
    expect(inline(team).find((l) => String(l[0]).startsWith("Extra team members (")))
      .toEqual(["Extra team members (300 texts a month each): 12 months prepaid", 9600, 2]);
    expect(lines(team).find((l) => l.price === "price_team")?.quantity).toBe(2);
    const booking = build({ ...xmas, plan: "ai_only", addons: ["ai_booking"] });
    expect(inlineTotalCents(booking)).toBe(60000 + 20000 + 12 * (16000 + 2000));
  });

  it("keeps priority build ($249) and managed .ca domain ($5/mo) un-discounted even with CHRISTMAS", () => {
    const p = build({ ...xmas, plan: "website_basic", delivery: "priority", domain: "managed" });
    expect(inline(p)).toContainEqual(["Priority build (2 business days)", 24900, 1]);
    expect(inline(p)).toContainEqual([".ca domain registered and looked after for you: 12 months prepaid", 6000, 1]);
    expect(inlineTotalCents(p)).toBe(20000 + 24900 + 12 * (2000 + 500));
  });

  it("is a normal monthly order once the offer has ended", () => {
    const p = buildCheckoutSessionParams(xmas, config, new Date(Date.UTC(2027, 0, 1, 6, 0)));
    expect(p.subscription_data?.trial_end).toBeUndefined();
    expect(p.metadata?.christmas).toBe("no");
    expect(p.metadata?.promo_code).toBe("");
    expect(p.metadata?.billing_mode).toBe("monthly");
    expect(inlineTotalCents(p)).toBe(100000);
  });
});

describe("CHRISTMAS50: 50% off setup + 12-month repeating coupon, monthly cancel anytime (WEB-114)", () => {
  const xmas50: CheckoutInput = { ...base, code: "CHRISTMAS50" };
  const xmas60: CheckoutInput = { ...base, code: "CHRISTMAS60" };

  it("booking website: 50% setup inline + recurring monthly with coupon, no trial, billing_mode monthly", () => {
    const built = buildCheckout(xmas50, config, NOW);
    const p = built.params;
    expect(built.promoCode).toBe("CHRISTMAS50");
    expect(built.promoKind).toBe("monthly_50");
    expect(built.todayCents).toBe(50000 + 6500);
    expect(inline(p)).toEqual([["Custom Website + Booking: setup", 50000, 1]]);
    expect(recurring(p)).toEqual(["price_monthly"]);
    expect(p.subscription_data?.trial_end).toBeUndefined();
    expect(p.discounts).toEqual([{ coupon: "coupon_christmas50_12m" }]);
    expect(p.metadata?.christmas).toBe("yes");
    expect(p.metadata?.promo_code).toBe("CHRISTMAS50");
    expect(p.metadata?.billing_mode).toBe("monthly");
    expect(p.metadata?.prepaid_months).toBe("0");
    expect(p.metadata?.first_monthly_charge).toBe("2026-12-19");
    expect(p.expires_at).toBe((NOW.getTime() + 24 * 3600 * 1000) / 1000);
  });

  it("prefers STRIPE_PROMO_CHRISTMAS50 when configured, and throws when neither coupon nor promo is set", () => {
    const withPromo = build(xmas50, { ...config, promoChristmas50: "promo_christmas50" });
    expect(withPromo.discounts).toEqual([{ promotion_code: "promo_christmas50" }]);
    expect(() => build(xmas50, { ...config, couponChristmas50: undefined, promoChristmas50: undefined })).toThrow(/STRIPE_COUPON_CHRISTMAS50/);
  });

  it("CHRISTMAS60 produces the exact same prepaid year session as legacy CHRISTMAS with promo_code CHRISTMAS60", () => {
    const built60 = buildCheckout(xmas60, config, NOW);
    const builtLegacy = buildCheckout(xmas, config, NOW);
    expect(built60.todayCents).toBe(102400);
    expect(built60.params.metadata?.promo_code).toBe("CHRISTMAS60");
    expect(built60.params.metadata?.billing_mode).toBe("prepaid_year");
    expect(builtLegacy.params.metadata?.promo_code).toBe("CHRISTMAS60");
    expect(built60.params.discounts).toBeUndefined();
    expect(built60.params).toEqual(builtLegacy.params);
  });

  it("checkoutNote explains CHRISTMAS50 monthly clearly", async () => {
    const { checkoutNote } = await import("@/lib/checkout");
    const note = checkoutNote(null, "https://bookfront.ca", "CHRISTMAS50");
    expect(note).toContain("50% off setup and your first month with CHRISTMAS50");
    expect(note).toContain("cancel anytime");
    expect(note).toContain("30% off");
    expect(note).not.toContain("trial");
  });
});

describe("addMonthsUtc", () => {
  it("clamps to the month's end and crosses years", () => {
    expect(addMonthsUtc(new Date(Date.UTC(2028, 1, 29)), 12).toISOString().slice(0, 10)).toBe("2029-02-28");
    expect(addMonthsUtc(new Date(Date.UTC(2026, 11, 31)), 1).toISOString().slice(0, 10)).toBe("2027-01-31");
  });
});

/** A Stripe price as the check reads it: the regular CAD monthly amount for each test ID. */
const STRIPE_PRICES: Record<string, PriceFacts> = Object.fromEntries(
  ([
    ["price_monthly", 13000], ["price_basic", 5000], ["price_ai", 40000], ["price_ai_bundle", 36000],
    ["price_domain", 500], ["price_team", 2000], ["price_ai_booking", 5000],
  ] as const).map(([id, amount]) => [id, { unit_amount: amount, currency: "cad", recurring: { interval: "month", interval_count: 1 } }]),
);
const retrieveFrom = (prices: Record<string, PriceFacts>) => async (id: string) => {
  const p = prices[id];
  if (!p) throw new Error("No such price");
  return p;
};

describe("WEB-032: recurring Stripe prices are checked against lib/pricing.ts", () => {
  const everything: CheckoutInput = { ...base, addons: ["ai_receptionist", "ai_premium", "animated"], domain: "managed", teamMembers: 3 }; // premium and animated are ignored (no price)

  it("expects the regular monthly amount per unit (team members divided by quantity), also with CHRISTMAS", () => {
    for (const input of [everything, { ...everything, code: "CHRISTMAS" }]) {
      const { expectedRecurring } = buildCheckout(input, config, NOW);
      expect(expectedRecurring).toEqual([
        { priceId: "price_monthly", env: "STRIPE_PRICE_MONTHLY", unitAmount: 13000 },
        { priceId: "price_team", env: "STRIPE_PRICE_TEAM_MEMBER", unitAmount: 2000 },
        { priceId: "price_domain", env: "STRIPE_PRICE_MANAGED_DOMAIN", unitAmount: 500 },
        { priceId: "price_ai_bundle", env: "STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE", unitAmount: 36000 },
      ]);
    }
  });

  it("passes when every price matches", async () => {
    const { expectedRecurring } = buildCheckout(everything, config, NOW);
    expect(await findPriceMismatches(expectedRecurring, retrieveFrom(STRIPE_PRICES))).toEqual([]);
  });

  it("names the env var whose price has the wrong amount, currency or interval, or cannot be read", async () => {
    const { expectedRecurring } = buildCheckout(everything, config, NOW);
    const bad = {
      ...STRIPE_PRICES,
      price_monthly: { ...STRIPE_PRICES.price_monthly, unit_amount: 9999 },
      price_team: { ...STRIPE_PRICES.price_team, currency: "usd" },
      price_domain: { ...STRIPE_PRICES.price_domain, recurring: { interval: "year" } },
    };
    delete (bad as Record<string, PriceFacts>).price_ai_bundle;
    expect((await findPriceMismatches(expectedRecurring, retrieveFrom(bad))).sort()).toEqual([
      "STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE", "STRIPE_PRICE_MANAGED_DOMAIN", "STRIPE_PRICE_MONTHLY", "STRIPE_PRICE_TEAM_MEMBER",
    ]);
    const counted = { ...STRIPE_PRICES, price_team: { ...STRIPE_PRICES.price_team, recurring: { interval: "month", interval_count: 3 } }, price_domain: { ...STRIPE_PRICES.price_domain, recurring: null } };
    expect((await findPriceMismatches(expectedRecurring, retrieveFrom(counted))).sort()).toEqual(["STRIPE_PRICE_MANAGED_DOMAIN", "STRIPE_PRICE_TEAM_MEMBER"]);
  });

  it("gives today's charge in cents and compares a session total to it within one cent", () => {
    const built = buildCheckout(base, config, NOW);
    expect(built.todayCents).toBe(100000 + 13000);
    expect(sessionTotalMatches(112999, built.todayCents)).toBe(true);
    expect(sessionTotalMatches(113000, built.todayCents)).toBe(true);
    expect(sessionTotalMatches(112997, built.todayCents)).toBe(false);
    expect(sessionTotalMatches(null, built.todayCents)).toBe(false);
  });
});

describe("WEB-032: add-ons metadata comes from what was priced", () => {
  it("drops add-ons the plan does not include and unknown strings", () => {
    expect(build({ ...base, addons: ["ai_premium", "animated", "junk", "x".repeat(40)] }).metadata?.addons).toBe("");
    expect(build({ ...base, plan: "ai_only", addons: ["animated", "ai_premium", "ai_booking"] }).metadata?.addons).toBe("ai_booking");
    expect(build({ ...base, addons: ["ai_receptionist", "ai_premium", "ai_receptionist"] }).metadata?.addons).toBe("ai_receptionist");
  });

  it("keeps every metadata value at 500 characters or less, even with long names", () => {
    const long = "c".repeat(900);
    const p = build({ ...base, businessName: long, ownerName: long, city: long, instagram: long, referrer: long, phone: long });
    for (const value of Object.values(p.metadata ?? {})) expect(String(value).length).toBeLessThanOrEqual(500);
    expect(String(p.subscription_data?.metadata?.business_name).length).toBeLessThanOrEqual(500);
  });
});

describe("WEB-032: CHRISTMAS sessions close when the offer ends", () => {
  it("expires 24 hours ahead while the offer has longer to run, and has no expiry without the code", () => {
    expect(build(xmas).expires_at).toBe((NOW.getTime() + 24 * 3600 * 1000) / 1000);
    expect(build(base).expires_at).toBeUndefined();
  });

  it("expires at the offer's end on its last day", () => {
    const lastHours = new Date(CHRISTMAS_ENDS_MS - 3 * 3600 * 1000);
    expect(buildCheckoutSessionParams(xmas, config, lastHours).expires_at).toBe(CHRISTMAS_ENDS_MS / 1000);
  });

  it("refuses the code when less than Stripe's 30-minute minimum (plus margin) remains", () => {
    expect(() => buildCheckoutSessionParams(xmas, config, new Date(CHRISTMAS_ENDS_MS - 20 * 60 * 1000))).toThrow(ChristmasEndingError);
    expect(() => buildCheckoutSessionParams(xmas, config, new Date(CHRISTMAS_ENDS_MS - 40 * 60 * 1000))).not.toThrow();
  });
});

describe("Stripe calls the prepaid year a trial (Harry, 2026-11-20)", () => {
  it("explains the prepaid year above the pay button and links the refund policy on every order", async () => {
    const { checkoutNote } = await import("@/lib/checkout");
    const note = checkoutNote("2027-11-19", "https://bookfront.ca");
    expect(note).toContain("Today you pay the setup and your first 12 months up front");
    expect(note).toContain("nothing more is charged until November 19, 2027");
    expect(note).toContain("30% off");
    expect(note).toContain("[refund and cancellation policy](https://bookfront.ca/refund)");
    expect(note.length).toBeLessThan(500);
    const monthly = checkoutNote(null, "https://bookfront.ca");
    expect(monthly).not.toContain("trial");
    expect(monthly).toContain("full refund, setup included");
  });
});
