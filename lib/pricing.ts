/**
 * What the site charges. These numbers must match the Stripe prices (docs/18).
 *
 * Since 2026-11-19 (ADR 0021; whole-dollar monthly prices and the 30% renewal year ADR 0022). All amounts CAD.
 *   Custom Website (plan `website_basic`): setup $500, then $50/mo.
 *   Custom Website + Booking (plan `website`): setup $1,000, then $130/mo, 500 texts a
 *     month; extra team members +$50 setup and +$20/mo each (300 more texts each).
 *   AI receptionist (tile, plan `ai_only`): $2,000 setup, then $450/mo, with phone bookings and 500
 *     texts a month always included (= AI $1,500 + $400/mo, plus "Phone bookings" $500 + $50/mo;
 *     D-002). With a website and/or booking the AI part is $1,300 setup + $360/mo (P5, owner 2026-12-13),
 *     never bundle-discounted. The extra 10% is for Website + Booking only.
 *   Packs (flat, never discounted, see PACKS): 100 texts $5, 100 AI minutes $29 (standard AI only).
 *     No per-minute overage price.
 *   NO PRICE (2026-11-24 owner answers): Premium AI model, custom agents and the animated design
 *     upgrade are "reach out for custom pricing" (CUSTOM_PRICING_TEXT), quoted per business.
 *
 * WITHOUT a code: setup + the first month are paid on the day of the order, then monthly from one
 * month later. Cancel anytime.
 *
 * WITH a Christmas code (to 31 Jan 2027, first 100 businesses; D-024, WEB-114):
 * - CHRISTMAS50 (monthly, cancel anytime): 50% off setup + 50% off monthly for the first 12 months,
 *   then regular monthly from month 13 (or renew a year up front at 30% off). Today = 50% of setup +
 *   50% of month 1 (+ non-discounted extras like priority build at $249 and .ca domain at $5/mo).
 * - CHRISTMAS60 (and legacy CHRISTMAS, prepaid year): 60% off setup + 12 prepaid months at 60% off.
 *   Today = 40% of setup + 12 x 40% of discounted monthly items (+ non-discounted extras). Regular
 *   monthly from month 13 (or renew a year up front at 30% off).
 * Both codes apply to setup + plan monthly fees only (never packs, priority build, or .ca domains)
 * and include the +100 bonus AI minutes (300/mo total) on AI plans.
 *
 * Cancelling (ADR 0021, updated 2026-12-02): within 7 days of the order, a full refund of everything
 * paid (setup included, on every plan), less use over 100 AI minutes ($0.35/min) or 100 texts
 * ($0.05 each). After 7 days: cancel anytime (no lock-in, even on a prepaid year). On a prepaid year
 * (CHRISTMAS60) we charge up to the cancel day and refund the unused prepaid time; on a monthly plan
 * (regular or CHRISTMAS50) there is nothing prepaid ahead to prorate; the setup fee is kept.
 * Refunds are done by hand in Stripe.
 */

/** Wording for anything with no listed price (premium AI model, custom agents, animated design). */
export const CUSTOM_PRICING_TEXT = "Reach out for custom pricing";

/**
 * Flat top-up packs (owner, 2026-11-24). Never discounted: no CHRISTMAS price, no launch price.
 * Texts are billed in blocks at month end; minutes are standard AI only, used after the included minutes.
 */
export const PACKS = {
  texts: { size: 100, price: 5 },
  minutes: { size: 100, price: 29 },
} as const;

/**
 * Active promo code names (D-024, WEB-114). Change these strings in one place to rename the offer
 * (for example NEWYEAR50 / NEWYEAR60 after 31 January 2027).
 */
export const PROMO_CODES = {
  /** 50% off setup + first 12 monthly payments, cancel anytime (no annual prepayment). */
  monthly: "50NY2027",
  /** 60% off setup + 12 prepaid months up front, cancel anytime with prorated refund. */
  prepaid: "60NY2027",
  /** Hidden legacy alias (ADR 0036): the old plain word still applies the 60% prepaid year. */
  legacyPrepaid: "CHRISTMAS",
  /** Hidden legacy alias (ADR 0036): the old monthly word still applies the 50% monthly offer. */
  legacyMonthly: "CHRISTMAS50",
  /** Hidden legacy alias (ADR 0036): the old prepaid word still applies the 60% prepaid year. */
  legacyPrepaid60: "CHRISTMAS60",
} as const;

export type PromoCodeId = typeof PROMO_CODES.monthly | typeof PROMO_CODES.prepaid;
export type PromoKind = "monthly_50" | "prepaid_60";

export interface PromoOffer {
  /** Canonical code stored on orders and shown in UI ("CHRISTMAS50" or "CHRISTMAS60"). */
  code: PromoCodeId;
  kind: PromoKind;
  /** Discount percent on setup + plan monthly fees (50 or 60). */
  offPercent: 50 | 60;
  /** True when 12 months are paid up front today; false when billed monthly. */
  prepaid: boolean;
  /** Discounted months (12 for both offers). */
  months: number;
}

export const PROMO_OFFERS: Record<PromoCodeId, PromoOffer> = {
  [PROMO_CODES.monthly]: {
    code: PROMO_CODES.monthly,
    kind: "monthly_50",
    offPercent: 50,
    prepaid: false,
    months: 12,
  },
  [PROMO_CODES.prepaid]: {
    code: PROMO_CODES.prepaid,
    kind: "prepaid_60",
    offPercent: 60,
    prepaid: true,
    months: 12,
  },
};

/** Every accepted promo word (canonical + legacy alias), used for cap counting and validation. */
export const ALL_PROMO_WORDS: readonly string[] = [
  PROMO_CODES.monthly,
  PROMO_CODES.prepaid,
  PROMO_CODES.legacyPrepaid,
  PROMO_CODES.legacyMonthly,
  PROMO_CODES.legacyPrepaid60,
];

/** Price with a promo discount (default 60% for CHRISTMAS60; pass 50 for CHRISTMAS50), rounded to the cent the way Stripe rounds it. */
export function launchPrice(regular: number, offPercent: 50 | 60 = 60): number {
  return Math.round(regular * (100 - offPercent)) / 100;
}

