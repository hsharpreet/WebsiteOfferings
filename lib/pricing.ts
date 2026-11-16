/**
 * What the site charges. These numbers must match the Stripe prices (docs/18).
 * Two website plans since 2026-11-16 (ADR 0018), same $299 setup:
 *   "Website" (plan `website_basic`): $49/mo. No online booking, no included change requests.
 *   "Website with booking" (plan `website`): $99/mo. Booking, reminders, two changes a month.
 * Regular prices: website $299 setup + $49 or $99/mo; AI receptionist $299 setup + $249/mo
 * ($224.10/mo, 10% off, when ordered with a website); priority $249; managed .ca domain $4.99/mo.
 * The first month after go-live is free: monthly billing starts one month later (ADR 0016).
 * The code CHRISTMAS takes 60% off everything in the order: one-time fees at checkout, and
 * every monthly fee for the first 12 months after go-live. From month 13 the regular monthly
 * price applies. The Premium AI model and extra-minute packs are never discounted (they are
 * priced close to our per-minute cost).
 */

/** Price with the 60% CHRISTMAS discount, rounded to the cent the way Stripe rounds it. */
export function launchPrice(regular: number): number {
  return Math.round(regular * 40) / 100;
}

export const PRICING = {
  setupRegular: 299,
  setupLaunch: launchPrice(299),
  /** "Website with booking": online booking, reminders and two change requests a month. */
  monthlyRegular: 99,
  monthlyLaunch: launchPrice(99),
  /** "Website": the site, hosting and security. No booking; each change request is paid. */
  basicMonthlyRegular: 49,
  basicMonthlyLaunch: launchPrice(49),
  priorityFee: 249,
  priorityLaunch: launchPrice(249),
  /** Standard delivery is a range, counted from the day we have the customer's details. */
  standardDaysMin: 5,
  standardDaysMax: 10,
  priorityDays: 2,
  /**
   * Days from payment to the first monthly charge: the build time plus the free first month.
   * Stripe runs this as a trial on the subscription; Harry moves the date if go-live moves.
   */
  trialDaysStandard: 45,
  trialDaysPriority: 35,
  launchOffPercent: 60,
  /** How many months of monthly fees the CHRISTMAS discount covers. */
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
 * AI receptionist (Retell). Our cost is per minute (about C$0.16 Standard, C$0.22 Premium), so
 * the plan defines what is included. $249/mo covers 500 minutes on the Standard model, with or
 * without a website. Two optional packs, never discounted:
 * - Premium AI model: +$49/mo. A stronger model; adds no minutes.
 * - Extra minutes: $129 for 500 more minutes in that month. Added when the 500 run out.
 * One-time setup $299 covers building the agent. Cancel anytime.
 */
export const AI_RECEPTIONIST = {
  regularMonthly: 249,
  launchMonthly: launchPrice(249),
  /** 10% off the AI monthly fee when it is ordered together with a website. */
  bundleOffPercent: 10,
  bundleMonthly: 224.1,
  bundleLaunchMonthly: launchPrice(224.1),
  setupFee: 299,
  setupLaunch: launchPrice(299),
  includedMinutes: 500,
  /** Minutes included in the free first month (our cost is per minute). */
  freeMonthMinutes: 100,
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
  /** Languages included in a website; more are quoted. */
  includedLanguages: 2,
  extraRevision: 25,
  /** The first paid monthly fee is refundable for this many days after it is charged (see /refund). */
  guaranteeDays: 30,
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

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount.toLocaleString("en-CA")}` : `$${amount.toFixed(2)}`;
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
  /** "ai_receptionist" (website plan only — implied on ai_only) and "ai_premium". */
  addons: string[];
  delivery: Delivery;
  domain?: DomainChoice;
  /** Promo code the customer typed. "CHRISTMAS" (any case) applies the launch rate. */
  code: string;
}

export interface QuoteLine {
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
  dueNowRegular: number;
  dueNowPayable: number;
  monthlyRegular: number;
  monthlyPayable: number;
  /** Monthly total once the CHRISTMAS months are over (equals monthlyPayable without the code). */
  monthlyLater: number;
  /** Days from payment to the first monthly charge (build time + the free first month). */
  trialDays: number;
  dueNowLines: QuoteLine[];
  monthlyLines: QuoteLine[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const sumLines = (lines: QuoteLine[], key: "regular" | "payable" | "later") =>
  round2(lines.reduce((total, line) => total + line[key], 0));

/** Days from payment to the first monthly charge. */
export function trialDaysFor(plan: Plan, delivery: Delivery): number {
  return hasWebsite(plan) && delivery === "priority" ? PRICING.trialDaysPriority : PRICING.trialDaysStandard;
}

export function isChristmasCode(code: string): boolean {
  return code.trim().toUpperCase() === "CHRISTMAS";
}

/**
 * The single source of truth for what the checkout shows and charges.
 * Due now = one-time items (website setup, optional priority build, AI setup).
 * Monthly = recurring items. The first month after go-live is free. With CHRISTMAS, `payable` on a monthly line
 * is the price for the first PRICING.launchMonths months; `regular` applies after that.
 * The Premium AI model is flat and never discounted.
 * Referral pricing is applied by Harry after the referral is confirmed (ADR 0011).
 */
export function computeQuote(input: QuoteInput): Quote {
  const codeApplied = isChristmasCode(input.code);
  const plan: Plan = input.plan ?? "website";
  const withWebsite = hasWebsite(plan);
  const wantsAI = !withWebsite || input.addons.includes("ai_receptionist");
  const ai = AI_RECEPTIONIST;
  /** `base` is the price before the code, when it differs from the list price (the bundle rate). */
  const line = (label: string, regular: number, discounted = true, base = regular): QuoteLine => ({
    label,
    regular,
    payable: codeApplied && discounted ? launchPrice(base) : base,
    later: base,
  });

  const dueNowLines: QuoteLine[] = [];
  const monthlyLines: QuoteLine[] = [];

  if (withWebsite) {
    dueNowLines.push(line("Website setup", PRICING.setupRegular));
    if (input.delivery === "priority") {
      dueNowLines.push(line("Priority build (2 business days)", PRICING.priorityFee));
    }
    monthlyLines.push(
      plan === "website_basic"
        ? line("Website monthly (no online booking)", PRICING.basicMonthlyRegular)
        : line("Website with booking, monthly", PRICING.monthlyRegular),
    );
    if (input.domain === "managed") {
      monthlyLines.push(line(".ca domain registered and looked after for you", EXTRAS.managedDomainMonthly));
    }
  }

  if (wantsAI) {
    dueNowLines.push(line("AI receptionist setup", ai.setupFee));
    monthlyLines.push(
      withWebsite
        ? line(`AI receptionist (${ai.includedMinutes} min a month, ${ai.bundleOffPercent}% off with a website)`, ai.regularMonthly, true, ai.bundleMonthly)
        : line(`AI receptionist (${ai.includedMinutes} min a month)`, ai.regularMonthly),
    );
    if (input.addons.includes("ai_premium")) {
      monthlyLines.push(line("Premium AI model", ai.premiumMonthly, false));
    }
  }

  return {
    codeApplied,
    dueNowRegular: sumLines(dueNowLines, "regular"),
    dueNowPayable: sumLines(dueNowLines, "payable"),
    monthlyRegular: sumLines(monthlyLines, "regular"),
    monthlyPayable: sumLines(monthlyLines, "payable"),
    monthlyLater: sumLines(monthlyLines, "later"),
    trialDays: trialDaysFor(plan, input.delivery),
    dueNowLines,
    monthlyLines,
  };
}
