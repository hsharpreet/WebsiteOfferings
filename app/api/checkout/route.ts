import { NextResponse, type NextRequest } from "next/server";
import { getStripe, isStripeConfigured, retrievePriceCached } from "@/lib/stripe";
import {
  buildCheckout, ChristmasEndingError, christmasEndsTooSoon, findPriceMismatches, NOTES_MAX, sessionTotalMatches,
  type CheckoutConfig, type CheckoutInput,
} from "@/lib/checkout";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { dbCount, isDbConfigured } from "@/lib/db";
import { ALL_PROMO_WORDS, CHRISTMAS_CAP, christmasCodeEnded, isChristmasCode } from "@/lib/pricing";

/**
 * WEB-030 / D-013 / WEB-114: the Christmas offer (CHRISTMAS50, CHRISTMAS60, and legacy CHRISTMAS)
 * is for the first 100 businesses combined. Paid live sign-ups record the code (signups.record.code).
 * If the count cannot be read, the offer stays open rather than blocking a sale.
 * Open (unpaid) sessions are not counted, so a small overrun past the cap is accepted (WEB-032).
 */
async function christmasIsFull(): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try {
    return (await dbCount("signups", `mode=eq.live&record->>code=in.(${ALL_PROMO_WORDS.join(",")})`)) >= CHRISTMAS_CAP;
  } catch (err) {
    console.error("[checkout] could not count CHRISTMAS sign-ups", err);
    return false;
  }
}

const PLANS = new Set(["website", "website_basic", "ai_only", "booking_only"]);
const DELIVERIES = new Set(["standard", "priority"]);
const DOMAINS = new Set(["subdomain", "own", "managed"]);
/** The intake form's language buttons; "Other" arrives as the name they typed (letters only). */
const KNOWN_LANGUAGES = new Set(["English", "French", "Spanish"]);
const OTHER_LANGUAGE = /^\p{L}[\p{L} .'-]{0,39}$/u;
const MAX_REQUESTED_LANGUAGES = 4;
const TEXT_MAX = 200;

const isText = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
const isOptionalText = (v: unknown, max: number) => v === undefined || v === null || isText(v, max);

/** Type and size checks on everything the browser sends (WEB-032). Returns the field at fault, or null. */
function invalidField(input: Record<string, unknown>): string | null {
  if (!isText(input.email, TEXT_MAX) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email as string)) return "email";
  if (!isText(input.businessName, TEXT_MAX)) return "businessName";
  if (!isOptionalText(input.businessType, 60)) return "businessType";
  if (!PLANS.has(input.plan as string)) return "plan";
  if (!DELIVERIES.has(input.delivery as string)) return "delivery";
  if (input.domain !== undefined && input.domain !== null && !DOMAINS.has(input.domain as string)) return "domain";
  for (const f of ["ownerName", "phone", "city", "instagram", "address", "taxInfo", "ownDomain", "wantedDomain", "referrer"]) {
    if (!isOptionalText(input[f], TEXT_MAX)) return f;
  }
  if (!isOptionalText(input.notes, NOTES_MAX)) return "notes";
  if (input.smsOptIn !== undefined && typeof input.smsOptIn !== "boolean") return "smsOptIn";
  if (!Array.isArray(input.addons) || input.addons.length > 10 || !input.addons.every((a) => isText(a, 40))) return "addons";
  if (input.teamMembers !== undefined && (typeof input.teamMembers !== "number" || !Number.isFinite(input.teamMembers))) return "teamMembers";
  if (input.languages !== undefined && input.languages !== null) {
    const langs = input.languages;
    if (!Array.isArray(langs) || langs.length > MAX_REQUESTED_LANGUAGES) return "languages";
    if (!langs.every((l) => typeof l === "string" && (KNOWN_LANGUAGES.has(l) || OTHER_LANGUAGE.test(l)))) return "languages";
  }
  return null;
}

/** Optional text fields as strings ("" when absent), so nothing undefined reaches Stripe metadata. */
function normalise(raw: Record<string, unknown>): CheckoutInput {
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  return {
    businessName: s(raw.businessName),
    businessType: s(raw.businessType),
    ownerName: s(raw.ownerName),
    email: s(raw.email),
    phone: s(raw.phone),
    smsOptIn: raw.smsOptIn === true,
    city: s(raw.city),
    instagram: s(raw.instagram),
    address: s(raw.address),
    taxInfo: s(raw.taxInfo),
    notes: s(raw.notes),
    plan: raw.plan as CheckoutInput["plan"],
    addons: raw.addons as string[],
    delivery: raw.delivery as CheckoutInput["delivery"],
    teamMembers: raw.teamMembers as number | undefined,
    domain: (raw.domain ?? undefined) as CheckoutInput["domain"],
    ownDomain: s(raw.ownDomain),
    wantedDomain: s(raw.wantedDomain),
    languages: Array.isArray(raw.languages) ? (raw.languages as string[]) : [],
    code: s(raw.code),
    referrer: s(raw.referrer),
  };
}

