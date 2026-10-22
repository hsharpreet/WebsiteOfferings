import { describe, expect, it } from "vitest";
import { buildCheckoutSessionParams, type CheckoutConfig, type CheckoutInput } from "@/lib/checkout";

const config: CheckoutConfig = {
  priceSetup: "price_setup",
  pricePriority: "price_priority",
  priceMonthly: "price_monthly",
  priceAiReceptionist: "price_ai",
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

describe("buildCheckoutSessionParams", () => {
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
});
