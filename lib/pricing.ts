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
  phoneDisplay: "365-300-5095",
  phoneHref: "tel:+13653005095",
  email: "hello@bookfront.ca",
} as const;

export function money(amount: number): string {
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}
