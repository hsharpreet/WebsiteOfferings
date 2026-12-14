import type Stripe from "stripe";
import {
  CANCEL, CHRISTMAS_ENDS_MS, computeQuote, hasWebsite, isChristmasCode, PROMO_CODES, RENEWAL, resolvePromoCode,
  type AnyQuoteKey, type AnyQuoteLine, type DomainChoice, type Plan, type PromoCodeId, type PromoKind, type Quote,
} from "@/lib/pricing";

/**
 * Builds the Stripe Checkout Session for a new shop (ADR 0011, ADR 0016, ADR 0021, WEB-114 / D-024).
 *
 * The amounts come from computeQuote (lib/pricing.ts), so the page and the charge cannot drift.
 * One checkout, in `subscription` mode, three paths:
 * - No code: today's invoice = the one-time lines (inline `price_data`) + the first month of every
 *   monthly item (fixed recurring Stripe prices). Stripe bills the monthly items again on the same
 *   day each month. Cancel anytime.
 * - CHRISTMAS50 (monthly, cancel anytime): today's invoice = the one-time setup lines at 50%
 *   (inline `price_data`; priority stays full price) + the first month of every recurring monthly
 *   item with the 50%-off 12-month repeating Stripe coupon (`STRIPE_COUPON_CHRISTMAS50` or
 *   `STRIPE_PROMO_CHRISTMAS50`, restricted via `applies_to.products` to the discounted plan
 *   products so setup, priority, and .ca domain are never double-discounted or discounted).
 *   Stripe bills 50% off for months 1-12, then regular monthly from month 13. Cancel anytime.
 * - CHRISTMAS60 (and legacy CHRISTMAS, prepaid year): today's invoice = the one-time lines at 40% +
 *   one "12 months prepaid" line per monthly item (40%), all inline `price_data`. The regular
 *   recurring prices start with `subscription_data.trial_end` 12 months after the order, so the
 *   first monthly charge is month 13, at the regular price. No Stripe coupon is attached.
 * No Stripe promotion-code field: codes are entered on our form so prepaid vs monthly stays exact.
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
  /** See QuoteInput.addons ("ai_receptionist"; "ai_premium", "animated" and "ai_booking" are ignored: no price). */
  addons: string[];
  delivery: "standard" | "priority";
  /** Extra team members beyond the one included (booking plan only; clamped to 0..20). */
  teamMembers?: number;
  domain?: DomainChoice;
  /** The domain they already own, when domain === "own" (we connect it). */
  ownDomain?: string;
  /** The .ca name they would like us to register, when domain === "managed". */
  wantedDomain?: string;
  /** Site languages noted at intake (bilingual or multi-language is available on request). */
  languages?: string[];
  code: string;
  referrer?: string;
}

export interface CheckoutConfig {
  /** Recurring: Custom Website + Booking, monthly ($129.99). */
  priceMonthly: string;
  /** Recurring: Custom Website (no booking), monthly ($49.99). */
  priceMonthlyBasic?: string;
  /** Recurring: AI receptionist alone, monthly ($399.99). */
  priceAiReceptionist: string;
  /** Recurring: AI receptionist with a website and/or booking ($310; plus the $50 phone bookings price = $360). Required for those orders. */
  priceAiReceptionistBundle?: string;
  /** Recurring: managed .ca domain ($4.99/mo). */
  priceManagedDomain?: string;
  /** Recurring: extra team member ($19/mo each, quantity = members). */
  priceTeamMember?: string;
  /** Recurring: AI-only add-on "Phone bookings with text confirmations" ($49.99/mo). */
  priceAiBooking?: string;
  /** Stripe coupon ID for CHRISTMAS50 (50% off, repeating 12 months, applies_to discounted monthly plan products). */
  couponChristmas50?: string;
  /** Bundled recurring prices (Website + Booking ordered together; the 10% is already in the price, so no bundle coupon exists). Website $36/mo. */
  priceMonthlyBasicBundle?: string;
  /** Booking system, bundled: $45/mo. */
  priceMonthlyBundle?: string;
  /** Extra team member, bundled: $9/mo each. */
  priceTeamMemberBundle?: string;
  /** Optional Stripe Promotion Code ID (promo_...) pointing at the CHRISTMAS50 coupon; preferred over couponChristmas50 when set. */
  promoChristmas50?: string;
  appUrl: string;
}

