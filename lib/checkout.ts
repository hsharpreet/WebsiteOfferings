import type Stripe from "stripe";
import { isChristmasCode, type DomainChoice, type Plan } from "@/lib/pricing";

/**
 * Builds the Stripe Checkout Session for a new shop (ADR 0011).
 *
 * We charge the ONE-TIME fees now, in `payment` mode, and save the card
 * (`setup_future_usage`) so the monthly subscription can be started at go-live — not at
 * signup. The chosen plan (monthly, AI receptionist, Premium AI, managed domain) rides along in
 * `metadata` so the go-live step knows what subscription to create.
 * - Website plan: due now = website setup (+ priority) (+ AI setup when the AI is added).
 * - AI-only plan: due now = AI setup.
 * CHRISTMAS is 60% off every one-time fee here (`couponChristmas`, a once coupon), and 60% off
 * the monthly fees for 12 months, applied when the go-live subscription is created
 * (`couponChristmasMonthly`, a 12-month repeating coupon restricted to the discounted products,
 * so the Premium AI model stays at full price).
 *
 * This is a pure function (no network, no env reads) so the money logic is unit-tested.
 */
export interface CheckoutInput {
  businessName: string;
  businessType: string;
  ownerName: string;
  email: string;
  phone: string;
  /** Ticked the optional box for Bookfront's own sign-up texts. Defaults to false. */
  smsOptIn?: boolean;
  city: string;
  instagram?: string;
  /** Business address, for the map pin. Optional. */
  address?: string;
  /** Tax or GST number to show on the site, if they want it shown. Optional. */
  taxInfo?: string;
  /** Free-text instructions or questions for us. Optional; capped at NOTES_MAX. */
  notes?: string;
  /** Defaults to "website". */
  plan?: Plan;
  addons: string[];
  delivery: "standard" | "priority";
  domain?: DomainChoice;
  /** The domain they already own, when domain === "own" (we connect it). */
  ownDomain?: string;
  /** Site languages chosen at intake (two included). */
  languages?: string[];
  code: string;
  referrer?: string;
}

export interface CheckoutConfig {
  priceSetup: string;
  pricePriority: string;
  priceMonthly: string;
  priceAiReceptionist: string;
  /** One-time AI receptionist setup (charged on the AI-only plan). */
  priceAiSetup: string;
  priceAiPremium: string;
  priceManagedDomain: string;
  /** Stripe coupon id for the one-time fees. If absent, Stripe's promo field is shown. */
  couponChristmas?: string;
  /** Stripe coupon id for the go-live subscription (60% off for 12 months). */
  couponChristmasMonthly?: string;
  appUrl: string;
}

/** Stripe caps a metadata value at 500 characters, so the notes span two keys. */
export const NOTES_MAX = 1000;

export function buildCheckoutSessionParams(
  input: CheckoutInput,
  config: CheckoutConfig,
): Stripe.Checkout.SessionCreateParams {
  const plan: Plan = input.plan ?? "website";
  const withWebsite = plan === "website";
  const hasAI = !withWebsite || input.addons.includes("ai_receptionist");
  const hasPremium = hasAI && input.addons.includes("ai_premium");
  const managedDomain = withWebsite && input.domain === "managed";
  const christmas = isChristmasCode(input.code);
  const notes = (input.notes ?? "").trim().slice(0, NOTES_MAX);

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = withWebsite
    ? [{ price: config.priceSetup, quantity: 1 }]
    : [{ price: config.priceAiSetup, quantity: 1 }];
  if (withWebsite && input.delivery === "priority") {
    lineItems.push({ price: config.pricePriority, quantity: 1 });
  }
  if (withWebsite && hasAI) {
    lineItems.push({ price: config.priceAiSetup, quantity: 1 });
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
      sms_opt_in: input.smsOptIn === true ? "yes" : "no",
      city: input.city,
      instagram: input.instagram ?? "",
      address: (input.address ?? "").slice(0, 200),
      tax_info: (input.taxInfo ?? "").slice(0, 100),
      notes: notes.slice(0, 500),
      notes_2: notes.slice(500),
      plan,
      delivery: withWebsite ? input.delivery : "",
      domain: withWebsite ? (input.domain ?? "subdomain") : "",
      own_domain: withWebsite && input.domain === "own" ? (input.ownDomain ?? "").slice(0, 200) : "",
      languages: withWebsite ? (input.languages ?? []).join(",").slice(0, 200) : "",
      addons: input.addons.join(","),
      referrer: input.referrer ?? "",
      christmas: christmas ? "yes" : "no",
      // Carried for the go-live subscription step:
      plan_monthly_price: withWebsite ? config.priceMonthly : "",
      plan_ai_price: hasAI ? config.priceAiReceptionist : "",
      plan_ai_premium_price: hasPremium ? config.priceAiPremium : "",
      plan_domain_price: managedDomain ? config.priceManagedDomain : "",
      plan_coupon: christmas ? (config.couponChristmasMonthly ?? "") : "",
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
