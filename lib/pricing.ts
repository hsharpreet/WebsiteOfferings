/**
 * What the site charges. These numbers must match the Stripe prices (docs/18).
 *
 * Since 2026-11-17 (ADR 0020) every plan has a FIRST-MONTH FEE paid on the day of the order. It
 * bundles the one-time setup with the first month, so nobody hears "free month" and wonders what
 * the catch is. Monthly billing then starts one month after the order, on the same day of the month.
 *   Business website (plan `website_basic`): first month $199.99, then $49.99/mo.
 *   Business website with online booking (plan `website`): first month $299.99, then $99.99/mo.
 *   AI receptionist: first month $499.99, then $249.99/mo ($224.99/mo with a website, 10% off).
 *   Animated design upgrade: +$9.99/mo on either website, from the first month ($4 with CHRISTMAS).
 * In Stripe the first-month fee is two lines on the first invoice: the setup part (one-time) and
 * the first monthly charge (the subscription starts billing right away, no trial).
 *
 * The code CHRISTMAS takes 60% off everything in the order: the first-month fee and every monthly
 * fee for the first 12 months. From month 13 the regular monthly price applies. The Premium AI
 * model and extra-minute packs are never discounted.
 *
 * Cancelling (ADR 0020): within 7 days of the order, a full refund of everything paid, less any
 * use over the free trial allowance (100 call minutes, 100 texts). After 7 days, cancel anytime:
 * billing stops, nothing more is charged, and the first-month fee is not refunded.
 */

