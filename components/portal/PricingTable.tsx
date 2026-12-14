"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import type { Locale } from "@/lib/i18n/types";
import { useOfferNow } from "@/components/portal/use-offer-now";
import {
  AI_RECEPTIONIST as AI,
  AI_COMBO,
  AI_TILE,
  BOOKING_MONTHLY,
  BOOKING_SETUP,
  BUNDLE_EXTRA_OFF_PERCENT,
  CANCEL,
  CHRISTMAS_ENDS_MS,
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

/** The "Website + Booking" example card (D-030): the 10% bundle, shown as an example, not a separate plan. */
const bundleCopy: Record<
  Locale,
  {
    title: string;
    sub: (pct: number) => string;
    together: (setup: string, monthly: string, wasSetup: string, wasMonthly: string) => string;
    build: (website: string, booking: string, pct: number, total: string) => string;
    cta: string;
  }
> = {
  en: {
    build: (w, b, pct, total) => `Website ${w} + Booking ${b} − ${pct}% bundle = ${total}`,
    title: "Website + Booking",
    sub: (pct) => `Tick both and take an extra ${pct}% off, after any code.`,
    together: (s, m, ws, wm) => `Together: ${s} setup and ${m}/mo, instead of ${ws} and ${wm}/mo.`,
    cta: "Start with both",
  },
  fr: {
    build: (w, b, pct, total) => `Site Web ${w} + réservation ${b} − ${pct} % forfait = ${total}`,
    title: "Site Web + réservation",
    sub: (pct) => `Choisissez les deux : ${pct} % de rabais de plus, après le code.`,
    together: (s, m, ws, wm) => `Ensemble : ${s} de mise en place et ${m}/mois, au lieu de ${ws} et ${wm}/mois.`,
    cta: "Commencer avec les deux",
  },
  es: {
    build: (w, b, pct, total) => `Sitio web ${w} + reservas ${b} − ${pct}% paquete = ${total}`,
    title: "Sitio web + reservas",
    sub: (pct) => `Elija ambos y obtenga un ${pct}% menos, después del código.`,
    together: (s, m, ws, wm) => `Juntos: ${s} de configuración y ${m}/mes, en vez de ${ws} y ${wm}/mes.`,
    cta: "Empezar con ambos",
  },
};

/** P5: the AI part when ordered with a website or booking. No bundle discount on it. */
const aiComboCopy: Record<Locale, (setup: string, monthly: string) => string> = {
  en: (s, m) => `${s} + ${m}/mo with a website or booking.`,
  fr: (s, m) => `${s} + ${m}/mois avec un site ou la réservation.`,
  es: (s, m) => `${s} + ${m}/mes con un sitio o reservas.`,
};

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
export function PricingTable({
  locale,
  withCustom = false,
  compact = false,
  now,
}: {
  locale?: Locale;
  withCustom?: boolean;
  compact?: boolean;
  now?: number;
}) {
  const ctx = useLocale().locale;
  const lang = locale ?? ctx;
  const at = useOfferNow(now);
  const c = pricingTableCopy[lang];
  const pPricing = pagesCopy[lang].pricing;
  const $ = pagesCopy[lang].price;
  const promoOn = christmasPromoVisible(at);
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[lang]);
  const [expanded, setExpanded] = useState<Record<PlanKey, boolean>>({
    basic: false,
    booking: false,
    ai: false,
  });

  const togglePlan = (key: PlanKey) =>
    setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const plans = [
    { key: "basic" as const, setup: PRICING.basicSetupRegular, monthly: PRICING.basicMonthlyRegular, href: "/request?plan=basic" },
    { key: "booking" as const, setup: BOOKING_SETUP, monthly: BOOKING_MONTHLY, href: "/request?plan=booking" },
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

  /** `extraOff` is the bundle percent: applied AFTER the code, rounded to the cent (800 -> 400 -> 360). */
  const price = (regular: number, unit: string, extraOff = 0) => {
    const b = (n: number) => (extraOff ? Math.round(n * (100 - extraOff)) / 100 : n);
    return promoOn ? (
      <p className="pt-price" data-promo-code={PROMO_CODES.monthly}>
        <s className="pt-was"><span className="sr-only">{c.regularSr} </span>{$(regular)}{unit}</s>
        <span className="pt-now">{$(b(launchPrice(regular, 50)))}{unit}</span>
        <span className="pt-tag pt-tag-code">{c.withCode(PROMO_CODES.monthly)}</span>
      </p>
    ) : (
      <p className="pt-price">
        {extraOff > 0 && <s className="pt-was"><span className="sr-only">{c.regularSr} </span>{$(regular)}{unit}</s>}
        <span className="pt-now">{$(b(regular))}{unit}</span>
      </p>
    );
  };

  const bundle = bundleCopy[lang];
  // The build line shows the parts at the price in force: after CHRISTMAS50 while the promo is live, else regular.
  const buildPart = (regular: number) => (promoOn ? launchPrice(regular, 50) : regular);
  const bundleSetupNow = promoOn ? PRICING.setupMonthlyPromo : PRICING.setupBundled;
  const bundleMonthlyNow = promoOn ? PRICING.monthlyMonthlyPromo : PRICING.monthlyBundled;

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
        <div id="codes" className="pt-promo" role="note">
          <ul className="pt-promo-list">
            <li className="pt-promo-item" data-promo-line={PROMO_CODES.monthly}>
              {c.promoPrefix}
              <strong className="pt-promo-code">{PROMO_CODES.monthly}</strong>{" "}
              {c.promoMonthlyDesc(PRICING.monthlyOffPercent, PRICING.promoMonths)}.
            </li>
          </ul>
          <p className="pt-promo-rise">{c.promoPricesRise}</p>
        </div>
      )}

      <div className={compact ? "pt-grid pt-grid-compact" : "pt-grid"}>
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
          const basicBullets = pPricing.basicPoints("");
          const keyPoints: string[] = c.keywords[plan.key];
          const fullPoints: string[] =
            plan.key === "basic"
              ? [
                  basicBullets[0],
                  basicBullets[1],
                  basicBullets[3],
                  `${c.rows.edits}: ${v.edits}`,
                ]
              : plan.key === "booking"
                ? [
                    pPricing.websitePoints[0],
                    pPricing.websitePoints[1],
                    `${c.rows.texts}: ${v.texts}`,
                    `${c.rows.edits}: ${v.edits}`,
                  ]
                : [
                    `${c.rows.minutes}: ${v.minutes}`,
                    `${c.rows.texts}: ${v.texts}`,
                    `${c.rows.calls}: ${v.calls}`,
                    pPricing.aiNumber,
                  ];
          const foldedRows: [string, string | null][] =
            plan.key === "basic"
              ? rows.slice(1)
              : plan.key === "booking"
                ? [
                    [c.includedExtraLabel, pPricing.websitePoints[3]],
                    [c.rows.extraTexts, v.extraTexts],
                    [c.rows.minutes, v.minutes],
                    [c.rows.calls, v.calls],
                    [c.rows.extraMinutes, v.extraMinutes],
                  ]
                : [
                    [c.includedExtraLabel, pPricing.aiModel],
                    [c.rows.extraTexts, v.extraTexts],
                    [c.rows.extraMinutes, v.extraMinutes],
                    [c.rows.edits, v.edits],
                  ];
          const isOpen = expanded[plan.key];
          const panelId = `plan-${plan.key}-details`;

          return (
            <article
              key={plan.key}
              id={`plan-${plan.key}`}
              className={compact ? "pane pt-col pt-col-compact" : "pane pt-col"}
              data-plan={plan.key}
            >
              <div className="pt-head">
                <h3 className="pt-name">{c.plans[i].name}</h3>
                <p className="pt-sub">{c.plans[i].sub}</p>
                <p className="pt-best"><strong>{c.bestForLabel}</strong> {c.plans[i].bestFor}</p>
                {plan.key === "ai" && (
                  <p className="pt-best" data-ai-combo>{aiComboCopy[lang]($(AI_COMBO.setup), $(AI_COMBO.monthly))}</p>
                )}
              </div>

              <div className="pt-row">
                <p className="pt-label">{c.rows.setup}</p>
                {price(plan.setup, "")}
              </div>
              <div className="pt-row">
                <p className="pt-label">{c.rows.monthly}</p>
                {price(plan.monthly, c.perMonth)}
              </div>

              {compact ? (
                <>
                  <ul className="pt-key-list">
                    {keyPoints.map((point) => (
                      <li key={point} className="pt-key-item">
                        <span className="pt-key-check" aria-hidden>✓</span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-more">
                    <button
                      type="button"
                      className={`pt-more-toggle${isOpen ? " is-open" : ""}`}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => togglePlan(plan.key)}
                    >
                      <span>{isOpen ? c.hideDetails : c.seeEverything}</span>
                      <span className="pt-more-chev" aria-hidden>▾</span>
                    </button>
                    {isOpen && (
                      <div id={panelId} className="pt-more-panel">
                        <ul className="pt-key-list pt-full-list">
                          {fullPoints.map((point) => (
                            <li key={point} className="pt-key-item">
                              <span className="pt-key-check" aria-hidden>✓</span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                        {foldedRows.map(([label, value]) => (
                          <div className="pt-row pt-row-compact" key={label}>
                            <p className="pt-label">{label}</p>
                            {value ? (
                              <p className="pt-val">{value}</p>
                            ) : (
                              <p className="pt-val is-no"><span aria-hidden>✗</span><span className="sr-only">{c.notIncluded}</span></p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                rows.map(([label, value]) => (
                  <div className="pt-row" key={label}>
                    <p className="pt-label">{label}</p>
                    {value ? (
                      <p className="pt-val">{value}</p>
                    ) : (
                      <p className="pt-val is-no"><span aria-hidden>✗</span><span className="sr-only">{c.notIncluded}</span></p>
                    )}
                  </div>
                ))
              )}
              <Link href={plan.href} className="btn btn-primary w-full">{c.plans[i].cta}</Link>
            </article>
          );
        })}
      </div>

      {/* D-030: Website + Booking is not a plan of its own; this card is the 10% bundle example. */}
      <article id="plan-bundle" className="pane pt-col pt-bundle" data-plan="bundle">
        <div className="pt-head">
          <h3 className="pt-name">{bundle.title}</h3>
          <p className="pt-sub">{bundle.sub(BUNDLE_EXTRA_OFF_PERCENT)}</p>
        </div>
        <div className="pt-row">
          <p className="pt-label">{c.rows.setup}</p>
          {price(PRICING.setupRegular, "", BUNDLE_EXTRA_OFF_PERCENT)}
          <p className="pt-best" data-bundle-build="setup">
            {bundle.build($(buildPart(PRICING.basicSetupRegular)), $(buildPart(BOOKING_SETUP)), BUNDLE_EXTRA_OFF_PERCENT, $(bundleSetupNow))}
          </p>
        </div>
        <div className="pt-row">
          <p className="pt-label">{c.rows.monthly}</p>
          {price(PRICING.monthlyRegular, c.perMonth, BUNDLE_EXTRA_OFF_PERCENT)}
          <p className="pt-best" data-bundle-build="monthly">
            {bundle.build($(buildPart(PRICING.basicMonthlyRegular)), $(buildPart(BOOKING_MONTHLY)), BUNDLE_EXTRA_OFF_PERCENT, $(bundleMonthlyNow))}{c.perMonth}
          </p>
        </div>
        <Link href="/request?plan=bundle" className="btn btn-primary w-full">{bundle.cta}</Link>
      </article>

      <p className="pt-fine">
        {c.packsNote} {c.offerEnds(ends)} {c.yearTwo(RENEWAL.offPercent)}
      </p>

      <div className="pt-lock ah-guarantee-box" role="note">
        <strong>{c.noLock}</strong>
        <span>{c.noLockBody(CANCEL.days)}</span>
      </div>

      {withCustom && <CustomRequestsBand locale={lang} />}
    </section>
  );
}