/** Which config field (and env var, for the error) holds the recurring price of each monthly line. */
const RECURRING: Partial<Record<AnyQuoteKey, { field: keyof CheckoutConfig; env: string }>> = {
  bookingMonthly: { field: "priceMonthly", env: "STRIPE_PRICE_MONTHLY" },
  basicMonthly: { field: "priceMonthlyBasic", env: "STRIPE_PRICE_MONTHLY_BASIC" },
  aiAlone: { field: "priceAiReceptionist", env: "STRIPE_PRICE_AI_RECEPTIONIST" },
  aiBundle: { field: "priceAiReceptionistBundle", env: "STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE" },
  domain: { field: "priceManagedDomain", env: "STRIPE_PRICE_MANAGED_DOMAIN" },
  teamMonthly: { field: "priceTeamMember", env: "STRIPE_PRICE_TEAM_MEMBER" },
  aiBookingMonthly: { field: "priceAiBooking", env: "STRIPE_PRICE_AI_BOOKING" },
};

/** The same lines when Website + Booking are ordered together: separate Stripe prices that already include the 10%. */
const RECURRING_BUNDLE: Partial<Record<AnyQuoteKey, { field: keyof CheckoutConfig; env: string }>> = {
  bookingMonthly: { field: "priceMonthlyBundle", env: "STRIPE_PRICE_MONTHLY_BUNDLE" },
  basicMonthly: { field: "priceMonthlyBasicBundle", env: "STRIPE_PRICE_MONTHLY_BASIC_BUNDLE" },
  teamMonthly: { field: "priceTeamMemberBundle", env: "STRIPE_PRICE_TEAM_MEMBER_BUNDLE" },
};

/** The fixed recurring price of a monthly line. Throws rather than silently leave a paid item out. */
function recurringPrice(key: AnyQuoteKey, config: CheckoutConfig, bundle = false): string {
  const r = (bundle ? RECURRING_BUNDLE[key] : undefined) ?? RECURRING[key];
  const id = r ? (config[r.field] as string | undefined) : undefined;
  if (!id) throw new Error(`${r?.env ?? key} is not set`);
  return id;
}

const cents = (amount: number) => Math.round(amount * 100);

/** One inline one-time line (no fixed Stripe price needed): the amount comes from the quote. */
function inlineLine(name: string, unitAmount: number, quantity: number): Stripe.Checkout.SessionCreateParams.LineItem {
  return { price_data: { currency: "cad", unit_amount: cents(unitAmount), product_data: { name: name.slice(0, 250) } }, quantity };
}

/** The same calendar day `months` later in UTC (clamped to the month's end). */
export function addMonthsUtc(from: Date, months: number): Date {
  const total = from.getUTCMonth() + months;
  const y = from.getUTCFullYear() + Math.floor(total / 12);
  const m = total % 12;
  const last = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m, Math.min(from.getUTCDate(), last), from.getUTCHours(), from.getUTCMinutes(), from.getUTCSeconds()));
}

