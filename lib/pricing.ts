/**
 * What the site charges today, and the regular rate after the launch offer ends.
 * 60% off $499 is $199.60, rounded down to $199.
 * 60% off $125 is $50 exactly.
 * A confirmed referral is another 15% off the launch price:
 * $199 → $169 (rounded down from $169.15) and $50 → $42.50.
 */
export const PRICING = {
  setupRegular: 499,
  setupLaunch: 199,
  monthlyRegular: 125,
  monthlyLaunch: 50,
  referralSetup: 169,
  referralMonthly: 42.5,
  priorityFee: 99,
  standardDays: 7,
  priorityDays: 2,
  launchOffPercent: 60,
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
   * Invite people to phone (855) 772-2650 only once the Retell agent answers it (ADR 0014).
   * Until then the site offers booking first, and the number stays as a plain contact detail.
   */
  aiLineLive: false,
} as const;

/**
 * AI receptionist (Retell). Our cost is per minute, so the price defines what is included
 * (ADR 0012). Regular $250/mo. CHRISTMAS: 60% off with a Bookfront website → $99 (rounded
 * down in the customer's favour, like $499 → $199); 50% off on its own → $125. One-time setup
 * covers building the agent and is waived with a website. Premium and overage are never
 * discounted. Cancel anytime.
 */
export const AI_RECEPTIONIST = {
  regularMonthly: 250,
  launchWithWebsite: 99,
  launchAlone: 125,
  setupFee: 99,
  includedMinutes: 500,
  /** Upgrade to a stronger model (Claude 5.5 Sonnet / GPT 6.1 Sol) for complex calls. */
  premiumMonthly: 50,
  overageStandard: 0.25,
  overagePremium: 0.4,
  /** Plain-language size of the allowance: minutes at a typical 2.5-minute call. */
  includedCalls: 200,
  /** Calls one business can have at once. Retell allows 20 per account across all customers (+US$8/mo each). */
  simultaneousCalls: 5,
  /** Our estimate of one full-time front-desk hire in Alberta, for the comparison table. */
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
  managedDomainMonthly: 10,
  /** Languages included in a website; more are quoted. */
  includedLanguages: 2,
  extraRevision: 25,
  guaranteeDays: 30,
  priceLockYears: 5,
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
/** "website" = the website package (AI optional); "ai_only" = the AI receptionist on its own. */
export type Plan = "website" | "ai_only";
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
  regular: number;
  payable: number;
}

export interface Quote {
  codeApplied: boolean;
  dueNowRegular: number;
  dueNowPayable: number;
  monthlyRegular: number;
  monthlyPayable: number;
  dueNowLines: QuoteLine[];
  monthlyLines: QuoteLine[];
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const sumLines = (lines: QuoteLine[], key: "regular" | "payable") =>
  round2(lines.reduce((total, line) => total + line[key], 0));

export function isChristmasCode(code: string): boolean {
  return code.trim().toUpperCase() === "CHRISTMAS";
}

/**
 * The single source of truth for what the checkout shows and charges.
 * Due now = one-time items (setup, optional priority build, AI setup).
 * Monthly = recurring items, billed from go-live.
 * Priority, Premium AI, the managed domain and overage are flat and never discounted.
 * Referral pricing is applied by Harry after the referral is confirmed (ADR 0011).
 */
export function computeQuote(input: QuoteInput): Quote {
  const codeApplied = isChristmasCode(input.code);
  const plan: Plan = input.plan ?? "website";
  const withWebsite = plan === "website";
  const wantsAI = !withWebsite || input.addons.includes("ai_receptionist");
  const ai = AI_RECEPTIONIST;

  const dueNowLines: QuoteLine[] = [];
  const monthlyLines: QuoteLine[] = [];

  if (withWebsite) {
    dueNowLines.push({
      label: "Website setup",
      regular: PRICING.setupRegular,
      payable: codeApplied ? PRICING.setupLaunch : PRICING.setupRegular,
    });
    if (input.delivery === "priority") {
      dueNowLines.push({
        label: "Priority build (2 business days)",
        regular: PRICING.priorityFee,
        payable: PRICING.priorityFee,
      });
    }
    monthlyLines.push({
      label: "Website monthly",
      regular: PRICING.monthlyRegular,
      payable: codeApplied ? PRICING.monthlyLaunch : PRICING.monthlyRegular,
    });
    if (input.domain === "managed") {
      monthlyLines.push({
        label: ".ca domain registered and looked after for you",
        regular: EXTRAS.managedDomainMonthly,
        payable: EXTRAS.managedDomainMonthly,
      });
    }
  }

  if (wantsAI) {
    dueNowLines.push({
      label: withWebsite ? "AI receptionist setup (waived with a website)" : "AI receptionist setup",
      regular: ai.setupFee,
      payable: withWebsite ? 0 : ai.setupFee,
    });
    monthlyLines.push({
      label: `AI receptionist (${ai.includedMinutes} min a month)`,
      regular: ai.regularMonthly,
      payable: codeApplied ? (withWebsite ? ai.launchWithWebsite : ai.launchAlone) : ai.regularMonthly,
    });
    if (input.addons.includes("ai_premium")) {
      monthlyLines.push({
        label: "Premium AI model",
        regular: ai.premiumMonthly,
        payable: ai.premiumMonthly,
      });
    }
  }

  return {
    codeApplied,
    dueNowRegular: sumLines(dueNowLines, "regular"),
    dueNowPayable: sumLines(dueNowLines, "payable"),
    monthlyRegular: sumLines(monthlyLines, "regular"),
    monthlyPayable: sumLines(monthlyLines, "payable"),
    dueNowLines,
    monthlyLines,
  };
}
