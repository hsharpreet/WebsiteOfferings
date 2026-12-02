"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import type { Locale } from "@/lib/i18n/types";
import { useOfferNow } from "@/components/portal/use-offer-now";
import {
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CANCEL,
  CHRISTMAS_ENDS_MS,
  CHRISTMAS_PREPAID_MONTHS,
  christmasPromoVisible,
  launchPrice,
  longDate,
  PACKS,
  PRICING,
  PROMO_CODES,
  RENEWAL,
  SMS_ALLOWANCE,
} from "@/lib/pricing";

const DATE_LOCALE: Record<Locale, string> = { en: "en-CA", fr: "fr-CA", es: "es-CA" };

type PlanKey = "basic" | "booking" | "ai";

/**
 * Standalone "Custom requests" band: rendered after the table and optional extras on /pricing
 * (Run 9b), and optionally below the table on /leads.
 */
export function CustomRequestsBand({ locale }: { locale?: Locale }) {
  const ctx = useLocale().locale;
  const lang = locale ?? ctx;
  const c = pricingTableCopy[lang];

  return (
    <section id="custom-requests" className="pane pt-custom-band" aria-label={c.customTitle}>
      <div className="pt-custom-copy">
        <h2 className="pt-box-title">{c.customTitle}</h2>
        <p className="pt-val">{c.customBody}</p>
      </div>
      <div className="pt-actions">
        <Link href="/about#contact" className="btn btn-primary">{c.contact}</Link>
        <a href={PRICING.contactPhoneHref} className="btn btn-glass">{c.callUs} {PRICING.contactPhoneDisplay}</a>
      </div>
    </section>
  );
}

/**
 * The one price comparison table (WEB-049, refined Run 9b): full-width 3-column comparison table,
 * one highlighted promo line at the top ("CHRISTMAS" appears once), struck-through regular prices
 * beside green discounted amounts, add-on packs as rows inside the plan columns, and a direct
 * "Start with this plan" button per column linking to /request?plan=<plan>.
 * Used on /pricing and on the "Pricing table" tab of /leads. Every number comes from lib/pricing.
 * The simultaneous-calls claim is written here and nowhere else.
 */
