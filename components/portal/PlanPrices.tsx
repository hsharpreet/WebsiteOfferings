"use client";

import { usePagesCopy } from "@/lib/i18n/context";
import { CHRISTMAS_PREPAID_MONTHS, RENEWAL, renewalPrice } from "@/lib/pricing";

/**
 * One plan's prices (ADR 0021, Harry 2026-11-19): only the one-time setup and the monthly fee,
 * each with the regular price crossed out and the CHRISTMAS price in the deal colour, a short note
 * that the CHRISTMAS price means paying the year up front and the 30% renew-the-year price (ADR 0022), then
 * what is paid without a code. No year totals here: the year maths lives only in the order
 * summary on /request. Used on /pricing and /ai-receptionist.
 */
export function PlanPrices({ setup, monthly, setupLaunch, monthlyLaunch, noCodeToday }: {
  setup: number;
  monthly: number;
  setupLaunch: number;
  monthlyLaunch: number;
  /** Today's charge without a code: setup + the first month. */
  noCodeToday: number;
}) {
  const p = usePagesCopy();
  const r = p.pricing;
  const $ = p.price;
  const mo = p.perMonth;
  const months = CHRISTMAS_PREPAID_MONTHS;
  const was = (text: string) => (
    <s className="portal-price-was"><span className="sr-only">{r.regular} </span>{text}</s>
  );

  return (
    <div className="portal-plan-prices">
      <p className="portal-plan-code">{r.yearLabel}</p>
      <div className="portal-plan-row">
        <div>
          <p className="portal-plan-label">{r.setupLabel}</p>
          <p className="portal-plan-amount">
            {was($(setup))}
            <span className="deal-now">{$(setupLaunch)}</span>
          </p>
        </div>
        <div>
          <p className="portal-plan-label">{r.monthlyLabel}</p>
          <p className="portal-plan-amount">
            {was(`${$(monthly)}${mo}`)}
            <span className="deal-now">{$(monthlyLaunch)}<span className="portal-plan-unit">{mo}</span></span>
          </p>
        </div>
      </div>
      <p className="portal-plan-sub">{r.codeNote(months)} {r.fromMonth(RENEWAL.offPercent, $(renewalPrice(monthly)))}</p>
      <p className="portal-plan-tag">{r.noCode($(noCodeToday))}</p>
    </div>
  );
}