/** Price with the 50% monthly CHRISTMAS50 discount, rounded to the cent. */
export function monthlyPromoPrice(regular: number): number {
  return launchPrice(regular, 50);
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * Registered corporate mailing address for Tru Agentic AI Inc. (CASL).
 * Confirmed by the owner on 2026-11-27 (run 54). Footer, /messaging, Privacy
 * and every outgoing email read this one string. A blank value still renders nothing.
 */
export const MAILING_ADDRESS: string = "10 Rue D'Edimbourg, Laval, QC H7M 1M9";

/** D-030/D-031: Booking system product: $400 setup, $50/mo (ONE place to change). */
export const BOOKING_SETUP = 400;
export const BOOKING_MONTHLY = 50;
/** D-030: ticking 2+ products takes an extra 10% off setup and monthly, AFTER the 50%/60% code. */
export const BUNDLE_EXTRA_OFF_PERCENT = 10;
const bundled = (n: number) => Math.round(n * (100 - BUNDLE_EXTRA_OFF_PERCENT)) / 100;

export const PRICING = {
  /**
   * Website + Booking is not its own price any more (D-030): Website $400 + Booking $400 = $800 setup,
   * $40 + $50 = $90/mo at list; the 10% bundle takes it to $720 / $81 (no code). The Promo/Launch
   * figures below are code first, then the 10% bundle, the way computeQuote charges them.
   */
  setupRegular: 800,
  setupBundled: bundled(800),
  setupMonthlyPromo: bundled(launchPrice(800, 50)),
  setupLaunch: bundled(launchPrice(800, 60)),
  monthlyRegular: 90,
  monthlyBundled: bundled(90),
  monthlyMonthlyPromo: bundled(launchPrice(90, 50)),
  monthlyLaunch: bundled(launchPrice(90, 60)),
  /** Custom Website (no booking): one-time setup ($500). */
  basicSetupRegular: 400,
  basicSetupMonthlyPromo: launchPrice(400, 50),
  basicSetupLaunch: launchPrice(400, 60),
  /** Custom Website: the site, hosting, security and 1 small edit a month (D-014, D-030: $40). No booking; larger or extra changes are paid. */
  basicMonthlyRegular: 40,
  basicMonthlyMonthlyPromo: launchPrice(40, 50),
  basicMonthlyLaunch: launchPrice(40, 60),
  /** Priority build: flat one-time fee, never discounted by promo codes. */
  priorityFee: 249,
  /** Standard delivery is a range, counted from the day we have the customer's details. */
  standardDaysMin: 5,
  standardDaysMax: 10,
  priorityDays: 2,
  /** 50% off monthly (CHRISTMAS50) vs 60% off prepaid year (CHRISTMAS60). */
  monthlyOffPercent: 50,
  prepaidOffPercent: 60,
  launchOffPercent: 60,
  /** Discounted months for both CHRISTMAS50 (billed monthly) and CHRISTMAS60 (prepaid up front). */
  promoMonths: 12,
  /** Months prepaid with CHRISTMAS60 (and legacy CHRISTMAS). */
  launchMonths: 12,
  referralOffPercent: 15,
  /** Harry's direct line, shown in the Contact us section (WEB-046). One place to change it. */
  contactPhoneDisplay: "403-713-1007",
  contactPhoneHref: "tel:+14037131007",
  phoneDisplay: "(855) 772-2650",
  phoneHref: "tel:+18557722650",
  smsHref: "sms:+18557722650",
  email: "hello@bookfront.ca",
  /** Harry's free sales call on Cal.com (ADR 0013). */
  bookCallHref: "https://cal.com/harpreet-singh-qs7u6a/15min",
  /** Legal entity behind the Bookfront brand — must match carrier/payment registrations. */
  legalName: "Tru Agentic AI Inc.",
  /** Parent company's website, linked from the Contact page. */
  parentSite: "https://truagenticai.com",
  /** Federal (CBCA) corporation number and CRA business number — must match the Twilio registration. */
  corporationNumber: "1745833-9",
  businessNumber: "759274830",
  /**
   * Show "Text us" on the About page only once inbound texts to the toll-free number are
   * actually read (Twilio forwarding to Harry's phone/email). Until then a text could go unseen.
   */
  textUsEnabled: false,
  /**
   * Invite people to phone (855) 772-2650: the Retell agent answers it and books calls (ADR 0014).
   * On since 2026-11-14 (Harry). Set to false to go back to booking first, with the number as a
   * plain contact detail.
   */
  aiLineLive: true,
} as const;

/**
 * Paying a year up front after the first year (ADR 0022, Harry 2026-11-20): every renewal year paid
 * up front is 30% off the regular monthly prices, or they pay monthly at the regular price. One
 * year at a time, no multi-year commitment. Whole-dollar prices keep these exact ($130 -> $91).
 */
export const RENEWAL = {
  offPercent: 30,
} as const;

/** D-030/D-031: Booking system as its own public product ($400 + $50/mo, 500 texts, 1 staff). */
export const BOOKING_PRODUCT = { setup: BOOKING_SETUP, monthly: BOOKING_MONTHLY } as const;

export type ProductId = "website" | "booking" | "ai";

/** Regular setup and monthly per product (AI Receptionist is unchanged: $2,000 / $450 with phone bookings). */
export const PRODUCT_PRICES: Record<ProductId, { setup: number; monthly: number }> = {
  website: { setup: PRICING.basicSetupRegular, monthly: PRICING.basicMonthlyRegular },
  booking: { setup: BOOKING_PRODUCT.setup, monthly: BOOKING_PRODUCT.monthly },
  ai: { setup: 2000, monthly: 450 },
};

export interface ProductLine {
  id: ProductId;
  setupRegular: number;
  monthlyRegular: number;
  /** After the code (50% or 60%), before the bundle discount. */
  setupAfterCode: number;
  monthlyAfterCode: number;
  /** After the code and the bundle discount: what is charged. */
  setupPayable: number;
  monthlyPayable: number;
}

export interface ProductsQuote {
  lines: ProductLine[];
  bundle: boolean;
  bundleOffPercent: number;
  codePercent: number;
  setupRegular: number;
  monthlyRegular: number;
  setupPayable: number;
  monthlyPayable: number;
}

/**
 * Price any mix of the three products. Order of discounts: code (offPercent, 0 / 50 / 60), then the
 * 10% bundle when Website + Booking are both ticked (never on the AI line; AI with either is $1,300 + $360). Every figure rounded to the cent (Website+Booking setup
 * $800 -> 50% -> $400 -> 10% -> $360).
 */
export function quoteProducts(selected: readonly ProductId[], codeOffPercent: 0 | 50 | 60 = 0): ProductsQuote {
  const ids = (["website", "booking", "ai"] as const).filter((id) => selected.includes(id));
  // P5: the 10% is for Website + Booking only; the AI part never gets it and costs $1,300 + $360/mo with either.
  const bundle = ids.includes("website") && ids.includes("booking");
  const bundleOff = bundle ? BUNDLE_EXTRA_OFF_PERCENT : 0;
  const aiCombo = ids.includes("ai") && ids.length >= 2;
  const after = (n: number, off: number) => Math.round(n * (100 - off)) / 100;
  const lines: ProductLine[] = ids.map((id) => {
    const p = id === "ai" && aiCombo ? { setup: AI_COMBO.setup, monthly: AI_COMBO.monthly } : PRODUCT_PRICES[id];
    const lineBundleOff = id === "ai" ? 0 : bundleOff;
    const setupAfterCode = after(p.setup, codeOffPercent);
    const monthlyAfterCode = after(p.monthly, codeOffPercent);
    return {
      id,
      setupRegular: p.setup,
      monthlyRegular: p.monthly,
      setupAfterCode,
      monthlyAfterCode,
      setupPayable: after(setupAfterCode, lineBundleOff),
      monthlyPayable: after(monthlyAfterCode, lineBundleOff),
    };
  });
  const sum = (f: (l: ProductLine) => number) => round2(lines.reduce((s, l) => s + f(l), 0));
  return {
    lines,
    bundle,
    bundleOffPercent: bundleOff,
    codePercent: codeOffPercent,
    setupRegular: sum((l) => l.setupRegular),
    monthlyRegular: sum((l) => l.monthlyRegular),
    setupPayable: sum((l) => l.setupPayable),
    monthlyPayable: sum((l) => l.monthlyPayable),
  };
}

/** A regular monthly price with the 30% renew-the-year discount (ADR 0022). */
export function renewalPrice(regular: number): number {
  return Math.round(regular * (100 - RENEWAL.offPercent)) / 100;
}

/** Months paid up front with CHRISTMAS (ADR 0021). Regular monthly billing starts after them. */
export const CHRISTMAS_PREPAID_MONTHS = 12;

/** What is paid on the day of the order WITHOUT a code: setup + the first month (ADR 0021). */
export const FIRST_MONTH = {
  /** Custom Website, no code: setup + first month. */
  basic: round2(PRICING.basicSetupRegular + PRICING.basicMonthlyRegular), // 550
  /**
   * @deprecated There is no discounted first month any more (CHRISTMAS is prepaid-year only).
   * Kept so the UI compiles: 40% of setup + 40% of one month. Use PREPAID_YEAR.basic.
   */
  basicLaunch: round2(PRICING.basicSetupLaunch + PRICING.basicMonthlyLaunch), // 219.60
  /** Custom Website + Booking, no code: setup + first month. */
  booking: round2(PRICING.setupBundled + PRICING.monthlyBundled), // 801
  /** @deprecated See basicLaunch. Use PREPAID_YEAR.booking. */
  bookingLaunch: round2(PRICING.setupLaunch + PRICING.monthlyLaunch), // 451.60
} as const;

/**
 * AI receptionist (Retell). Our cost is per minute (about C$0.16 Standard, C$0.22 Premium), so
 * the plan defines what is included: 200 minutes a month on the Standard model, plus 100 bonus
 * minutes every month (300 in all) when ordered with the CHRISTMAS code (owner, 2026-11-24).
 * Past the included minutes: a 100-minute pack for $29 (PACKS), never discounted. Premium model and custom agents have
 * no price (CUSTOM_PRICING_TEXT). Setup $1,500 alone (the tile adds Phone bookings: $2,000 / $450); with a website the AI setup line is the difference to the combined total
 * ($1,300 with the Custom Website -> $1,800; $1,250 with booking -> $2,250).
 */
export const AI_RECEPTIONIST = {
  /** AI receptionist alone, monthly. */
  regularMonthly: 400,
  monthlyPromoMonthly: launchPrice(400, 50),
  launchMonthly: launchPrice(400, 60),
  /** 10% off the AI monthly fee when it is ordered together with a website. */
  bundleOffPercent: 10,
  /** AI tile monthly ($450) after the 10% bundle (D-030: any 2+ products). */
  bundleMonthly: 405,
  bundleMonthlyPromo: bundled(launchPrice(450, 50)),
  bundleLaunchMonthly: bundled(launchPrice(450, 60)),
  /** AI setup when ordered alone. */
  setupFee: 1500,
  setupMonthlyPromo: launchPrice(1500, 50),
  setupLaunch: launchPrice(1500, 60),
  /** D-030: the AI product keeps its own setup ($1,500 + $500 phone bookings = $2,000) in every mix. */
  setupWithBasic: 1500,
  setupWithBooking: 1500,
  /** AI receptionist tile, no code: setup + first month on the day of the order ($2,000 + $450; booking and 500 texts always included, D-002). */
  firstMonth: round2(1500 + 500 + 400 + 50), // 2450
  /** @deprecated No discounted first month any more (prepaid year only). Use PREPAID_YEAR.aiAlone. */
  firstMonthLaunch: round2(launchPrice(2000) + launchPrice(450)),
  /** Regular minutes included a month (without CHRISTMAS). */
  includedMinutes: 200,
  /** The base monthly allowance (200 minutes). */
  baseMinutes: 200,
  /** Extra bonus minutes included every month with the CHRISTMAS code (+100). */
  bonusMinutes: 100,
  /** Total monthly minutes when ordered with CHRISTMAS (baseMinutes + bonusMinutes = 300). */
  christmasMinutes: 300,
  /** Extra minutes are sold only as a pack (PACKS.minutes: 100 for $29), used after the included minutes. Never discounted. No per-minute overage. */
  extraPackMinutes: PACKS.minutes.size,
  extraPackPrice: PACKS.minutes.price,
  /** Plain-language size of the regular allowance: 200 minutes at a typical 2.5-minute call. */
  includedCalls: 80,
  /** Calls one business can have at once. The third call forwards to the shop phone. Retell's free pool is 20 per workspace (+US$8/mo each). */
  simultaneousCalls: 2,
  /** Our estimate of one full-time front-desk hire in Canada, for the comparison table. */
  typicalWageMonthly: 3000,
} as const;

/**
 * The 7-day no-questions cancellation (ADR 0020, amounts ADR 0021). Cancel within `days` of the
 * order and we refund everything paid, setup included on every plan, keeping only use beyond the
 * free allowance, at these rates. After `days`: cancel anytime; charged to the cancel day, unused
 * prepaid time refunded, setup kept (owner, 2026-11-24).
 */
export const CANCEL = {
  days: 7,
  freeMinutes: 100,
  freeTexts: 100,
  perMinute: 0.35,
  perText: 0.05,
  /** The 7-day refund includes the setup fee, on every plan (ADR 0021). */
  refundsSetup: true,
  /** After the 7 days the setup fee is kept. */
  keepsSetupAfter: true,
  /** After the 7 days unused prepaid time is refunded (no lock-in). */
  refundsUnusedPrepaid: true,
} as const;

/**
 * Texts (ADR 0021). 500 a month per business on booking plans (and with the AI "Phone bookings"
 * add-on), +300 per extra team member. More: $5 per 100, billed at month end in blocks of 100.
 * One text = up to 160 characters (GSM-7, one segment). Our cost is about C$0.017 a segment.
 */
export const SMS_ALLOWANCE = {
  /** Texts a month included per business on a booking plan. */
  included: 500,
  /** Extra texts a month per extra team member. */
  perMember: 300,
  /** Extra texts are billed in blocks of this many, at month end. */
  blockSize: PACKS.texts.size,
  /** Price of one block of extra texts. */
  blockPrice: PACKS.texts.price,
  /** Characters in one text (one GSM-7 segment). */
  oneTextChars: 160,
  /** Same as `included` (older name). */
  includedMonthly: 500,
  /** Same as `blockSize` (older name). */
  extraBlockSize: 100,
  /** Same as `blockPrice` (older name). */
  extraBlockPrice: 5,
} as const;

/** Extra team members on the booking plan (ADR 0021). One member is included; CHRISTMAS applies. */
export const TEAM_MEMBERS = {
  /** Members included in the booking plan. */
  included: 1,
  /** Most extra members one order can add (QuoteInput.teamMembers is clamped to 0..maxExtra). */
  maxExtra: 20,
  /** One-time setup per extra member. */
  setupFee: 50,
  setupMonthlyPromo: launchPrice(50, 50),
  setupLaunch: launchPrice(50, 60),
  /** Monthly fee per extra member (D-031: $10). */
  monthly: 10,
  monthlyMonthlyPromo: launchPrice(10, 50),
  monthlyLaunch: launchPrice(10, 60),
  /** Extra texts a month that come with each extra member. */
  textsEach: 300,
} as const;

/**
 * "Phone bookings with text confirmations" (key "ai_booking", ADR 0021): the AI books into a calendar
 * and texts the confirmation. Since D-002 = B (2026-11-23) it is ALWAYS part of plan ai_only (not an
 * add-on a customer picks): tile total $2,000 setup + $450/mo. CHRISTMAS applies. The line items stay
 * separate so the existing Stripe prices (STRIPE_PRICE_AI_BOOKING) are unchanged.
 */
export const AI_BOOKING = {
  /** The addon key in QuoteInput.addons / CheckoutInput.addons. */
  key: "ai_booking",
  name: "Phone bookings with text confirmations",
  setupFee: 500,
  setupMonthlyPromo: launchPrice(500, 50),
  setupLaunch: launchPrice(500, 60),
  monthly: 50,
  monthlyMonthlyPromo: launchPrice(50, 50),
  monthlyLaunch: launchPrice(50, 60),
  /** Texts a month included with the add-on. */
  texts: 500,
} as const;

/** The AI receptionist tile as the customer sees it: AI + Phone bookings + 500 texts (D-002 = B). */
export const AI_TILE = {
  plan: "ai_only",
  setup: AI_RECEPTIONIST.setupFee + AI_BOOKING.setupFee, // 2000
  monthly: AI_RECEPTIONIST.regularMonthly + AI_BOOKING.monthly, // 450
  texts: AI_BOOKING.texts,
} as const;

/** P5 (owner 2026-12-13): the AI part when ordered with a website and/or booking, phone bookings included. No bundle discount. */
export const AI_COMBO = { setup: 1300, monthly: 360 } as const;

/** Setup totals when the AI receptionist is ordered with a website (ADR 0021). */
export const BUNDLE_SETUP = {
  /** Custom Website + AI: $400 + $2,000 at list (the 10% bundle applies on top). */
  basicAi: PRICING.basicSetupRegular + AI_TILE.setup,
  /** Booking + AI: $400 + $2,000 at list. */
  bookingAi: BOOKING_SETUP + AI_TILE.setup,
} as const;

/**
 * The offer's end date as written in customer copy (`full`/`day`: the last day accepted;
 * `rises`: the day prices go up). Fixed strings so server and browser render the same text.
 * Change together with COUPON_ENDS_MS; lib/pricing.test.ts checks they agree.
 */
export const PROMO_END_TEXT = {
  en: { full: "31 January 2027", day: "31 January", short: "Jan 31", monthDay: "January 31", rises: "February 1, 2027" },
  fr: { full: "31 janvier 2027", day: "31 janvier", short: "31 janvier", monthDay: "31 janvier", rises: "1er février 2027" },
  es: { full: "31 de enero de 2027", day: "31 de enero", short: "31 de enero", monthDay: "31 de enero", rises: "1 de febrero de 2027" },
} as const;

export const EXTRAS = {
  /** We register and manage the customer's own .ca domain (from $5/mo, never discounted by CHRISTMAS). */
  managedDomainMonthly: 5,
  /** One-time fee to transfer a domain we registered to a customer who leaves in their first 12 months. The domain is in the customer's name. */
  domainReleaseFee: 50,
  /** A custom logo designed for the business, on request. A simple text logo is free. */
  logoDesign: 49,
  /** The "Animated design" upgrade has no price (2026-11-24): available on request, charges may apply (CUSTOM_PRICING_TEXT). */
  /** One language is included in a website; bilingual or multi-language websites are available on request (quoted). */
  includedLanguages: 1,
  extraRevision: 25,
  /** Nightly-refreshed Google reviews; regular vs CHRISTMAS. Added by Harry on request. */
  liveReviewsRegular: 25,
  liveReviewsLaunch: 10,
  /** The CHRISTMAS code ends; new customers then pay the regular price (Competition Act). */
  promoEnds: PROMO_END_TEXT.en.full,
} as const;

/** Plan names used everywhere (Harry, 2026-11-17: "Custom Website", never "simple"). */
export const PLAN_NAMES = {
  basic: "Custom Website",
  booking: "Custom Website + Booking",
  bookingOnly: "Booking system",
  animated: "Animated Custom Website",
  animatedBooking: "Animated Custom Website + Booking",
  ai: "Custom AI Receptionist",
} as const;

export function money(amount: number): string {
  return Number.isInteger(amount)
    ? `$${amount.toLocaleString("en-CA")}`
    : `$${amount.toLocaleString("en-CA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * The same day `months` months later (clamped to that month's last day), in local time. With
 * `months = 1` it is when Stripe takes the second monthly payment; with 12 it is when regular
 * monthly billing starts after a CHRISTMAS prepaid year.
 */
export function monthsAfter(from: Date, months: number): Date {
  const total = from.getMonth() + months;
  const y = from.getFullYear() + Math.floor(total / 12);
  const m = ((total % 12) + 12) % 12;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(from.getDate(), last), from.getHours(), from.getMinutes());
}

/**
 * The same day next month (clamped to the month's last day), which is when Stripe takes the
 * second monthly payment of a subscription that started on `from`.
 */
export function oneMonthAfter(from: Date): Date {
  return monthsAfter(from, 1);
}

/** "November 17, 2026" in Alberta time. */
export function longDate(d: Date, locale = "en-CA"): string {
  return d.toLocaleDateString(locale, { timeZone: "America/Edmonton", year: "numeric", month: "long", day: "numeric" });
}

export type Delivery = "standard" | "priority";
/**
 * "website" = Website with booking; "website_basic" = Website without booking (AI optional on
 * both); "ai_only" = the AI receptionist on its own.
 */
export type Plan = "website" | "website_basic" | "ai_only" | "booking_only";

/** True for both website plans. */
export function hasWebsite(plan: Plan): boolean {
  return plan === "website" || plan === "website_basic";
}
/** True when the Booking system product is part of the plan (staff, texts). */
export function hasBooking(plan: Plan): boolean {
  return plan === "website" || plan === "booking_only";
}
/** Free bookfront.ca subdomain, a domain the customer owns, or one we register and manage. */
export type DomainChoice = "subdomain" | "own" | "managed";

export interface QuoteInput {
  /** Defaults to "website". */
  plan?: Plan;
  /**
   * "ai_receptionist" (website plans only, implied on ai_only). "ai_premium", "animated" and
   * "ai_booking" are accepted but ignored: premium and animated have no price, and plan ai_only always includes booking.
   */
  addons: string[];
  delivery: Delivery;
  domain?: DomainChoice;
  /** Extra team members beyond the one included. Booking plan ("website") only; clamped to 0..20. */
  teamMembers?: number;
  /** Promo code the customer typed. "CHRISTMAS50" = 50% off monthly; "CHRISTMAS60" or "CHRISTMAS" = 60% off prepaid year (any case). */
  code: string;
  /** Time of the quote (ms), for the offer's end date. Defaults to now. */
  now?: number;
}

/** Stable id of a quote line, so the sign-up form can show it in any language. */
export type QuoteKey =
  | "basicSetup" | "bookingSetup" | "priority" | "basicMonthly" | "bookingMonthly" | "animated"
  | "domain" | "aiSetup" | "aiBundle" | "aiAlone"
  /** "animated" and "premium" are retired (no price, 2026-11-24) and never produced; kept so label dictionaries still compile. */
  | "premium";

/**
 * Line ids added by ADR 0021 (team members, Phone bookings). Kept out of QuoteKey so the existing
 * label dictionaries (Record<QuoteKey, string>) still compile; they appear only in allDueNowLines /
 * allMonthlyLines. The frontend ticket adds labels for these, then may merge the two types.
 */
export type ExtraQuoteKey = "teamSetup" | "teamMonthly" | "aiBookingSetup" | "aiBookingMonthly";
/** Any line id. */
export type AnyQuoteKey = QuoteKey | ExtraQuoteKey;

interface QuoteLineFields {
  label: string;
  /** The list price, shown crossed out when a discount applies (all units together). */
  regular: number;
  /**
   * One-time lines: what is charged today. Monthly lines: the price per month (all units)
   * during the CHRISTMAS prepaid year, or the regular price without the code.
   */
  payable: number;
  /** Monthly lines only: the price per month once the prepaid year is over (all units). */
  later: number;
  /** How many units the line is for (extra team members); 1 otherwise. */
  quantity?: number;
  /** False for items CHRISTMAS never discounts (priority build, .ca domain; packs are not quote lines). */
  discounted?: boolean;
}

/** A quote line whose label the UI already translates. */
export interface QuoteLine extends QuoteLineFields {
  key: QuoteKey;
}
/** A line added by ADR 0021 (see ExtraQuoteKey). */
export interface ExtraQuoteLine extends QuoteLineFields {
  key: ExtraQuoteKey;
}
/** Any quote line. */
export type AnyQuoteLine = QuoteLine | ExtraQuoteLine;

const EXTRA_KEYS: readonly string[] = ["teamSetup", "teamMonthly", "aiBookingSetup", "aiBookingMonthly"] satisfies ExtraQuoteKey[];
/** True for lines whose key is in QuoteKey (the ones the existing UI can label). */
export function isBaseQuoteLine(line: AnyQuoteLine): line is QuoteLine {
  return !EXTRA_KEYS.includes(line.key);
}

export interface Quote {
  codeApplied: boolean;
  /** True when 2+ products are ordered: the extra 10% bundle discount applies (after the code). */
  bundle: boolean;
  /** Canonical applied promo code ("CHRISTMAS50" or "CHRISTMAS60"), or null when no valid code is applied. */
  promoCode: PromoCodeId | null;
  /** "monthly_50" for CHRISTMAS50, "prepaid_60" for CHRISTMAS60/CHRISTMAS, or null without a code. */
  promoKind: PromoKind | null;
  /** Active discount percentage (50, 60, or 0). */
  discountPercent: 0 | 50 | 60;
  /** 12 when CHRISTMAS60/CHRISTMAS is applied (prepaid year), 0 otherwise (including CHRISTMAS50 monthly). */
  prepaidMonths: number;
  /** 12 when any promo code is applied (months 1-12 discounted), 0 without a code. */
  discountedMonths: number;
  /** One-time parts only (setups, priority). */
  dueNowRegular: number;
  dueNowPayable: number;
  /**
   * What is charged on the day of the order. Without a code or with CHRISTMAS50: one-time parts +
   * the first month. With CHRISTMAS60/CHRISTMAS: one-time parts + 12 prepaid months.
   * `todayRegular` is the same span at list prices.
   */
  todayRegular: number;
  todayPayable: number;
  /** Monthly total at list prices. */
  monthlyRegular: number;
  /** Monthly total per month during the discounted first 12 months (with a code), else the regular monthly. */
  monthlyPayable: number;
  /** Regular monthly total once the 12-month discount period is over (equals monthlyPayable without a code). */
  monthlyLater: number;
  /** The 12 prepaid months in today's charge (0 without a prepaid code). */
  prepaidPayable: number;
  /** The same 12 months at list prices (0 without a prepaid code). */
  prepaidRegular: number;
  /** Months after the order when the next monthly charge occurs: 12 with CHRISTMAS60 (prepaid year), 1 without or with CHRISTMAS50 (monthly). */
  monthlyStartsAfterMonths: number;
  /** Months after the order when regular (full-price) monthly billing starts: 12 with either code, 1 without. */
  regularMonthlyStartsAfterMonths: number;
  /** Setup + the first 12 months at list prices. */
  yearRegular: number;
  /** Setup + the first 12 months as this quote charges them. */
  yearPayable: number;
  /** yearRegular - yearPayable: what the code saves over the first year (0 without it). */
  yearSavings: number;
  /** Extra team members actually counted (after clamping and the booking-plan rule). */
  teamMembers: number;
  /** Texts included a month (booking plan or the ai_booking add-on), 0 if none. */
  textsMonthly: number;
  /** AI minutes included a month, 0 without the AI receptionist. */
  aiMinutesMonthly: number;
  /** One-time lines with a QuoteKey (no team member / Phone bookings lines). Totals include all lines. */
  dueNowLines: QuoteLine[];
  /** Monthly lines with a QuoteKey (no team member / Phone bookings lines). Totals include all lines. */
  monthlyLines: QuoteLine[];
  /** Every one-time line, in display order (includes ExtraQuoteKey lines). Use this in new UI. */
  allDueNowLines: AnyQuoteLine[];
  /** Every monthly line, in display order (includes ExtraQuoteKey lines). Use this in new UI. */
  allMonthlyLines: AnyQuoteLine[];
}

const sumLines = (lines: AnyQuoteLine[], key: "regular" | "payable" | "later") =>
  round2(lines.reduce((total, line) => total + line[key], 0));

/** Coupons are judged in Alberta time. Later coupons reuse this zone. */
export const COUPON_ZONE = "America/Edmonton";

/**
 * UTC milliseconds of a wall-clock time in an IANA zone.
 * `local` is `YYYY-MM-DDTHH:mm:ss` with no offset. The zone's own offset is applied,
 * including a year-round UTC-6 America/Edmonton after 2026-11-01.
 */
export function zonedLocalToUtcMs(local: string, timeZone: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})$/.exec(local);
  if (!match) throw new Error(`Expected YYYY-MM-DDTHH:mm:ss, got ${local}`);
  const want = match.slice(1).map(Number);
  const target = Date.UTC(want[0], want[1] - 1, want[2], want[3], want[4], want[5]);
  let utc = target;
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  for (let i = 0; i < 4; i++) {
    const parts = fmt.formatToParts(new Date(utc));
    const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? "");
    let year = get("year");
    let month = get("month");
    let day = get("day");
    let hour = get("hour");
    const minute = get("minute");
    const second = get("second");
    if (hour === 24) {
      hour = 0;
      const next = new Date(Date.UTC(year, month - 1, day + 1));
      year = next.getUTCFullYear();
      month = next.getUTCMonth() + 1;
      day = next.getUTCDate();
    }
    const got = Date.UTC(year, month - 1, day, hour, minute, second);
    const diff = target - got;
    if (diff === 0) return utc;
    utc += diff;
  }
  throw new Error(`Could not resolve ${local} in ${timeZone}`);
}

/**
 * First instant that is rejected: 2027-02-01 00:00:00 America/Edmonton.
 * 2027-01-31 23:59:59 is still accepted. Later coupons reuse this constant,
 * or pass their own instant to `couponOpen`.
 */
export const COUPON_ENDS_MS = zonedLocalToUtcMs("2027-02-01T00:00:00", COUPON_ZONE);
/** Same instant as COUPON_ENDS_MS. Kept so existing imports stay valid. */
export const CHRISTMAS_ENDS_MS = COUPON_ENDS_MS;
/** The offer is for the first this-many businesses (D-013, 2026-11-26: lowered from 1,000 to 100); counted at checkout. */
export const CHRISTMAS_CAP = 100;

/** True when `now` is strictly before the coupon's end. Later coupons pass their own end instant. */
export function couponOpen(endsMs: number, now: number = Date.now()): boolean {
  return now < endsMs;
}

/** The coupon word, ignoring case and surrounding spaces. */
export function isCouponWord(code: string, word: string): boolean {
  return code.trim().toUpperCase() === word.trim().toUpperCase();
}

/** Matches a known promo word regardless of expiry (CHRISTMAS50, CHRISTMAS60, or legacy CHRISTMAS). */
export function matchPromoCodeWord(code: string): PromoOffer | null {
  if (isCouponWord(code, PROMO_CODES.monthly) || isCouponWord(code, PROMO_CODES.legacyMonthly)) {
    return PROMO_OFFERS[PROMO_CODES.monthly];
  }
  if (
    isCouponWord(code, PROMO_CODES.prepaid) ||
    isCouponWord(code, PROMO_CODES.legacyPrepaid) ||
    isCouponWord(code, PROMO_CODES.legacyPrepaid60)
  ) {
    return PROMO_OFFERS[PROMO_CODES.prepaid];
  }
  return null;
}

/** Resolves an active promo code while the offer runs (returns null if unknown or expired). */
export function resolvePromoCode(code: string, now: number = Date.now()): PromoOffer | null {
  const offer = matchPromoCodeWord(code);
  return offer && couponOpen(COUPON_ENDS_MS, now) ? offer : null;
}

/** True for any active Christmas code (CHRISTMAS50, CHRISTMAS60, or legacy CHRISTMAS) while the offer runs (WEB-030, WEB-114). */
export function isChristmasCode(code: string, now: number = Date.now()): boolean {
  return resolvePromoCode(code, now) !== null;
}

/** True for any Christmas code word (CHRISTMAS50, CHRISTMAS60, CHRISTMAS) after the offer has ended. Any other word is not "ended". */
export function christmasCodeEnded(code: string, now: number = Date.now()): boolean {
  return matchPromoCodeWord(code) !== null && !couponOpen(COUPON_ENDS_MS, now);
}

/** The offer bar and the pricing promo line. Hidden from COUPON_ENDS_MS onward. */
export function christmasPromoVisible(now: number = Date.now()): boolean {
  return couponOpen(COUPON_ENDS_MS, now);
}

/** Extra team members as a whole number in 0..TEAM_MEMBERS.maxExtra (anything else counts as 0). */
export function clampTeamMembers(n: unknown): number {
  const v = Math.floor(Number(n));
  return Number.isFinite(v) ? Math.max(0, Math.min(TEAM_MEMBERS.maxExtra, v)) : 0;
}

/**
 * The single source of truth for what the checkout shows and charges (lib/checkout.ts builds the
 * Stripe session from it).
 * Without a code: today = one-time items + the first month of every monthly item; monthly billing
 * from one month later. With CHRISTMAS (ADR 0021): today = 40% of every one-time item + 12 months
 * of every monthly item at 40%; regular monthly from month 13. Packs are not quote lines (PACKS).
 * Referral pricing is applied by Harry after the referral is confirmed (ADR 0011).
 */
export function computeQuote(input: QuoteInput): Quote {
  const promo = resolvePromoCode(input.code, input.now);
  const codeApplied = promo !== null;
  const plan: Plan = input.plan ?? "website";
  const withWebsite = hasWebsite(plan);
  const withBooking = hasBooking(plan);
  const wantsAI = plan === "ai_only" || input.addons.includes("ai_receptionist");
  const teamMembers = withBooking ? clampTeamMembers(input.teamMembers ?? 0) : 0;
  /** D-032 (P5): the extra 10% is for Website + Booking only, after the code. The AI part never gets it. */
  const bundle = withWebsite && withBooking;
  /** The AI is ordered with a website and/or booking: it has its own combined price ($1,300 + $360/mo). */
  const aiCombo = wantsAI && (withWebsite || withBooking);
  // D-002 = B (2026-11-23): the AI receptionist tile always includes Phone bookings + 500 texts
  // ($2,000 setup, $450/mo). The add-on key is ignored: ai_only cannot be quoted without it.
  const aiBooking = wantsAI;
  const ai = AI_RECEPTIONIST;
  /** `base` is the price before the code, when it differs from the list price (the bundle rate). */
  const line = (key: AnyQuoteKey, label: string, regular: number, discounted = true, base = regular, quantity = 1, noBundle = false): AnyQuoteLine => {
    const bf = (n: number) => (bundle && discounted && !noBundle ? bundled(n) : n);
    return {
    key: key as QuoteKey,
    label,
    regular: round2(regular * quantity),
    payable: round2(bf(promo && discounted ? launchPrice(base, promo.offPercent) : base) * quantity),
    later: round2(bf(base) * quantity),
    quantity,
    discounted,
    };
  };

  const dueNowLines: AnyQuoteLine[] = [];
  const monthlyLines: AnyQuoteLine[] = [];

  if (withWebsite) {
    dueNowLines.push(line("basicSetup", `${PLAN_NAMES.basic}: setup`, PRODUCT_PRICES.website.setup));
  }
  if (withBooking) {
    dueNowLines.push(line("bookingSetup", `${PLAN_NAMES.bookingOnly}: setup`, PRODUCT_PRICES.booking.setup));
  }
  if (withWebsite || withBooking) {
    if (input.delivery === "priority") {
      dueNowLines.push(line("priority", "Priority build (2 business days)", PRICING.priorityFee, false));
    }
    if (teamMembers > 0) {
      dueNowLines.push(line("teamSetup", `Extra team member${teamMembers > 1 ? "s" : ""}: setup`, TEAM_MEMBERS.setupFee, true, TEAM_MEMBERS.setupFee, teamMembers));
    }
  }
  if (withWebsite) {
    monthlyLines.push(line("basicMonthly", `${PLAN_NAMES.basic}, monthly`, PRODUCT_PRICES.website.monthly));
  }
  if (withBooking) {
    monthlyLines.push(line("bookingMonthly", `${PLAN_NAMES.bookingOnly}, monthly`, PRODUCT_PRICES.booking.monthly));
    if (teamMembers > 0) {
      monthlyLines.push(line("teamMonthly", `Extra team member${teamMembers > 1 ? "s" : ""} (${TEAM_MEMBERS.textsEach} texts a month each)`, TEAM_MEMBERS.monthly, true, TEAM_MEMBERS.monthly, teamMembers));
    }
  }
  if (withWebsite && input.domain === "managed") {
    monthlyLines.push(line("domain", ".ca domain registered and looked after for you", EXTRAS.managedDomainMonthly, false));
  }

  const aiMinutes = codeApplied ? ai.baseMinutes + ai.bonusMinutes : ai.baseMinutes;

  if (wantsAI) {
    // P5: alone $2,000 + $450 ($1,500 + $500 phone bookings; $400 + $50). With a website and/or booking
    // the AI part is $1,300 + $360/mo (AI $800 + $310, plus the same phone bookings $500 + $50). Never bundled.
    const aiSetup = aiCombo ? AI_COMBO.setup - AI_BOOKING.setupFee : ai.setupFee;
    const aiMonthly = aiCombo ? AI_COMBO.monthly - AI_BOOKING.monthly : ai.regularMonthly;
    const aiMinLabel = codeApplied
      ? `${ai.baseMinutes} + ${ai.bonusMinutes} bonus min a month`
      : `${ai.baseMinutes} min a month`;
    dueNowLines.push(line("aiSetup", "Custom AI Receptionist: setup", aiSetup, true, aiSetup, 1, true));
    if (aiBooking) dueNowLines.push(line("aiBookingSetup", `${AI_BOOKING.name}: setup`, AI_BOOKING.setupFee, true, AI_BOOKING.setupFee, 1, true));
    monthlyLines.push(line(aiCombo ? "aiBundle" : "aiAlone", `Custom AI Receptionist (${aiMinLabel})`, aiMonthly, true, aiMonthly, 1, true));
    if (aiBooking) monthlyLines.push(line("aiBookingMonthly", `${AI_BOOKING.name} (${AI_BOOKING.texts} texts a month)`, AI_BOOKING.monthly, true, AI_BOOKING.monthly, 1, true));
  }

  const prepaidMonths = promo?.prepaid ? promo.months : 0;
  const discountedMonths = promo ? promo.months : 0;
  const dueNowRegular = sumLines(dueNowLines, "regular");
  const dueNowPayable = sumLines(dueNowLines, "payable");
  const monthlyRegular = sumLines(monthlyLines, "regular");
  const monthlyPayable = sumLines(monthlyLines, "payable");
  const prepaidPayable = round2(monthlyPayable * prepaidMonths);
  const prepaidRegular = round2(monthlyRegular * prepaidMonths);
  const yearRegular = round2(dueNowRegular + monthlyRegular * 12);
  const yearPayable = round2(dueNowPayable + monthlyPayable * 12);
  const textsMonthly =
    withBooking ? SMS_ALLOWANCE.included + teamMembers * SMS_ALLOWANCE.perMember : aiBooking ? AI_BOOKING.texts : 0;
  return {
    codeApplied,
    bundle,
    promoCode: promo?.code ?? null,
    promoKind: promo?.kind ?? null,
    discountPercent: promo?.offPercent ?? 0,
    prepaidMonths,
    discountedMonths,
    dueNowRegular,
    dueNowPayable,
    todayRegular: prepaidMonths > 0 ? round2(dueNowRegular + prepaidRegular) : round2(dueNowRegular + monthlyRegular),
    todayPayable: prepaidMonths > 0 ? round2(dueNowPayable + prepaidPayable) : round2(dueNowPayable + monthlyPayable),
    monthlyRegular,
    monthlyPayable,
    monthlyLater: sumLines(monthlyLines, "later"),
    prepaidPayable,
    prepaidRegular,
    monthlyStartsAfterMonths: prepaidMonths > 0 ? prepaidMonths : 1,
    regularMonthlyStartsAfterMonths: discountedMonths > 0 ? discountedMonths : 1,
    yearRegular,
    yearPayable,
    yearSavings: round2(yearRegular - yearPayable),
    teamMembers,
    textsMonthly,
    aiMinutesMonthly: wantsAI ? aiMinutes : 0,
    dueNowLines: dueNowLines.filter(isBaseQuoteLine),
    monthlyLines: monthlyLines.filter(isBaseQuoteLine),
    allDueNowLines: dueNowLines,
    allMonthlyLines: monthlyLines,
  };
}

/** When the next monthly charge occurs for an order placed on `orderDate` (month 2 for monthly orders including CHRISTMAS50, or month 13 for CHRISTMAS60 prepaid year). */
export function firstMonthlyCharge(quote: Pick<Quote, "monthlyStartsAfterMonths">, orderDate: Date = new Date()): Date {
  return monthsAfter(orderDate, quote.monthlyStartsAfterMonths);
}

/** Today's charge with CHRISTMAS50 for each plan on its own (50% setup + 50% month 1, paid monthly). */
export const MONTHLY_PROMO = {
  /** Custom Website: 50% of $500 + 50% of $50 = $275. */
  basic: computeQuote({ plan: "website_basic", addons: [], delivery: "standard", code: PROMO_CODES.monthly, now: 0 }).todayPayable,
  /** Custom Website + Booking: 50% of $1,000 + 50% of $130 = $565. */
  booking: computeQuote({ plan: "website", addons: [], delivery: "standard", code: PROMO_CODES.monthly, now: 0 }).todayPayable,
  /** Custom AI Receptionist: 50% of $2,000 + 50% of $450 = $1,225. */
  aiAlone: computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: PROMO_CODES.monthly, now: 0 }).todayPayable,
} as const;

/** Today's charge with CHRISTMAS60 (or legacy CHRISTMAS) for each plan on its own (setup + 12 prepaid months, 40%). */
export const PREPAID_YEAR = {
  /** Custom Website: 40% of $500 + 12 x 40% of $50 = $440. */
  basic: computeQuote({ plan: "website_basic", addons: [], delivery: "standard", code: PROMO_CODES.prepaid, now: 0 }).todayPayable,
  /** Custom Website + Booking: 40% of $1,000 + 12 x 40% of $130 = $1,024. */
  booking: computeQuote({ plan: "website", addons: [], delivery: "standard", code: PROMO_CODES.prepaid, now: 0 }).todayPayable,
  /** Custom AI Receptionist: 40% of $2,000 + 12 x 40% of $450 = $2,960. */
  aiAlone: computeQuote({ plan: "ai_only", addons: [], delivery: "standard", code: PROMO_CODES.prepaid, now: 0 }).todayPayable,
} as const;

/**
 * The monthly price of an order when its next year is paid up front (ADR 0022): 30% off every
 * discounted monthly line; any line marked discounted:false stays at the full price.
 */
export function renewalMonthly(quote: Pick<Quote, "allMonthlyLines">): number {
  return round2(quote.allMonthlyLines.reduce((sum, l) => sum + (l.discounted === false ? l.later : renewalPrice(l.later)), 0));
}

/**
 * INTERNAL plans (D-021, owner 2026-11-30). Quoted on calls when asked and shown on /leads only.
 * `public: false` means /pricing, the order flow, Stripe and the Retell knowledge base never list
 * them. They are deliberately NOT part of `Plan`, `computeQuote` or checkout.
 *
 * Booking only: for a shop that already has a website and only wants online booking.
 * $500 setup + $80/mo (= Custom Website + Booking minus Custom Website), 1 staff member and 500
 * texts a month included; extra staff use TEAM_MEMBERS. CHRISTMAS = 60% off, prepaid year.
 */
export const INTERNAL_PLANS = {
  bookingOnly: {
    key: "booking_only",
    name: "Booking system",
    // D-030/D-031: now a public, orderable product ($400 + $50/mo). Name kept for /leads and the call sheet.
    public: true as boolean,
    note: "Orderable on its own.",
    setupRegular: BOOKING_SETUP,
    monthlyRegular: BOOKING_MONTHLY,
    setupMonthlyPromo: launchPrice(BOOKING_SETUP, 50), // 200
    monthlyMonthlyPromo: launchPrice(BOOKING_MONTHLY, 50), // 25
    /** CHRISTMAS50, paid today: $200 + $25 = $225. */
    firstMonthPromo: round2(launchPrice(BOOKING_SETUP, 50) + launchPrice(BOOKING_MONTHLY, 50)),
    setupLaunch: launchPrice(BOOKING_SETUP, 60), // 160
    monthlyLaunch: launchPrice(BOOKING_MONTHLY, 60), // 20
    /** CHRISTMAS60, paid today: $160 + 12 x $20 = $400. */
    prepaidYear: round2(launchPrice(BOOKING_SETUP, 60) + CHRISTMAS_PREPAID_MONTHS * launchPrice(BOOKING_MONTHLY, 60)),
    /** Year 2, paid up front (30% off): $35/mo. */
    renewalMonthly: renewalPrice(BOOKING_MONTHLY),
    texts: SMS_ALLOWANCE.included,
    staffIncluded: TEAM_MEMBERS.included,
  },
} as const;

/** Keys of plans that may appear on public pages, the order flow and Stripe (none of the internal ones). */
export function publicInternalPlanKeys(): string[] {
  return Object.values(INTERNAL_PLANS).filter((p) => p.public !== false).map((p) => p.key);
}
