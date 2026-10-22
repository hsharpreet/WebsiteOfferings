import Stripe from "stripe";

/**
 * Lazy server-side Stripe client. Never import this into client components.
 * The key is read at call time so the app builds and runs (with checkout disabled)
 * before Stripe is configured. See ADR 0011.
 */
let client: Stripe | null = null;

export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
  if (!client) client = new Stripe(key);
  return client;
}

/** True once the keys and the core price IDs are present. Gate the checkout route on this. */
export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_PRICE_SETUP &&
      process.env.STRIPE_PRICE_MONTHLY,
  );
}
