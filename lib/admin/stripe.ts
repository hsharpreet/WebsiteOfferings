/**
 * Strictly read-only, server-side Stripe reader for /admin (WEB-081).
 * NEVER performs writes, NEVER creates refunds, NEVER returns secret keys.
 * Degrades gracefully when Stripe is unconfigured, key mode mismatches a test/live row, or Stripe errors.
 */
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import {
  stripeDashboardCustomerUrl,
  stripeDashboardPaymentUrl,
} from "@/lib/admin/normalize";
import type { StripeCustomerSummary, StripePaymentItem } from "@/lib/admin/types";

export interface ReadOnlyStripeClient {
  subscriptions: {
    retrieve: (id: string) => Promise<Stripe.Subscription>;
  };
  charges: {
    list: (params: { customer: string; limit?: number }) => Promise<{ data: Stripe.Charge[] }>;
  };
}

/** Detects whether STRIPE_SECRET_KEY is live or test without ever returning the key itself. */
export function configuredStripeMode(key: string | undefined = process.env.STRIPE_SECRET_KEY): "live" | "test" | null {
  const trimmed = (key ?? "").trim();
  if (!trimmed) return null;
  if (trimmed.startsWith("sk_test_") || trimmed.startsWith("rk_test_")) return "test";
  if (trimmed.startsWith("sk_live_") || trimmed.startsWith("rk_live_")) return "live";
  return null;
}

const round2 = (n: number): number => Math.round(n * 100) / 100;

function emptySummary(
  source: StripeCustomerSummary["source"],
  mode: "live" | "test",
  customerId?: string | null,
): StripeCustomerSummary {
  return {
    available: false,
    source,
    subscriptionStatus: null,
    lastPaymentDate: null,
    lastPaymentAmountCad: null,
    lastPaymentId: null,
    nextChargeDate: null,
    nextChargeAmountCad: null,
    recurringMonthlyCad: null,
    dashboardCustomerUrl: stripeDashboardCustomerUrl(mode, customerId),
    dashboardPaymentUrl: null,
    payments: [],
  };
}

/** Computes monthly recurring CAD from Stripe subscription items. */
export function recurringMonthlyFromSubscription(sub: Stripe.Subscription): number {
  let monthly = 0;
  for (const item of sub.items?.data ?? []) {
    const unit = item.price?.unit_amount ?? 0;
    const qty = item.quantity ?? 1;
    const rec = item.price?.recurring;
    if (!rec || unit <= 0) continue;
    const totalCad = (unit * qty) / 100;
    const count = Math.max(1, rec.interval_count ?? 1);
    if (rec.interval === "month") monthly += totalCad / count;
    else if (rec.interval === "year") monthly += totalCad / (12 * count);
    else if (rec.interval === "week") monthly += (totalCad * (52 / 12)) / count;
    else if (rec.interval === "day") monthly += (totalCad * (365 / 12)) / count;
  }
  return round2(monthly);
}

/** Extracts the next billing timestamp (epoch seconds) across Stripe v17–v23 subscription shapes. */
export function nextChargeEpochFromSubscription(sub: Stripe.Subscription): number | null {
  if (sub.status === "canceled" || sub.status === "incomplete_expired" || sub.cancel_at_period_end) {
    return null;
  }
  if (sub.status === "trialing" && typeof sub.trial_end === "number") {
    return sub.trial_end;
  }
  const firstItemEnd = sub.items?.data?.[0]?.current_period_end;
  if (typeof firstItemEnd === "number") return firstItemEnd;
  const legacyEnd = (sub as unknown as { current_period_end?: number }).current_period_end;
  return typeof legacyEnd === "number" ? legacyEnd : null;
}