/** "2027-11-19" in Alberta time. */
const albertaDay = (d: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Edmonton", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

/** Stripe caps a metadata value at 500 characters, so the notes span two keys. */
export const NOTES_MAX = 1000;

/** Stripe's limit on one metadata value. */
export const METADATA_VALUE_MAX = 500;

/**
 * Stripe wants a Checkout Session to stay open at least 30 minutes. With CHRISTMAS the session must
 * also close when the offer ends, so the code is refused when less than this is left (2 min margin).
 */
export const CHRISTMAS_MIN_SESSION_MS = 32 * 60 * 1000;
/** Stripe's default (and longest) session life. */
const SESSION_MAX_MS = 24 * 60 * 60 * 1000;

/** True when the code is CHRISTMAS but the offer ends too soon to open a Stripe session for it. */
export function christmasEndsTooSoon(code: string, now: Date = new Date()): boolean {
  return isChristmasCode(code, now.getTime()) && CHRISTMAS_ENDS_MS - now.getTime() < CHRISTMAS_MIN_SESSION_MS;
}

export class ChristmasEndingError extends Error {
  constructor() {
    super("The CHRISTMAS offer ends too soon to open a checkout");
  }
}

/** A fixed recurring Stripe price in the session and the amount lib/pricing.ts says it must have. */
export interface ExpectedRecurringPrice {
  priceId: string;
  /** The env var that holds the ID (safe to log). */
  env: string;
  /** Per unit, in cents (CAD, monthly). */
  unitAmount: number;
}

export interface BuiltCheckout {
  params: Stripe.Checkout.SessionCreateParams;
  quote: Quote;
  christmas: boolean;
  promoCode: PromoCodeId | null;
  promoKind: PromoKind | null;
  /** What today's charge must be, in cents. */
  todayCents: number;
  expectedRecurring: ExpectedRecurringPrice[];
}

/** The add-on names (as the sign-up record reads them) for what the quote actually priced. */
const ADDON_OF_KEY: Partial<Record<AnyQuoteKey, string>> = {
  aiBundle: "ai_receptionist",
  aiAlone: "ai_receptionist",
  aiBookingMonthly: "ai_booking",
};

export function buildCheckoutSessionParams(
  input: CheckoutInput,
  config: CheckoutConfig,
  now: Date = new Date(),
): Stripe.Checkout.SessionCreateParams {
  return buildCheckout(input, config, now).params;
}

/**
 * The session params plus what the route must check against Stripe before and after creating it
 * (WEB-032): the expected amount of every recurring price and today's total in cents.
 * Throws when a needed price is not configured, or ChristmasEndingError near the offer's end.
 */
export function buildCheckout(input: CheckoutInput, config: CheckoutConfig, now: Date = new Date()): BuiltCheckout {
  const plan: Plan = input.plan ?? "website";
  const withWebsite = hasWebsite(plan);
  const managedDomain = withWebsite && input.domain === "managed";
  const code = typeof input.code === "string" ? input.code : "";
  if (christmasEndsTooSoon(code, now)) throw new ChristmasEndingError();
  const promo = resolvePromoCode(code, now.getTime());
  const christmas = promo !== null;
  const notes = (input.notes ?? "").trim().slice(0, NOTES_MAX);
  const quote = computeQuote({
    plan,
    addons: input.addons,
    delivery: input.delivery,
    domain: input.domain,
    teamMembers: input.teamMembers,
    code,
    now: now.getTime(),
  });
  const qty = (l: AnyQuoteLine) => l.quantity ?? 1;

  // Every monthly item needs its fixed recurring Stripe price, in all paths (it bills from month 1/2 or 13).
  // `later` is the regular monthly price: what the recurring Stripe price must be, per unit.
  // Website + Booking: the three bundled lines use their own prices (10% already in), so there is no bundle
  // coupon and Stripe never gets more than one discount (the Christmas code).
  const expectedRecurring: ExpectedRecurringPrice[] = quote.allMonthlyLines.map((l) => {
    const bundled = quote.bundle && RECURRING_BUNDLE[l.key] !== undefined;
    return {
      priceId: recurringPrice(l.key, config, bundled),
      env: (bundled ? RECURRING_BUNDLE[l.key] : RECURRING[l.key])?.env ?? l.key,
      // `later` is the bundled regular price per unit; `regular` is the list price.
      unitAmount: cents((bundled ? l.later : l.regular) / qty(l)),
    };
  });
  const recurring: Stripe.Checkout.SessionCreateParams.LineItem[] = quote.allMonthlyLines.map((l, i) => ({
    price: expectedRecurring[i].priceId,
    quantity: qty(l),
  }));

  // One-time parts (setups, priority), charged today at the amount the quote shows.
  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = quote.allDueNowLines.map((l) => inlineLine(l.label, l.payable / qty(l), qty(l)));

  let trialEnd: Date | null = null;
  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
  if (quote.prepaidMonths > 0) {
    // CHRISTMAS60 / legacy CHRISTMAS: prepaid year inline; regular subscription starts at month 13.
    for (const l of quote.allMonthlyLines) {
      lineItems.push(inlineLine(`${l.label}: ${quote.prepaidMonths} months prepaid`, (l.payable / qty(l)) * quote.prepaidMonths, qty(l)));
    }
    trialEnd = addMonthsUtc(now, quote.prepaidMonths);
  } else if (quote.promoKind === "monthly_50") {
    // CHRISTMAS50: 50% off monthly for 12 months via Stripe coupon/promo code (restricted to plan products).
    if (config.promoChristmas50) {
      discounts = [{ promotion_code: config.promoChristmas50 }];
    } else if (config.couponChristmas50) {
      discounts = [{ coupon: config.couponChristmas50 }];
    } else {
      throw new Error("STRIPE_COUPON_CHRISTMAS50 is not set");
    }
  }
  lineItems.push(...recurring);
  const firstMonthlyCharge = albertaDay(trialEnd ?? addMonthsUtc(now, 1));
  const billingMode = quote.prepaidMonths > 0 ? "prepaid_year" : "monthly";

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
    // What the quote priced, not the raw list the browser sent.
    addons: [...new Set(quote.allMonthlyLines.map((l) => ADDON_OF_KEY[l.key]).filter((a): a is string => Boolean(a)))].join(","),
    team_members: String(quote.teamMembers),
    referrer: input.referrer ?? "",
    christmas: christmas ? "yes" : "no",
    promo_code: promo?.code ?? "",
    billing_mode: billingMode,
    prepaid_months: String(quote.prepaidMonths),
    first_monthly_charge: firstMonthlyCharge,
  };
  for (const [k, v] of Object.entries(metadata)) metadata[k] = String(v ?? "").slice(0, METADATA_VALUE_MAX);

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "subscription",
    customer_email: input.email,
    line_items: lineItems,
    ...(discounts ? { discounts } : {}),
    subscription_data: {
      // The business name on the subscription makes it easy to find at go-live.
      description: input.businessName.slice(0, 200),
      metadata: {
        business_name: input.businessName.slice(0, METADATA_VALUE_MAX),
        plan,
        christmas: christmas ? "yes" : "no",
        promo_code: promo?.code ?? "",
        billing_mode: billingMode,
        prepaid_months: String(quote.prepaidMonths),
        first_monthly_charge: firstMonthlyCharge,
      },
      // With CHRISTMAS60 the year is prepaid today; the regular monthly prices first bill at month 13.
      ...(trialEnd ? { trial_end: Math.floor(trialEnd.getTime() / 1000) } : {}),
    },
    // Above the pay button (Harry, 2026-11-20): Stripe words a prepaid year as a "trial" ("Start
    // trial", "365 days free"), so say plainly what it is; every order links the refund policy.
    custom_text: { submit: { message: checkoutNote(trialEnd ? firstMonthlyCharge : null, config.appUrl, promo?.code ?? null) } },
    success_url: `${config.appUrl}/request/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.appUrl}/request?canceled=1`,
    metadata,
    // With either Christmas code the session closes when the offer does (Stripe allows 30 min to 24 h ahead).
    ...(christmas ? { expires_at: Math.floor(Math.min(now.getTime() + SESSION_MAX_MS, CHRISTMAS_ENDS_MS) / 1000) } : {}),
  };

  // We are the seller, not Stripe. With Managed Payments on, Stripe (as "Link") becomes the merchant of
  // record: it adds GST, sends receipts in Link's name and charges 3.5% more. The first real payment
  // (2026-11-15) went through that way without our asking, so every checkout now says no explicitly.
  (params as Stripe.Checkout.SessionCreateParams & { managed_payments?: { enabled: boolean } }).managed_payments = { enabled: false };

  return { params, quote, christmas, promoCode: promo?.code ?? null, promoKind: promo?.kind ?? null, todayCents: cents(quote.todayPayable), expectedRecurring };
}

