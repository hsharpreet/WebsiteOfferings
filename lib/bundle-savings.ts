import { BUNDLE_EXTRA_OFF_PERCENT, type Quote } from "@/lib/pricing";

/** Lines the extra 10% bundle discount touches (never the AI lines, priority build or .ca domain). */
const BUNDLED_SETUP = ["basicSetup", "bookingSetup", "teamSetup"];
const BUNDLED_MONTHLY = ["basicMonthly", "bookingMonthly", "teamMonthly"];

const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * What the extra bundle discount takes off, for the "Bundle: extra 10% off −$X (and −$Y/mo)" line.
 * The quote already has the bundle applied (after any code), so the amount before it is
 * payable / (1 − percent). Returns zeros when there is no bundle.
 */
export function bundleTodaySavings(
  quote: Pick<Quote, "bundle" | "allDueNowLines" | "allMonthlyLines" | "prepaidMonths">,
): number {
  const s = bundleSavings(quote);
  return round2(s.setup + s.monthly * (quote.prepaidMonths > 0 ? quote.prepaidMonths : 1));
}

export function bundleSavings(quote: Pick<Quote, "bundle" | "allDueNowLines" | "allMonthlyLines">): {
  setup: number;
  monthly: number;
} {
  if (!quote.bundle) return { setup: 0, monthly: 0 };
  const keep = 1 - BUNDLE_EXTRA_OFF_PERCENT / 100;
  const saved = (lines: { key: string; payable: number }[], keys: string[]) =>
    round2(lines.filter((l) => keys.includes(l.key)).reduce((sum, l) => sum + (l.payable / keep - l.payable), 0));
  return {
    setup: saved(quote.allDueNowLines, BUNDLED_SETUP),
    monthly: saved(quote.allMonthlyLines, BUNDLED_MONTHLY),
  };
}
