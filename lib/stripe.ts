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

/**
 * True once the key and the core recurring price are present. Gate the checkout route on this.
 * Setup fees are inline amounts since ADR 0021, so STRIPE_PRICE_SETUP is no longer needed.
 */
export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_MONTHLY);
}

/** How long a retrieved Stripe price is trusted before it is read again (WEB-032). */
export const PRICE_CACHE_MS = 5 * 60 * 1000;
const priceCache = new Map<string, { at: number; price: Stripe.Price }>();

/**
 * A recurring price from Stripe, cached in memory for a few minutes so a checkout does not pay
 * one Stripe round-trip per monthly item. Used to check the env price IDs against lib/pricing.ts.
 */
export async function retrievePriceCached(id: string, now: number = Date.now()): Promise<Stripe.Price> {
  const hit = priceCache.get(id);
  if (hit && now - hit.at < PRICE_CACHE_MS) return hit.price;
  const price = await getStripe().prices.retrieve(id);
  priceCache.set(id, { at: now, price });
  return price;
}

/** For tests. */
export function clearPriceCache(): void {
  priceCache.clear();
}
