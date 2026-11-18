import { NextResponse, type NextRequest } from "next/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { buildCheckoutSessionParams, type CheckoutInput } from "@/lib/checkout";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { dbCount, isDbConfigured } from "@/lib/db";
import { CHRISTMAS_CAP, isChristmasCode } from "@/lib/pricing";

/**
 * WEB-030: the CHRISTMAS offer is for the first 1,000 businesses. Paid live sign-ups record the code
 * (signups.record.code). If the count cannot be read, the offer stays open rather than blocking a sale.
 */
async function christmasIsFull(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try {
    return (await dbCount("signups", "mode=eq.live&record->>code=eq.CHRISTMAS")) >= CHRISTMAS_CAP;
  } catch (err) {
    console.error("[checkout] could not count CHRISTMAS sign-ups", err);
    return false;
  }
}

/**
 * Creates a Stripe Checkout Session for a new shop and returns its URL (ADR 0011).
 * Service-role call site; returns 501 until Stripe is configured so the UI can fall back
 * gracefully. The sign-up is emailed to us by the Stripe webhook (app/api/stripe/webhook).
 */
export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }
  // A real customer starts a checkout once or twice. This stops a script from filling Stripe with unpaid sessions.
  if (!allowRequest(`checkout:${clientIp(req.headers)}`, 12, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  let input: CheckoutInput;
  try {
    const raw = await req.text();
    if (raw.length > 20_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
    input = JSON.parse(raw) as CheckoutInput;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  if (!input?.email || !input?.businessName || !input?.businessType) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
  if (!text(input.email, 200) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email) || !text(input.businessName, 200) || !text(input.businessType, 60) || !Array.isArray(input.addons)) {
    return NextResponse.json({ error: "invalid_fields" }, { status: 400 });
  }

  if (isChristmasCode(input.code ?? "") && (await christmasIsFull())) {
    return NextResponse.json({ error: "offer_full" }, { status: 409 });
  }

  const config = {
    priceSetup: process.env.STRIPE_PRICE_SETUP!,
    pricePriority: process.env.STRIPE_PRICE_PRIORITY!,
    priceMonthly: process.env.STRIPE_PRICE_MONTHLY!,
    priceMonthlyBasic: process.env.STRIPE_PRICE_MONTHLY_BASIC || undefined,
    priceSetupBasic: process.env.STRIPE_PRICE_SETUP_BASIC || undefined,
    priceAiReceptionist: process.env.STRIPE_PRICE_AI_RECEPTIONIST!,
    priceAiReceptionistBundle: process.env.STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE || undefined,
    priceAiSetup: process.env.STRIPE_PRICE_AI_SETUP ?? "",
    priceAiPremium: process.env.STRIPE_PRICE_AI_PREMIUM ?? "",
    priceManagedDomain: process.env.STRIPE_PRICE_MANAGED_DOMAIN ?? "",
    priceAnimated: process.env.STRIPE_PRICE_ANIMATED || undefined,
    couponChristmas: process.env.STRIPE_COUPON_CHRISTMAS || undefined,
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
