import { describe, expect, it } from "vitest";
import { buildCheckoutSessionParams, type CheckoutConfig, type CheckoutInput } from "@/lib/checkout";

const config: CheckoutConfig = {
  priceSetup: "price_setup",
  pricePriority: "price_priority",
  priceMonthly: "price_monthly",
  priceAiReceptionist: "price_ai",
  priceAiSetup: "price_ai_setup",
  priceAiPremium: "price_ai_premium",
  priceManagedDomain: "price_domain",
  couponChristmas: "coupon_xmas",
  couponChristmasMonthly: "coupon_xmas_12m",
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
    const p = buildCheckoutSessionParams({ ...base, address: long, taxInfo: long, notes: long }, config);
    for (const value of Object.values(p.metadata ?? {})) {
      expect(String(value).length).toBeLessThanOrEqual(500);
    }
  });

  it("charges the one-time setup in payment mode and saves the card", () => {
    const p = buildCheckoutSessionParams(base, config);
    expect(p.mode).toBe("payment");
    expect(p.line_items).toEqual([{ price: "price_setup", quantity: 1 }]);
    expect(p.payment_intent_data?.setup_future_usage).toBe("off_session");
    expect(p.customer_email).toBe("jordan@example.com");
  });

  it("adds the priority line item only when priority is chosen", () => {
    const standard = buildCheckoutSessionParams(base, config);
    expect(standard.line_items).toHaveLength(1);
    const priority = buildCheckoutSessionParams({ ...base, delivery: "priority" }, config);
    expect(priority.line_items).toEqual([
      { price: "price_setup", quantity: 1 },
      { price: "price_priority", quantity: 1 },
    ]);
  });

  it("applies the CHRISTMAS coupon when the code matches and a coupon is configured", () => {
    const p = buildCheckoutSessionParams(base, config);
    expect(p.discounts).toEqual([{ coupon: "coupon_xmas" }]);
    expect(p.allow_promotion_codes).toBeUndefined();
  });

  it("falls back to the Stripe promo field when no code / no coupon configured", () => {
    const noCode = buildCheckoutSessionParams({ ...base, code: "" }, config);
    expect(noCode.allow_promotion_codes).toBe(true);
    expect(noCode.discounts).toBeUndefined();

    const noCoupon = buildCheckoutSessionParams(base, { ...config, couponChristmas: undefined });
    expect(noCoupon.allow_promotion_codes).toBe(true);
    expect(noCoupon.discounts).toBeUndefined();
  });

  it("carries the plan and the AI add-on choice in metadata for the go-live step", () => {
    const withAI = buildCheckoutSessionParams({ ...base, addons: ["ai_receptionist"] }, config);
    expect(withAI.metadata?.plan_monthly_price).toBe("price_monthly");
    expect(withAI.metadata?.plan_ai_price).toBe("price_ai");
    expect(withAI.metadata?.addons).toBe("ai_receptionist");
    expect(withAI.metadata?.christmas).toBe("yes");

    const withoutAI = buildCheckoutSessionParams(base, config);
    expect(withoutAI.metadata?.plan_ai_price).toBe("");
  });

  it("charges the AI setup with the website setup when the AI receptionist is added", () => {
    const p = buildCheckoutSessionParams({ ...base, addons: ["ai_receptionist"] }, config);
    expect(p.line_items).toEqual([
      { price: "price_setup", quantity: 1 },
      { price: "price_ai_setup", quantity: 1 },
    ]);
  });

  it("carries the 12-month coupon for the go-live subscription only when CHRISTMAS was used", () => {
    expect(buildCheckoutSessionParams(base, config).metadata?.plan_coupon).toBe("coupon_xmas_12m");
    expect(buildCheckoutSessionParams({ ...base, code: "" }, config).metadata?.plan_coupon).toBe("");
  });

  it("records Premium AI and the managed domain for the go-live subscription", () => {
    const p = buildCheckoutSessionParams(
      { ...base, addons: ["ai_receptionist", "ai_premium"], domain: "managed" },
      config,
    );
    expect(p.metadata?.plan_ai_premium_price).toBe("price_ai_premium");
    expect(p.metadata?.plan_domain_price).toBe("price_domain");
    expect(p.metadata?.domain).toBe("managed");
  });

  it("records the customer's own domain and chosen languages for the build", () => {
    const p = buildCheckoutSessionParams(
      { ...base, domain: "own", ownDomain: "northlinebarber.ca", languages: ["English", "French"] },
      config,
    );
    expect(p.metadata?.own_domain).toBe("northlinebarber.ca");
    expect(p.metadata?.languages).toBe("English,French");
  });
});

describe("buildCheckoutSessionParams — AI receptionist on its own", () => {
  const aiOnly: CheckoutInput = { ...base, plan: "ai_only", delivery: "priority", domain: "managed" };

  it("charges only the one-time AI setup now — no website setup, no priority", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(p.line_items).toEqual([{ price: "price_ai_setup", quantity: 1 }]);
  });

  it("applies the CHRISTMAS coupon to the AI setup too", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(p.discounts).toEqual([{ coupon: "coupon_xmas" }]);
    expect(p.allow_promotion_codes).toBeUndefined();
    expect(p.metadata?.christmas).toBe("yes");
  });

  it("carries the AI plan, with no website or domain prices", () => {
    const p = buildCheckoutSessionParams(aiOnly, config);
    expect(p.metadata?.plan).toBe("ai_only");
    expect(p.metadata?.plan_ai_price).toBe("price_ai");
    expect(p.metadata?.plan_monthly_price).toBe("");
    expect(p.metadata?.plan_domain_price).toBe("");
  });
});