function chargeToPaymentItem(charge: Stripe.Charge, mode: "live" | "test"): StripePaymentItem {
  const piId =
    typeof charge.payment_intent === "string"
      ? charge.payment_intent
      : charge.payment_intent?.id ?? null;
  const targetId = piId ?? charge.id;
  const dashboardUrl =
    stripeDashboardPaymentUrl(mode, targetId) ??
    stripeDashboardPaymentUrl(mode, charge.id) ??
    `${mode === "test" ? "https://dashboard.stripe.com/test" : "https://dashboard.stripe.com"}/payments`;

  const statusLabel = charge.refunded
    ? "refunded"
    : charge.amount_refunded > 0
      ? "partially_refunded"
      : charge.status;

  return {
    id: targetId,
    date: new Date(charge.created * 1000).toISOString(),
    amountCad: round2(charge.amount / 100),
    currency: (charge.currency || "cad").toUpperCase(),
    status: statusLabel,
    description: charge.description || "Stripe payment",
    dashboardUrl,
    receiptUrl: charge.receipt_url ?? null,
  };
}

export interface ReadStripeCustomerOptions {
  mode: "live" | "test";
  customerId?: string | null;
  subscriptionId?: string | null;
  paymentLimit?: number;
  /** Optional override for unit tests; defaults to lazy server-side getStripe(). */
  client?: ReadOnlyStripeClient;
  /** Optional override for unit tests; defaults to configuredStripeMode(). */
  keyMode?: "live" | "test" | null;
}

/**
 * Reads subscription status, next charge, and recent charges for one customer from Stripe.
 * Strictly read-only (subscriptions.retrieve + charges.list).
 */
export async function readStripeCustomerSummary(opts: ReadStripeCustomerOptions): Promise<StripeCustomerSummary> {
  const keyMode = opts.keyMode !== undefined ? opts.keyMode : configuredStripeMode();
  const customerId = (opts.customerId ?? "").trim();
  const subscriptionId = (opts.subscriptionId ?? "").trim();

  if (!keyMode && !opts.client) {
    return emptySummary("unconfigured", opts.mode, customerId);
  }
  if (keyMode && keyMode !== opts.mode) {
    return emptySummary("skipped_mode", opts.mode, customerId);
  }
  if (!customerId && !subscriptionId) {
    return emptySummary("stripe", opts.mode, customerId);
  }

  try {
    const stripe: ReadOnlyStripeClient = opts.client ?? getStripe();
    const [subRes, chargesRes] = await Promise.allSettled([
      subscriptionId ? stripe.subscriptions.retrieve(subscriptionId) : Promise.resolve(null),
      customerId ? stripe.charges.list({ customer: customerId, limit: opts.paymentLimit ?? 5 }) : Promise.resolve({ data: [] as Stripe.Charge[] }),
    ]);

    const sub = subRes.status === "fulfilled" ? subRes.value : null;
    const charges = chargesRes.status === "fulfilled" ? chargesRes.value.data : [];

    if (subRes.status === "rejected" && chargesRes.status === "rejected") {
      console.error("[admin-stripe] failed to read customer", customerId || subscriptionId);
      return emptySummary("error", opts.mode, customerId);
    }

    const payments = charges.map((c) => chargeToPaymentItem(c, opts.mode));
    const latestPaid = payments.find((p) => p.status === "succeeded" || p.status === "partially_refunded") ?? payments[0] ?? null;

    const recurringMonthlyCad = sub ? recurringMonthlyFromSubscription(sub) : null;
    const nextEpoch = sub ? nextChargeEpochFromSubscription(sub) : null;

    return {
      available: true,
      source: "stripe",
      subscriptionStatus: sub?.status ?? null,
      lastPaymentDate: latestPaid?.date ?? null,
      lastPaymentAmountCad: latestPaid?.amountCad ?? null,
      lastPaymentId: latestPaid?.id ?? null,
      nextChargeDate: nextEpoch ? new Date(nextEpoch * 1000).toISOString() : null,
      nextChargeAmountCad: nextEpoch && recurringMonthlyCad !== null ? recurringMonthlyCad : null,
      recurringMonthlyCad,
      dashboardCustomerUrl: stripeDashboardCustomerUrl(opts.mode, customerId),
      dashboardPaymentUrl: latestPaid?.dashboardUrl ?? null,
      payments,
    };
  } catch {
    console.error("[admin-stripe] unexpected error reading customer", customerId || subscriptionId);
    return emptySummary("error", opts.mode, customerId);
  }
}
