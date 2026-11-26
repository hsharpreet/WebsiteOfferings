/**
 * Paid Checkout session → Purchase value for the Meta Pixel (WEB-078).
 * Server only. Returns the amount and the session id. Never returns a name, email, or phone.
 */

import { getStripe, isStripeConfigured } from "@/lib/stripe";

const SESSION_RE = /^cs_[A-Za-z0-9_]{10,200}$/;

export interface PurchaseHit {
  eventId: string;
  /** Dollars CAD, converted from Stripe cents. */
  value: number;
}

export function purchaseFromAmounts(input: {
  id: string;
  amountTotal: number | null;
  currency: string | null;
  paymentStatus: string | null;
}): PurchaseHit | null {
  if (input.paymentStatus !== "paid") return null;
  if (!SESSION_RE.test(input.id)) return null;
  if (input.currency && input.currency.toLowerCase() !== "cad") return null;
  if (input.amountTotal == null || !Number.isInteger(input.amountTotal) || input.amountTotal < 0) return null;
  return { eventId: input.id, value: input.amountTotal / 100 };
}

/** Null when the id is not a paid CAD Checkout session. Swallows Stripe errors. */
export async function purchaseForSession(sessionId: string): Promise<PurchaseHit | null> {
  if (!SESSION_RE.test(sessionId) || !isStripeConfigured()) return null;
  const session = await getStripe().checkout.sessions.retrieve(sessionId).catch(() => null);
  if (!session) return null;
  return purchaseFromAmounts({
    id: session.id,
    amountTotal: session.amount_total,
    currency: session.currency,
    paymentStatus: session.payment_status,
  });
}
