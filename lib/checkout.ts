import type Stripe from "stripe";
import { hasWebsite, isChristmasCode, type DomainChoice, type Plan } from "@/lib/pricing";

/**
 * Builds the Stripe Checkout Session for a new shop (ADR 0011, ADR 0016).
 *
 * One checkout, in `subscription` mode, no trial (ADR 0020): the first invoice is the FIRST-MONTH
 * FEE, i.e. the one-time setup part(s) plus the first month of every monthly item. Stripe then
 * bills the monthly items again on the same day each month.
 * - Website plan: setup for that plan (+ priority) (+ AI setup when the AI is added) + monthlies.
 * - AI-only plan: AI setup + AI monthly.
 * CHRISTMAS is one coupon (`couponChristmas`): 60% off, repeating, restricted to the discounted
 * products, so it takes 60% off today's one-time fees and off the monthly fees for the first
 * 12 billed months, and leaves the Premium AI model at full price.
 * With a website the AI receptionist uses the bundle price (10% off).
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
  /** The .ca name they would like us to register, when domain === "managed". */
  wantedDomain?: string;
  /** Site languages chosen at intake (two included). */
  languages?: string[];
  code: string;
  referrer?: string;
}

export interface CheckoutConfig {
  /** Setup part of the first-month fee, Business website with booking ($200). */
  priceSetup: string;
  /** Setup part of the first-month fee, Business website without booking ($150). Same product as priceSetup. */
  priceSetupBasic?: string;
  pricePriority: string;
  priceMonthly: string;
  /** Monthly price of the Website plan without booking. Same Stripe product as `priceMonthly`, so the coupon covers it. */
  priceMonthlyBasic?: string;
  priceAiReceptionist: string;
  /** AI receptionist monthly at the bundle rate (with a website). Falls back to the regular price. */
  priceAiReceptionistBundle?: string;
  /** One-time AI receptionist setup. */
  priceAiSetup: string;
  priceAiPremium: string;
  priceManagedDomain: string;
  /** Monthly "Animated design" upgrade ($9.99), a price on the website monthly product so CHRISTMAS covers it. */
  priceAnimated?: string;
  /** Stripe coupon id for CHRISTMAS. If absent, Stripe's promo field is shown. */
  couponChristmas?: string;
  appUrl: string;
}

/** Stripe caps a metadata value at 500 characters, so the notes span two keys. */
export const NOTES_MAX = 1000;

export function buildCheckoutSessionParams(
  input: CheckoutInput,
  config: CheckoutConfig,
): Stripe.Checkout.SessionCreateParams {
  const plan: Plan = input.plan ?? "website";
  const withWebsite = hasWebsite(plan);
  if (plan === "website_basic" && !config.priceMonthlyBasic) throw new Error("STRIPE_PRICE_MONTHLY_BASIC is not set");
  if (plan === "website_basic" && !config.priceSetupBasic) throw new Error("STRIPE_PRICE_SETUP_BASIC is not set");
  const hasAI = !withWebsite || input.addons.includes("ai_receptionist");
  const hasPremium = hasAI && input.addons.includes("ai_premium");
  const managedDomain = withWebsite && input.domain === "managed";
  const christmas = isChristmasCode(input.code);
  const notes = (input.notes ?? "").trim().slice(0, NOTES_MAX);

  // One-time parts of the first-month fee.
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  if (withWebsite) {
    lineItems.push({ price: plan === "website_basic" ? (config.priceSetupBasic as string) : config.priceSetup, quantity: 1 });
    if (input.delivery === "priority") lineItems.push({ price: config.pricePriority, quantity: 1 });
  }
  if (hasAI) lineItems.push({ price: config.priceAiSetup, quantity: 1 });

  // Monthly fees: the first one is on today's invoice, then the same day every month.
  if (withWebsite) lineItems.push({ price: plan === "website_basic" ? config.priceMonthlyBasic : config.priceMonthly, quantity: 1 });
  if (withWebsite && input.addons.includes("animated")) {
    if (!config.priceAnimated) throw new Error("STRIPE_PRICE_ANIMATED is not set");
    lineItems.push({ price: config.priceAnimated, quantity: 1 });
  }
  if (managedDomain && config.priceManagedDomain) lineItems.push({ price: config.priceManagedDomain, quantity: 1 });
  if (hasAI) {
    const aiPrice = withWebsite ? (config.priceAiReceptionistBundle || config.priceAiReceptionist) : config.priceAiReceptionist;
    lineItems.push({ price: aiPrice, quantity: 1 });
  }
  if (hasPremium && config.priceAiPremium) lineItems.push({ price: config.priceAiPremium, quantity: 1 });

  const metadata: Record<string, string> = {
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
    wanted_domain: managedDomain ? (input.wantedDomain ?? "").slice(0, 200) : "",
    languages: withWebsite ? (input.languages ?? []).join(",").slice(0, 200) : "",
    addons: input.addons.join(","),
    referrer: input.referrer ?? "",
    christmas: christmas ? "yes" : "no",
  };

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    customer_email: input.email,
    line_items: lineItems,
    subscription_data: {
      // The business name on the subscription makes it easy to find at go-live.
      description: input.businessName.slice(0, 200),
      metadata: { business_name: input.businessName, plan, christmas: christmas ? "yes" : "no" },
    },
    success_url: `${config.appUrl}/request/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.appUrl}/request?canceled=1`,
    metadata,
  };

  // We are the seller, not Stripe. With Managed Payments on, Stripe (as "Link") becomes the merchant of
  // record: it adds GST, sends receipts in Link's name and charges 3.5% more. The first real payment
  // (2026-11-15) went through that way without our asking, so every checkout now says no explicitly.
  (params as Stripe.Checkout.SessionCreateParams & { managed_payments?: { enabled: boolean } }).managed_payments = { enabled: false };

  // Stripe forbids `discounts` together with `allow_promotion_codes`.
  if (christmas && config.couponChristmas) {
    params.discounts = [{ coupon: config.couponChristmas }];
  } else {
    params.allow_promotion_codes = true;
  }

  return params;
}
