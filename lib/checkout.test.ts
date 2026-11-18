import { describe, expect, it } from "vitest";
import { buildCheckoutSessionParams, type CheckoutConfig, type CheckoutInput } from "@/lib/checkout";

const config: CheckoutConfig = {
  priceSetup: "price_setup",
  pricePriority: "price_priority",
  priceMonthly: "price_monthly",
  priceAiReceptionist: "price_ai",
  priceAiReceptionistBundle: "price_ai_bundle",
  priceAiSetup: "price_ai_setup",
  priceAiPremium: "price_ai_premium",
  priceManagedDomain: "price_domain",
  priceAnimated: "price_animated",
  priceSetupBasic: "price_setup_basic",
  couponChristmas: "coupon_xmas",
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
  code: "CHRISTMAS",
};

const prices = (p: ReturnType<typeof buildCheckoutSessionParams>) => (p.line_items ?? []).map((l) => l.price);

describe("buildCheckoutSessionParams", () => {
  it("carries the address, tax info and notes, splitting long notes across two keys", () => {
    const notes = "a".repeat(700);
    const p = buildCheckoutSessionParams({ ...base, address: "12 Main St", taxInfo: "GST 123", notes }, config);
    expect(p.metadata?.address).toBe("12 Main St");
    expect(p.metadata?.tax_info).toBe("GST 123");
    expect(p.metadata?.notes).toHaveLength(500);
    expect(p.metadata?.notes_2).toHaveLength(200);
  });

  it("records the SMS opt-in only when it was ticked", () => {
    expect(buildCheckoutSessionParams(base, config).metadata?.sms_opt_in).toBe("no");
    expect(buildCheckoutSessionParams({ ...base, smsOptIn: true }, config).metadata?.sms_opt_in).toBe("yes");
  });

  it("never exceeds Stripe's 500-character limit on any metadata value", () => {
    const long = "b".repeat(5000);
    const p = buildCheckoutSessionParams(
      { ...base, address: long, taxInfo: long, notes: long, domain: "managed", wantedDomain: long },
      config,
    );
    for (const value of Object.values(p.metadata ?? {})) {
      expect(String(value).length).toBeLessThanOrEqual(500);
    }
  });

  it("adds the animated design monthly on a website plan, and never on the AI receptionist alone", () => {
    const basic = buildCheckoutSessionParams({ ...base, plan: "website_basic", addons: ["animated"] }, { ...config, priceMonthlyBasic: "price_basic" });
    expect(prices(basic)).toEqual(["price_setup_basic", "price_basic", "price_animated"]);
    const aiOnly = buildCheckoutSessionParams({ ...base, plan: "ai_only", addons: ["animated"] }, config);
    expect(prices(aiOnly)).not.toContain("price_animated");
    expect(() => buildCheckoutSessionParams({ ...base, addons: ["animated"] }, { ...config, priceAnimated: undefined })).toThrow();
  });

  it("charges the setup today and sets up the monthly plan in the same checkout", () => {
    const p = buildCheckoutSessionParams(base, config);
    expect(p.mode).toBe("subscription");
    expect(prices(p)).toEqual(["price_setup", "price_monthly"]);
    expect(p.customer_email).toBe("jordan@example.com");
  });

  it("bills the first month today with no trial: monthly billing runs from the order date", () => {
    const standard = buildCheckoutSessionParams(base, config);
    expect(standard.subscription_data?.trial_period_days).toBeUndefined();
    expect(standard.metadata?.trial_days).toBeUndefined();
  });

  it("adds the priority line item only when priority is chosen", () => {
    expect(prices(buildCheckoutSessionParams(base, config))).not.toContain("price_priority");
    const priority = buildCheckoutSessionParams({ ...base, delivery: "priority" }, config);
    expect(prices(priority)).toEqual(["price_setup", "price_priority", "price_monthly"]);
  });

  it("applies the CHRISTMAS coupon when the code matches and a coupon is configured", () => {
    const p = buildCheckoutSessionParams(base, config);
    expect(p.discounts).toEqual([{ coupon: "coupon_xmas" }]);
    expect(p.allow_promotion_codes).toBeUndefined();
    expect(p.metadata?.christmas).toBe("yes");
  });

  it("falls back to the Stripe promo field when no code / no coupon configured", () => {
    const noCode = buildCheckoutSessionParams({ ...base, code: "" }, config);
    expect(noCode.allow_promotion_codes).toBe(true);
    expect(noCode.discounts).toBeUndefined();

    const noCoupon = buildCheckoutSessionParams(base, { ...config, couponChristmas: undefined });
    expect(noCoupon.allow_promotion_codes).toBe(true);
    expect(noCoupon.discounts).toBeUndefined();
  });

  it("with a website, adds the AI setup today and the AI monthly at the bundle price", () => {
    const p = buildCheckoutSessionParams({ ...base, addons: ["ai_receptionist"] }, config);
    expect(prices(p)).toEqual(["price_setup", "price_ai_setup", "price_monthly", "price_ai_bundle"]);
    expect(p.metadata?.addons).toBe("ai_receptionist");
  });

  it("falls back to the regular AI price when no bundle price is configured", () => {
    const p = buildCheckoutSessionParams({ ...base, addons: ["ai_receptionist"] }, { ...config, priceAiReceptionistBundle: undefined });
    expect(prices(p)).toContain("price_ai");
  });

  it("adds Premium AI and the managed domain as monthly items, with the wanted name", () => {
    const p = buildCheckoutSessionParams(
      { ...base, addons: ["ai_receptionist", "ai_premium"], domain: "managed", wantedDomain: "northlinebarber.ca" },
      config,
    );
    expect(prices(p)).toEqual(["price_setup", "price_ai_setup", "price_monthly", "price_domain", "price_ai_bundle", "price_ai_premium"]);
    expect(p.metadata?.domain).toBe("managed");
    expect(p.metadata?.wanted_domain).toBe("northlinebarber.ca");
  });

  it("ignores Premium AI when the AI receptionist was not chosen", () => {
    const p = buildCheckoutSessionParams({ ...base, addons: ["ai_premium"] }, config);
    expect(prices(p)).not.toContain("price_ai_premium");
  });

  it("records the customer's own domain and chosen languages for the build", () => {
    const p = buildCheckoutSessionParams(
      { ...base, domain: "own", ownDomain: "northlinebarber.ca", languages: ["English", "French"] },
      config,
    );
    expect(p.metadata?.own_domain).toBe("northlinebarber.ca");
    expect(p.metadata?.languages).toBe("English,French");
    expect(prices(p)).not.toContain("price_domain");
  });
});

