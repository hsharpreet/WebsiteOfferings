import type Stripe from "stripe";
import { isChristmasCode } from "@/lib/pricing";

/**
 * Builds the Stripe Checkout Session for a new shop (ADR 0011).
 *
 * We charge the ONE-TIME setup (+ optional priority) now, in `payment` mode, and save the
 * card (`setup_future_usage`) so the monthly subscription can be started at go-live — not at
 * signup. The chosen plan (monthly + AI add-on) rides along in `metadata` so the go-live step
 * knows what subscription to create. Priority is a flat fee and is never discounted; configure
 * the CHRISTMAS coupon in Stripe to apply only to setup/monthly/AI products.
 *
 * This is a pure function (no network, no env reads) so the money logic is unit-tested.
 */
export interface CheckoutInput {
  businessName: string;
  businessType: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  instagram?: string;
  addons: string[];
  delivery: "standard" | "priority";
  code: string;
  referrer?: string;
}

export interface CheckoutConfig {
  priceSetup: string;
  pricePriority: string;
  priceMonthly: string;
  priceAiReceptionist: string;
  /** Stripe coupon id for the one-time setup discount. If absent, Stripe's promo field is shown. */
  couponChristmas?: string;
  appUrl: string;
}

export function buildCheckoutSessionParams(
  input: CheckoutInput,
  config: CheckoutConfig,
): Stripe.Checkout.SessionCreateParams {
  const hasAI = input.addons.includes("ai_receptionist");
  const christmas = isChristmasCode(input.code);

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
    { price: config.priceSetup, quantity: 1 },
  ];
  if (input.delivery === "priority") {
    lineItems.push({ price: config.pricePriority, quantity: 1 });
  }

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    customer_email: input.email,
    line_items: lineItems,
    // Save the card so the monthly subscription can start at go-live.
    payment_intent_data: { setup_future_usage: "off_session" },
    success_url: `${config.appUrl}/request/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.appUrl}/request?canceled=1`,
    metadata: {
      business_name: input.businessName,
      business_type: input.businessType,
      owner_name: input.ownerName,
      phone: input.phone,
      city: input.city,
      instagram: input.instagram ?? "",
      delivery: input.delivery,
      addons: input.addons.join(","),
      referrer: input.referrer ?? "",
      christmas: christmas ? "yes" : "no",
      // Carried for the go-live subscription step:
      plan_monthly_price: config.priceMonthly,
      plan_ai_price: hasAI ? config.priceAiReceptionist : "",
    },
  };

  // Stripe forbids `discounts` together with `allow_promotion_codes`.
  if (christmas && config.couponChristmas) {
    params.discounts = [{ coupon: config.couponChristmas }];
  } else {
    params.allow_promotion_codes = true;
  }

  return params;
}