/**
 * The note above Stripe's pay button (max 1,200 characters; Stripe renders Markdown links).
 * `prepaidUntil` is the first monthly charge ("2027-11-20", Alberta day) for a CHRISTMAS60 prepaid
 * year, or null for a monthly order (regular or CHRISTMAS50).
 */
export function checkoutNote(prepaidUntil: string | null, appUrl: string, promoCode?: PromoCodeId | null): string {
  const refund = `Cancel within ${CANCEL.days} days for a full refund, setup included (less any use over ${CANCEL.freeMinutes} AI minutes or ${CANCEL.freeTexts} texts): [refund and cancellation policy](${appUrl}/refund).`;
  if (prepaidUntil) {
    const codeLabel = promoCode ?? PROMO_CODES.prepaid;
    const date = new Date(`${prepaidUntil}T12:00:00Z`).toLocaleDateString("en-CA", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    return `Today you pay the setup and your first 12 months up front, 60% off with ${codeLabel}. That is why the prepaid months show as a trial: nothing more is charged until ${date}. Then the regular monthly price applies, or you can renew the year up front at ${RENEWAL.offPercent}% off. ${refund}`;
  }
  if (promoCode === PROMO_CODES.monthly) {
    return `Today you pay 50% off setup and your first month with ${PROMO_CODES.monthly}. Your monthly plan stays 50% off for your first 12 months (cancel anytime), then returns to the regular monthly price — or you can renew a year up front at ${RENEWAL.offPercent}% off. ${refund}`;
  }
  return refund;
}

/** The fields of a Stripe Price the check reads. */
export interface PriceFacts {
  unit_amount: number | null;
  currency: string;
  recurring: { interval: string; interval_count?: number } | null;
}

/**
 * Checks every recurring price ID from env against lib/pricing.ts (WEB-032): amount per unit,
 * CAD, billed every month. Returns the env var names that are wrong (empty when all match).
 * A price that cannot be read counts as wrong, so the checkout refuses rather than guesses.
 */
export async function findPriceMismatches(
  expected: ExpectedRecurringPrice[],
  retrieve: (id: string) => Promise<PriceFacts>,
): Promise<string[]> {
  const wrong = await Promise.all(
    expected.map(async (e) => {
      try {
        const p = await retrieve(e.priceId);
        const ok =
          p.unit_amount === e.unitAmount &&
          p.currency?.toLowerCase() === "cad" &&
          p.recurring?.interval === "month" &&
          (p.recurring.interval_count ?? 1) === 1;
        return ok ? null : e.env;
      } catch {
        return e.env;
      }
    }),
  );
  return [...new Set(wrong.filter((w): w is string => w !== null))];
}

/** True when Stripe's session total is today's quoted charge (±1 cent for rounding). */
export function sessionTotalMatches(amountTotal: number | null | undefined, todayCents: number): boolean {
  return typeof amountTotal === "number" && Math.abs(amountTotal - todayCents) <= 1;
}