/** The site's own address for Stripe's return URLs. In production it must come from env, never the request. */
function appUrl(req: NextRequest): string | null {
  const fromEnv = process.env.NEXT_PUBLIC_APP_URL?.trim().replace(/\/$/, "");
  if (fromEnv) return fromEnv;
  if (process.env.NODE_ENV === "production") return null;
  return new URL(req.url).origin;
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

  let raw: Record<string, unknown>;
  try {
    const body = await req.text();
    if (body.length > 20_000) return NextResponse.json({ error: "too_large" }, { status: 413 });
    const parsed: unknown = JSON.parse(body);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("not an object");
    raw = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  if (!raw.email || !raw.businessName) {
    return NextResponse.json({ error: "missing_fields" }, { status: 400 });
  }
  if (raw.code !== undefined && raw.code !== null && typeof raw.code !== "string") {
    return NextResponse.json({ error: "invalid_fields", field: "code" }, { status: 400 });
  }
  const bad = invalidField(raw);
  if (bad) return NextResponse.json({ error: "invalid_fields", field: bad }, { status: 400 });
  const input = normalise(raw);

  const base = appUrl(req);
  if (!base) {
    console.error("[checkout] NEXT_PUBLIC_APP_URL is not set");
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  const now = new Date();
  // After 2027-01-31 23:59:59 America/Edmonton the word is ignored: no Stripe session, no discount.
  if (christmasCodeEnded(input.code, now.getTime())) {
    return NextResponse.json({ error: "code_ended" }, { status: 409 });
  }
  if (christmasEndsTooSoon(input.code, now)) {
    return NextResponse.json({ error: "offer_ended" }, { status: 409 });
  }
  if (isChristmasCode(input.code, now.getTime()) && (await christmasIsFull())) {
    return NextResponse.json({ error: "offer_full" }, { status: 409 });
  }

  // One-time lines (setups, priority, the CHRISTMAS prepaid year) are inline amounts from lib/pricing.ts;
  // only the recurring monthly items need fixed Stripe prices (ADR 0021).
  const config: CheckoutConfig = {
    priceMonthly: process.env.STRIPE_PRICE_MONTHLY!,
    priceMonthlyBasic: process.env.STRIPE_PRICE_MONTHLY_BASIC || undefined,
    priceAiReceptionist: process.env.STRIPE_PRICE_AI_RECEPTIONIST ?? "",
    priceAiReceptionistBundle: process.env.STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE || undefined,
    priceManagedDomain: process.env.STRIPE_PRICE_MANAGED_DOMAIN || undefined,
    priceTeamMember: process.env.STRIPE_PRICE_TEAM_MEMBER || undefined,
    priceAiBooking: process.env.STRIPE_PRICE_AI_BOOKING || undefined,
    couponChristmas50: process.env.STRIPE_COUPON_CHRISTMAS50 || undefined,
    priceMonthlyBasicBundle: process.env.STRIPE_PRICE_MONTHLY_BASIC_BUNDLE || undefined,
    priceMonthlyBundle: process.env.STRIPE_PRICE_MONTHLY_BUNDLE || undefined,
    priceTeamMemberBundle: process.env.STRIPE_PRICE_TEAM_MEMBER_BUNDLE || undefined,
    promoChristmas50: process.env.STRIPE_PROMO_CHRISTMAS50 || undefined,
    appUrl: base,
  };

  let built;
  try {
    built = buildCheckout(input, config, now);
  } catch (err) {
    if (err instanceof ChristmasEndingError) return NextResponse.json({ error: "offer_ended" }, { status: 409 });
    // A recurring price for something they chose is not configured: say so instead of undercharging.
    console.error("[checkout] not configured for this order:", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "not_configured" }, { status: 501 });
  }

  try {
    const stripe = getStripe();

    // WEB-032: every recurring price ID from env must bill what lib/pricing.ts says (CAD, monthly).
    const wrong = await findPriceMismatches(built.expectedRecurring, (id) => retrievePriceCached(id));
    if (wrong.length > 0) {
      console.error(`[checkout] Stripe price does not match lib/pricing.ts: ${wrong.join(", ")}`);
      return NextResponse.json({ error: "not_configured" }, { status: 501 });
    }

    const session = await stripe.checkout.sessions.create(built.params);

    // Monthly paths (no code and CHRISTMAS50): today's total is setup + first month; Stripe must agree to the cent.
    // This also catches a misconfigured CHRISTMAS50 coupon that double-discounts setup or discounts priority/.ca.
    if (built.quote.prepaidMonths === 0 && !sessionTotalMatches(session.amount_total, built.todayCents)) {
      console.error(`[checkout] session total ${session.amount_total} != quote ${built.todayCents}; session expired`);
      try {
        await stripe.checkout.sessions.expire(session.id);
      } catch (err) {
        console.error("[checkout] could not expire mismatched session", err instanceof Error ? err.message : "unknown");
      }
      return NextResponse.json({ error: "not_configured" }, { status: 501 });
    }
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("[checkout] stripe error", err instanceof Error ? err.message : "unknown");
    return NextResponse.json({ error: "stripe_error" }, { status: 502 });
  }
}