describe("buildCheckoutSessionParams — AI receptionist on its own", () => {
  const aiOnly: CheckoutInput = { ...base, plan: "ai_only", delivery: "priority", domain: "managed" };

  it("charges the AI setup today and the regular AI monthly: no website, priority or domain", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(prices(p)).toEqual(["price_ai_setup", "price_ai"]);
    expect(p.subscription_data?.trial_period_days).toBeUndefined();
  });

  it("applies the CHRISTMAS coupon to the AI plan too", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(p.discounts).toEqual([{ coupon: "coupon_xmas" }]);
    expect(p.allow_promotion_codes).toBeUndefined();
  });

  it("carries the AI plan with no website details", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(p.metadata?.plan).toBe("ai_only");
    expect(p.metadata?.delivery).toBe("");
    expect(p.metadata?.domain).toBe("");
  });
});

describe("buildCheckoutSessionParams: the Website plan without booking", () => {
  it("charges the basic monthly price, never the booking one, and declines Managed Payments", () => {
    const p = buildCheckoutSessionParams({ ...base, plan: "website_basic" }, { ...config, priceMonthlyBasic: "price_basic" });
    expect(prices(p)).toContain("price_basic");
    expect(prices(p)).not.toContain(config.priceMonthly);
    expect(p.metadata?.plan).toBe("website_basic");
    expect((p as unknown as { managed_payments: { enabled: boolean } }).managed_payments.enabled).toBe(false);
  });
  it("refuses to build a checkout when the basic price is not configured", () => {
    expect(() => buildCheckoutSessionParams({ ...base, plan: "website_basic" }, { ...config, priceMonthlyBasic: undefined })).toThrow();
    expect(() => buildCheckoutSessionParams({ ...base, plan: "website_basic" }, { ...config, priceMonthlyBasic: "price_basic", priceSetupBasic: undefined })).toThrow();
  });
  it("uses the $150 basic setup on the Business website and the $200 one with booking", () => {
    expect(prices(buildCheckoutSessionParams({ ...base, plan: "website_basic" }, { ...config, priceMonthlyBasic: "price_basic" }))[0]).toBe("price_setup_basic");
    expect(prices(buildCheckoutSessionParams(base, config))[0]).toBe("price_setup");
  });
});
