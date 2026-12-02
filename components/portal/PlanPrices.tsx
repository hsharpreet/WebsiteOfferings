"use client";

import { usePagesCopy } from "@/lib/i18n/context";
import { CHRISTMAS_PREPAID_MONTHS, launchPrice, RENEWAL, renewalPrice } from "@/lib/pricing";

/**
 * One plan's prices (ADR 0021, WEB-114): one-time setup and monthly fee, with regular struck out
 * and discounted amounts, showing both CHRISTMAS50 (50% off monthly) and CHRISTMAS60 (60% off
 * prepaid year), plus the 30% year-2 renewal and what is paid without a code.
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
  const setup50 = launchPrice(setup, 50);
  const monthly50 = launchPrice(monthly, 50);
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
            <span className="deal-now">{$(setup50)}</span>
            <span className="portal-plan-unit"> / {$(setupLaunch)}</span>
          </p>
        </div>
        <div>
          <p className="portal-plan-label">{r.monthlyLabel}</p>
          <p className="portal-plan-amount">
            {was(`${$(monthly)}${mo}`)}
            <span className="deal-now">{$(monthly50)}<span className="portal-plan-unit">{mo}</span></span>
            <span className="portal-plan-unit"> / {$(monthlyLaunch)}{mo}</span>
          </p>
        </div>
      </div>
      <p className="portal-plan-sub">{r.codeNote(months)} {r.fromMonth(RENEWAL.offPercent, $(renewalPrice(monthly)))}</p>
      <p className="portal-plan-tag">{r.noCode($(noCodeToday))}</p>
    </div>
  );
}