/** Price with the 60% CHRISTMAS discount, rounded to the cent the way Stripe rounds it. */
export function launchPrice(regular: number): number {
  return Math.round(regular * 40) / 100;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

export const PRICING = {
  /** Business website with online booking: setup part of the first-month fee. */
  setupRegular: 200,
  setupLaunch: launchPrice(200),
  /** Business website with online booking: booking, reminders and two change requests a month. */
  monthlyRegular: 99.99,
  monthlyLaunch: launchPrice(99.99),
  /** Business website (no booking): setup part of the first-month fee. */
  basicSetupRegular: 150,
  basicSetupLaunch: launchPrice(150),
  /** Business website: the site, hosting and security. No booking; each change request is paid. */
  basicMonthlyRegular: 49.99,
  basicMonthlyLaunch: launchPrice(49.99),
  priorityFee: 249,
  priorityLaunch: launchPrice(249),
  /** Standard delivery is a range, counted from the day we have the customer's details. */
  standardDaysMin: 5,
  standardDaysMax: 10,
  priorityDays: 2,
  launchOffPercent: 60,
  /** How many months of monthly fees the CHRISTMAS discount covers (the first month is month 1). */
  launchMonths: 12,
  referralOffPercent: 15,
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

/** First-month fee of each website plan (setup + first month), regular and with the code. */
export const FIRST_MONTH = {
  basic: round2(PRICING.basicSetupRegular + PRICING.basicMonthlyRegular), // 199.99
  basicLaunch: round2(PRICING.basicSetupLaunch + PRICING.basicMonthlyLaunch), // 80.00
  booking: round2(PRICING.setupRegular + PRICING.monthlyRegular), // 299.99
  bookingLaunch: round2(PRICING.setupLaunch + PRICING.monthlyLaunch), // 120.00
} as const;

/**
 * AI receptionist (Retell). Our cost is per minute (about C$0.16 Standard, C$0.22 Premium), so
 * the plan defines what is included. $249.99/mo covers 500 minutes on the Standard model. Two
 * optional packs, never discounted:
 * - Premium AI model: +$49/mo. A stronger model; adds no minutes.
 * - Extra minutes: $129 for 500 more minutes in that month. Added when the 500 run out.
 * First month $499.99 ($250 setup + the first month). Cancel anytime.
 */
export const AI_RECEPTIONIST = {
  regularMonthly: 249.99,
  launchMonthly: launchPrice(249.99),
  /** 10% off the AI monthly fee when it is ordered together with a website. */
  bundleOffPercent: 10,
  bundleMonthly: 224.99,
  bundleLaunchMonthly: launchPrice(224.99),
  setupFee: 250,
  setupLaunch: launchPrice(250),
  firstMonth: 499.99,
  firstMonthLaunch: round2(launchPrice(250) + launchPrice(249.99)),
  includedMinutes: 500,
  /** Upgrade to a stronger model (Claude 5.5 Sonnet / GPT 6.1 Sol) for complex calls. */
  premiumMonthly: 49,
  /** Extra minutes are sold as a pack, used after the included minutes in the same month. */
  extraPackMinutes: 500,
  extraPackPrice: 129,
  /** Plain-language size of the allowance: minutes at a typical 2.5-minute call. */
  includedCalls: 200,
  /** Calls one business can have at once. Retell allows 20 per account across all customers (+US$8/mo each). */
  simultaneousCalls: 5,
  /** Our estimate of one full-time front-desk hire in Canada, for the comparison table. */
  typicalWageMonthly: 3000,
} as const;

/**
 * The 7-day no-questions cancellation (Harry, 2026-11-17, ADR 0020). Cancel within `days` of the
 * order and we refund everything paid, keeping only use beyond the free trial allowance, at these
 * rates (our cost plus a margin for running it).
 */
export const CANCEL = {
  days: 7,
  freeMinutes: 100,
  freeTexts: 100,
  perMinute: 0.25,
  perText: 0.05,
} as const;

/** Reminder texts included with a website plan; extras are sold in blocks. ~1¢ each to us. */
export const SMS_ALLOWANCE = {
  includedMonthly: 500,
  extraBlockSize: 1000,
  extraBlockPrice: 15,
} as const;

export const EXTRAS = {
  /** We register and manage the customer's own domain. */
  managedDomainMonthly: 4.99,
  managedDomainLaunch: launchPrice(4.99),
  /** One-time fee to transfer a domain we registered to a customer who leaves in their first 12 months. The domain is in the customer's name. */
  domainReleaseFee: 50,
  /** A custom logo designed for the business, on request. A simple text logo is free. */
  logoDesign: 49,
  /**
   * "Animated design" upgrade on either website plan (Harry, 2026-11-17): the scroll scenes and
   * motion of the five original demos. $9.99 a month, 60% off with CHRISTMAS ($4.00), so the code
   * leaves it at about $4 (Harry, 2026-11-17). Same Stripe product as the website monthly fee.
   */
  animatedMonthly: 9.99,
  animatedLaunch: launchPrice(9.99),
  /** Languages included in a website; more are quoted. */
  includedLanguages: 2,
  extraRevision: 25,
  /** Years the regular WEBSITE price stays the same after go-live. */
  priceLockYears: 5,
  /** Years the regular AI receptionist price stays the same. Shorter: its cost depends on call minutes. */
  aiPriceLockYears: 2,
  /** Nightly-refreshed Google reviews; regular vs CHRISTMAS. Added by Harry on request. */
  liveReviewsRegular: 25,
  liveReviewsLaunch: 10,
  /** The CHRISTMAS code ends; new customers then pay the regular price (Competition Act). */
  promoEnds: "31 December 2026",
} as const;

/** Plan names used everywhere (Harry, 2026-11-17: "Business website", never "simple"). */
export const PLAN_NAMES = {
  basic: "Business website",
  booking: "Business website with online booking",
  animated: "Animated business website",
  animatedBooking: "Animated business website with online booking",
  ai: "AI receptionist",
} as const;

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount.toLocaleString("en-CA")}` : `$${amount.toFixed(2)}`;
}

/**
 * The same day next month (clamped to the month's last day), which is when Stripe takes the
 * second monthly payment of a subscription that started on `from`.
 */
export function oneMonthAfter(from: Date): Date {
  const y = from.getFullYear();
  const m = from.getMonth() + 1;
  const last = new Date(y, m + 1, 0).getDate();
  return new Date(y, m, Math.min(from.getDate(), last), from.getHours(), from.getMinutes());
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
export type Plan = "website" | "website_basic" | "ai_only";

/** True for both website plans. */
export function hasWebsite(plan: Plan): boolean {
  return plan !== "ai_only";
}
/** Free bookfront.ca subdomain, a domain the customer owns, or one we register and manage. */
export type DomainChoice = "subdomain" | "own" | "managed";

export interface QuoteInput {
  /** Defaults to "website". */
  plan?: Plan;
  /** "ai_receptionist" (website plan only — implied on ai_only), "ai_premium" and "animated" (website plans only). */
  addons: string[];
  delivery: Delivery;
  domain?: DomainChoice;
  /** Promo code the customer typed. "CHRISTMAS" (any case) applies the launch rate. */
  code: string;
}

/** Stable id of a quote line, so the sign-up form can show it in any language. */
export type QuoteKey =
  | "basicSetup" | "bookingSetup" | "priority" | "basicMonthly" | "bookingMonthly" | "animated"
  | "domain" | "aiSetup" | "aiBundle" | "aiAlone" | "premium";

export interface QuoteLine {
  key: QuoteKey;
  label: string;
  /** The list price, shown crossed out when a discount applies. */
  regular: number;
  /** What is charged now (one-time) or for the first 12 billed months (monthly). */
  payable: number;
  /** Monthly lines only: the price once the CHRISTMAS months are over. */
  later: number;
}

export interface Quote {
  codeApplied: boolean;
  /** One-time parts only (setup, priority). */
  dueNowRegular: number;
  dueNowPayable: number;
  /** Paid on the day of the order: the one-time parts plus the first month. */
  todayRegular: number;
  todayPayable: number;
  monthlyRegular: number;
  monthlyPayable: number;
  /** Monthly total once the CHRISTMAS months are over (equals monthlyPayable without the code). */
  monthlyLater: number;
  dueNowLines: QuoteLine[];
  monthlyLines: QuoteLine[];
}

const sumLines = (lines: QuoteLine[], key: "regular" | "payable" | "later") =>
  round2(lines.reduce((total, line) => total + line[key], 0));

/** The offer ends 31 December 2026 at 11:59 pm Alberta time (UTC-6 all year since 2026-11-01). */
export const CHRISTMAS_ENDS_MS = Date.UTC(2027, 0, 1, 6, 0, 0);
/** The offer is for the first this-many businesses (Harry, 2026-11-15); counted at checkout. */
export const CHRISTMAS_CAP = 1000;

/** True for the code CHRISTMAS (any case) while the offer runs (WEB-030). */
export function isChristmasCode(code: string, now: number = Date.now()): boolean {
  return now < CHRISTMAS_ENDS_MS && code.trim().toUpperCase() === "CHRISTMAS";
}

/**
 * The single source of truth for what the checkout shows and charges.
 * Today = one-time items (setup parts, optional priority build) + the first month of every monthly
 * item. Monthly = recurring items, billed again one month after the order. With CHRISTMAS,
 * `payable` on a monthly line is the price for the first PRICING.launchMonths months; `regular`
 * applies after that. The animated upgrade and the Premium AI model are flat and never discounted.
 * Referral pricing is applied by Harry after the referral is confirmed (ADR 0011).
 */
export function computeQuote(input: QuoteInput): Quote {
  const codeApplied = isChristmasCode(input.code);
  const plan: Plan = input.plan ?? "website";
  const withWebsite = hasWebsite(plan);
  const wantsAI = !withWebsite || input.addons.includes("ai_receptionist");
  const ai = AI_RECEPTIONIST;
  /** `base` is the price before the code, when it differs from the list price (the bundle rate). */
  const line = (key: QuoteKey, label: string, regular: number, discounted = true, base = regular): QuoteLine => ({
    key,
    label,
    regular,
    payable: codeApplied && discounted ? launchPrice(base) : base,
    later: base,
  });

  const dueNowLines: QuoteLine[] = [];
  const monthlyLines: QuoteLine[] = [];

  if (withWebsite) {
    dueNowLines.push(
      plan === "website_basic"
        ? line("basicSetup", `${PLAN_NAMES.basic}: setup`, PRICING.basicSetupRegular)
        : line("bookingSetup", `${PLAN_NAMES.booking}: setup`, PRICING.setupRegular),
    );
    if (input.delivery === "priority") {
      dueNowLines.push(line("priority", "Priority build (2 business days)", PRICING.priorityFee));
    }
    monthlyLines.push(
      plan === "website_basic"
        ? line("basicMonthly", `${PLAN_NAMES.basic}, monthly`, PRICING.basicMonthlyRegular)
        : line("bookingMonthly", `${PLAN_NAMES.booking}, monthly`, PRICING.monthlyRegular),
    );
    if (input.addons.includes("animated")) {
      monthlyLines.push(line("animated", "Animated design", EXTRAS.animatedMonthly));
    }
    if (input.domain === "managed") {
      monthlyLines.push(line("domain", ".ca domain registered and looked after for you", EXTRAS.managedDomainMonthly));
    }
  }

  if (wantsAI) {
    dueNowLines.push(line("aiSetup", "AI receptionist: setup", ai.setupFee));
    monthlyLines.push(
      withWebsite
        ? line("aiBundle", `AI receptionist (${ai.includedMinutes} min a month, ${ai.bundleOffPercent}% off with a website)`, ai.regularMonthly, true, ai.bundleMonthly)
        : line("aiAlone", `AI receptionist (${ai.includedMinutes} min a month)`, ai.regularMonthly),
    );
    if (input.addons.includes("ai_premium")) {
      monthlyLines.push(line("premium", "Premium AI model", ai.premiumMonthly, false));
    }
  }

  const dueNowRegular = sumLines(dueNowLines, "regular");
  const dueNowPayable = sumLines(dueNowLines, "payable");
  const monthlyRegular = sumLines(monthlyLines, "regular");
  const monthlyPayable = sumLines(monthlyLines, "payable");
  return {
    codeApplied,
    dueNowRegular,
    dueNowPayable,
    todayRegular: round2(dueNowRegular + monthlyRegular),
    todayPayable: round2(dueNowPayable + monthlyPayable),
    monthlyRegular,
    monthlyPayable,
    monthlyLater: sumLines(monthlyLines, "later"),
    dueNowLines,
    monthlyLines,
  };
}