export function PricingTable({ locale, withCustom = false, now }: { locale?: Locale; withCustom?: boolean; now?: number }) {
  const ctx = useLocale().locale;
  const lang = locale ?? ctx;
  const at = useOfferNow(now);
  const c = pricingTableCopy[lang];
  const $ = pagesCopy[lang].price;
  const promoOn = christmasPromoVisible(at);
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[lang]);

  const plans = [
    { key: "basic" as const, setup: PRICING.basicSetupRegular, monthly: PRICING.basicMonthlyRegular, href: "/request?plan=basic" },
    { key: "booking" as const, setup: PRICING.setupRegular, monthly: PRICING.monthlyRegular, href: "/request?plan=booking" },
    { key: "ai" as const, setup: AI_TILE.setup, monthly: AI_TILE.monthly, href: "/request?plan=ai" },
  ];

  const packTextsVal = c.packTexts(PACKS.texts.size, $(PACKS.texts.price));
  const packMinutesVal = c.packMinutes(PACKS.minutes.size, $(PACKS.minutes.price));

  const values = (
    key: PlanKey,
  ): { edits: string | null; texts: string | null; minutes: string | null; calls: string | null; extraTexts: string | null; extraMinutes: string | null } =>
    key === "basic"
      ? { edits: c.edits.basic, texts: null, minutes: null, calls: null, extraTexts: null, extraMinutes: null }
      : key === "booking"
        ? {
            edits: c.edits.booking,
            texts: c.texts.booking(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember),
            minutes: null,
            calls: null,
            extraTexts: packTextsVal,
            extraMinutes: null,
          }
        : {
            edits: null,
            texts: c.texts.ai(AI_TILE.texts),
            minutes: c.minutes(AI.baseMinutes, AI.bonusMinutes),
            calls: c.calls(AI.simultaneousCalls),
            extraTexts: packTextsVal,
            extraMinutes: packMinutesVal,
          };

  const price = (regular: number, unit: string) =>
    promoOn ? (
      <div className="pt-price-stack">
        <p className="pt-price" data-promo-code={PROMO_CODES.monthly}>
          <s className="pt-was"><span className="sr-only">{c.regularSr} </span>{$(regular)}{unit}</s>
          <span className="pt-now">{$(launchPrice(regular, 50))}{unit}</span>
          <span className="pt-tag">{c.priceTagMonthly(PRICING.monthlyOffPercent)}</span>
        </p>
        <p className="pt-price pt-price-alt" data-promo-code={PROMO_CODES.prepaid}>
          <span className="pt-now-alt">{$(launchPrice(regular, 60))}{unit}</span>
          <span className="pt-tag">{c.priceTagPrepaid(PRICING.prepaidOffPercent)}</span>
        </p>
      </div>
    ) : (
      <p className="pt-price">
        <span className="pt-now">{$(regular)}{unit}</span>
      </p>
    );

  return (
    <section className="pt" aria-label={c.title}>
      <div className="pt-top">
        <div>
          <h2 className="pt-title">{c.title}</h2>
          <p className="pt-lead">{c.lead}</p>
        </div>
        <p className="pt-cad">{c.cad}</p>
      </div>

      {promoOn && (
        <div className="pt-promo" role="note">
          <ul className="pt-promo-list">
            <li className="pt-promo-item" data-promo-line={PROMO_CODES.monthly}>
              {c.promoPrefix}
              <strong className="pt-promo-code">{PROMO_CODES.monthly}</strong>{" "}
              {c.promoMonthlyDesc(PRICING.monthlyOffPercent, PRICING.promoMonths)}.
            </li>
            <li className="pt-promo-item" data-promo-line={PROMO_CODES.prepaid}>
              {c.promoPrefixAlt}
              <strong className="pt-promo-code">{PROMO_CODES.prepaid}</strong>{" "}
              {c.promoPrepaidDesc(PRICING.prepaidOffPercent, CHRISTMAS_PREPAID_MONTHS)}.
            </li>
          </ul>
          <p className="pt-promo-rise">{c.promoPricesRise}</p>
        </div>
      )}

      <div className="pt-grid">
        {plans.map((plan, i) => {
          const v = values(plan.key);
          const rows: [string, string | null][] = [
            [c.rows.edits, v.edits],
            [c.rows.texts, v.texts],
            [c.rows.minutes, v.minutes],
            [c.rows.calls, v.calls],
            [c.rows.extraTexts, v.extraTexts],
            [c.rows.extraMinutes, v.extraMinutes],
          ];
          return (
            <article
              key={plan.key}
              id={`plan-${plan.key}`}
              className="pane pt-col"
              data-plan={plan.key}
            >
              <div className="pt-head">
                <h3 className="pt-name">{c.plans[i].name}</h3>
                <p className="pt-sub">{c.plans[i].sub}</p>
                <p className="pt-best"><strong>{c.bestForLabel}</strong> {c.plans[i].bestFor}</p>
              </div>

              <div className="pt-row">
                <p className="pt-label">{c.rows.setup}</p>
                {price(plan.setup, "")}
              </div>
              <div className="pt-row">
                <p className="pt-label">{c.rows.monthly}</p>
                {price(plan.monthly, c.perMonth)}
              </div>
              {rows.map(([label, value]) => (
                <div className="pt-row" key={label}>
                  <p className="pt-label">{label}</p>
                  {value ? (
                    <p className="pt-val">{value}</p>
                  ) : (
                    <p className="pt-val is-no"><span aria-hidden>✗</span><span className="sr-only">{c.notIncluded}</span></p>
                  )}
                </div>
              ))}
              <Link href={plan.href} className="btn btn-primary w-full">{c.plans[i].cta}</Link>
            </article>
          );
        })}
      </div>

      <p className="pt-fine">
        {c.packsNote} {c.offerEnds(ends)} {c.yearTwo(RENEWAL.offPercent)}
      </p>

      <div className="pt-lock" role="note">
        <strong>{c.noLock}</strong>
        <span>{c.noLockBody(CANCEL.days)}</span>
      </div>

      {withCustom && <CustomRequestsBand locale={lang} />}
    </section>
  );
}
