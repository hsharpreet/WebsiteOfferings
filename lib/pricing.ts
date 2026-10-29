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
  /** Legal entity behind the Bookfront brand — must match carrier/payment registrations. */
  legalName: "Tru Agentic AI Inc.",
} as const;

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

/**
 * Chargeable add-ons and their regular vs launch (Christmas) monthly price.
 * The launch figures are authoritative (they match the homepage); we do not re-derive
 * them from the 60% headline, which would leave $199.60-style rounding artefacts.
 * See ADR 0011 (CHRISTMAS discounts the core package and the add-ons).
 */
export const ADDON_PRICES = {
  ai_receptionist: { regularMonthly: 247.5, launchMonthly: 99 },
} as const;

export type Delivery = "standard" | "priority";

export interface QuoteInput {
  addons: string[];
  delivery: Delivery;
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
 * Due now = one-time items (setup, optional priority build).
 * Monthly = recurring items (subscription, optional AI receptionist), billed from go-live.
 * Priority is a flat rush fee and is never discounted. Referral pricing is applied by
 * Harry after the referral is confirmed (ADR 0011), not in self-serve checkout.
 */
export function computeQuote(input: QuoteInput): Quote {
  const codeApplied = isChristmasCode(input.code);

  const dueNowLines: QuoteLine[] = [
    {
      label: "Website setup",
      regular: PRICING.setupRegular,
      payable: codeApplied ? PRICING.setupLaunch : PRICING.setupRegular,
    },
  ];
  if (input.delivery === "priority") {
    dueNowLines.push({
      label: "Priority build (2 business days)",
      regular: PRICING.priorityFee,
      payable: PRICING.priorityFee,
    });
  }

  const monthlyLines: QuoteLine[] = [
    {
      label: "Monthly subscription",
      regular: PRICING.monthlyRegular,
      payable: codeApplied ? PRICING.monthlyLaunch : PRICING.monthlyRegular,
    },
  ];
  if (input.addons.includes("ai_receptionist")) {
    const addon = ADDON_PRICES.ai_receptionist;
    monthlyLines.push({
      label: "AI receptionist",
      regular: addon.regularMonthly,
      payable: codeApplied ? addon.launchMonthly : addon.regularMonthly,
    });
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
