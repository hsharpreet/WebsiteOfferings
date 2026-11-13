import { NextResponse, type NextRequest } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { buildCheckoutSessionParams, type CheckoutInput } from "@/lib/checkout";

/**
 * Creates a Stripe Checkout Session for a new shop and returns its URL (ADR 0011).
 * Service-role call site; returns 501 until Stripe is configured so the UI can fall back
 * gracefully. Persisting the site_request is handled by the webhook (Slice 3).
 */
export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  let input: CheckoutInput;
  try {
    input = (await req.json()) as CheckoutInput;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  if (!input?.email || !input?.businessName || !input?.businessType) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }

  const config = {
    priceSetup: process.env.STRIPE_PRICE_SETUP!,
    pricePriority: process.env.STRIPE_PRICE_PRIORITY!,
    priceMonthly: process.env.STRIPE_PRICE_MONTHLY!,
    priceAiReceptionist: process.env.STRIPE_PRICE_AI_RECEPTIONIST!,
    priceAiSetup: process.env.STRIPE_PRICE_AI_SETUP ?? "",
    priceAiPremium: process.env.STRIPE_PRICE_AI_PREMIUM ?? "",
    priceManagedDomain: process.env.STRIPE_PRICE_MANAGED_DOMAIN ?? "",
    couponChristmas: process.env.STRIPE_COUPON_CHRISTMAS || undefined,
    couponChristmasMonthly: process.env.STRIPE_COUPON_CHRISTMAS_MONTHLY || undefined,
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? new URL(req.url).origin,
  };

  try {
    const stripe = getStripe();
    const session = await stripe.checkout.sessions.create(
      buildCheckoutSessionParams(input, config),
    );
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] stripe error", err);
    return NextResponse.json({ error: "stripe_error" }, { status: 502 });
  }
}
