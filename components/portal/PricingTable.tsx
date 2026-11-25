"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CANCEL,
  CHRISTMAS_ENDS_MS,
  CHRISTMAS_PREPAID_MONTHS,
  EXTRAS,
  launchPrice,
  longDate,
  PACKS,
  PRICING,
  RENEWAL,
  SMS_ALLOWANCE,
} from "@/lib/pricing";

const DATE_LOCALE: Record<Locale, string> = { en: "en-CA", fr: "fr-CA", es: "es-CA" };
const EASE = [0.22, 1, 0.36, 1] as const;

type PlanKey = "basic" | "booking" | "ai";

/**
 * The one price table (WEB-049, refined Run 9): three wide plan columns, one highlighted promo line
 * at the top ("CHRISTMAS" appears once), selectable columns with a top action bar ("What's included"
 * + "See the demos"), and the struck-through regular prices beside the green discounted amounts.
 * Used on /pricing and on the "Pricing table" tab of /leads. Every number comes from lib/pricing.
 * The simultaneous-calls claim is written here and nowhere else.
 */
export function PricingTable({ locale, withOrder = false }: { locale?: Locale; withOrder?: boolean }) {
  const ctx = useLocale().locale;
  const lang = locale ?? ctx;
  const c = pricingTableCopy[lang];
  const $ = pagesCopy[lang].price;
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[lang]);
  const reduce = useReducedMotion();

  const [selected, setSelected] = useState<PlanKey>("booking");
  const [detailsOpen, setDetailsOpen] = useState(false);

  const selectPlan = (key: PlanKey) => {
    if (selected === key) return;
    setSelected(key);
    setDetailsOpen(false);
  };

  const plans = [
    { key: "basic" as const, setup: PRICING.basicSetupRegular, monthly: PRICING.basicMonthlyRegular, href: "/request?plan=basic", demoHref: "/demos#website" },
    { key: "booking" as const, setup: PRICING.setupRegular, monthly: PRICING.monthlyRegular, href: "/request?plan=booking", demoHref: "/demos#booking", featured: true },
    { key: "ai" as const, setup: AI_TILE.setup, monthly: AI_TILE.monthly, href: "/request?plan=ai", demoHref: "/demos#ai" },
  ];

  const values = (key: PlanKey): { texts: string | null; minutes: string | null; calls: string | null } =>
    key === "basic"
      ? { texts: null, minutes: null, calls: null }
      : key === "booking"
        ? { texts: c.texts.booking(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember), minutes: null, calls: null }
        : { texts: c.texts.ai(AI_TILE.texts), minutes: c.minutes(AI.baseMinutes, AI.bonusMinutes), calls: c.calls(AI.simultaneousCalls) };

  const detailsFor = (key: PlanKey): string[] =>
    key === "basic"
      ? c.planDetails.basic($(EXTRAS.extraRevision), PRICING.standardDaysMin, PRICING.standardDaysMax)
      : key === "booking"
        ? c.planDetails.booking(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember, CANCEL.days)
        : c.planDetails.ai(AI_TILE.texts, AI.baseMinutes, AI.bonusMinutes, CANCEL.days);

  const price = (regular: number, unit: string) => (
    <p className="pt-price">
      <s className="pt-was"><span className="sr-only">{c.regularSr} </span>{$(regular)}{unit}</s>
      <span className="pt-now">{$(launchPrice(regular))}{unit}</span>
    </p>
  );

  const table = (
    <section className="pt" aria-label={c.title}>
      <div className="pt-top">
        <div>
          <h2 className="pt-title">{c.title}</h2>
          <p className="pt-lead">{c.lead}</p>
        </div>
        <p className="pt-cad">{c.cad}</p>
      </div>

      <p className="pt-promo" role="note">
        {c.promoPrefix}
        <strong className="pt-promo-code">{c.promoCode}</strong>
        {c.promoSuffix(PRICING.launchOffPercent, CHRISTMAS_PREPAID_MONTHS)}
      </p>

      <div className="pt-grid">
        {plans.map((plan, i) => {
          const v = values(plan.key);
          const featured = "featured" in plan && plan.featured;
          const isSelected = selected === plan.key;
          const isDetailsOpen = isSelected && detailsOpen;
          const rows: [string, string | null][] = [
            [c.rows.texts, v.texts],
            [c.rows.minutes, v.minutes],
            [c.rows.calls, v.calls],
          ];
          return (
            <article
              key={plan.key}
              className={`pane pt-col${featured ? " is-featured" : ""}${isSelected ? " is-selected" : ""}`}
              data-plan={plan.key}
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a, button")) return;
                selectPlan(plan.key);
              }}
            >
              <AnimatePresence initial={false}>
                {isSelected && (
                  <motion.div
                    key="bar"
                    className="pt-bar"
                    role="group"
                    aria-label={c.planBarLabel(c.plans[i].name)}
                    initial={reduce ? false : { opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                  >
                    <button
                      type="button"
                      className={`pt-bar-link${isDetailsOpen ? " is-open" : ""}`}
                      aria-expanded={isDetailsOpen}
                      aria-controls={`pt-details-${plan.key}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setDetailsOpen((open) => !open);
                      }}
                    >
                      <span>{isDetailsOpen ? c.hideDetails : c.whatsIncluded}</span>
                      <span className="pt-bar-chev" aria-hidden>▾</span>
                    </button>
                    <Link
                      href={plan.demoHref}
                      className="pt-bar-link"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {c.seeDemos} →
                    </Link>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="pt-head">
                {featured && <span className="pt-flag">{c.recommended}</span>}
                <h3 className="pt-name">
                  <button
                    type="button"
                    className="pt-select-btn"
                    aria-pressed={isSelected}
                    onClick={(e) => {
                      e.stopPropagation();
                      selectPlan(plan.key);
                    }}
                  >
                    {c.plans[i].name}
                  </button>
                </h3>
                <p className="pt-sub">{c.plans[i].sub}</p>
              </div>

              <AnimatePresence initial={false}>
                {isDetailsOpen && (
                  <motion.div
                    key="details"
                    id={`pt-details-${plan.key}`}
                    className="pt-details"
                    initial={reduce ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reduce ? undefined : { opacity: 0, y: -4 }}
                    transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                  >
                    <ul className="pt-details-list">
                      {detailsFor(plan.key).map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>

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
              <Link href={plan.href} className={`btn w-full ${featured ? "btn-primary" : "btn-glass"}`}>{c.plans[i].cta}</Link>
            </article>
          );
        })}
      </div>

      <p className="pt-fine">
        {c.offerEnds(ends)} {c.yearTwo(RENEWAL.offPercent)}
      </p>

      <div className="pt-lock" role="note">
        <strong>{c.noLock}</strong>
        <span>{c.noLockBody(CANCEL.days)}</span>
      </div>

      <div className="pt-two">
        <div className="pane pt-box">
          <h3 className="pt-box-title">{c.packsTitle}</h3>
          <ul className="pt-list">
            <li>{c.packTexts(PACKS.texts.size, $(PACKS.texts.price))}</li>
            <li>{c.packMinutes(PACKS.minutes.size, $(PACKS.minutes.price))}</li>
          </ul>
          <p className="pt-fine">{c.packsNote}</p>
        </div>
        <div className="pane pt-box">
          <h3 className="pt-box-title">{c.customTitle}</h3>
          <p className="pt-val">{c.customBody}</p>
          <p className="pt-actions">
            <Link href="/about#contact" className="btn btn-glass">{c.contact}</Link>
            <a href={PRICING.contactPhoneHref} className="btn btn-glass">{c.callUs} {PRICING.contactPhoneDisplay}</a>
          </p>
        </div>
      </div>
    </section>
  );

  if (!withOrder) return table;

  return (
    <div className="pt-layout">
      {table}
      <aside className="pane pt-order" aria-label={c.orderTitle}>
        <div className="pt-order-copy">
          <h3 className="pt-box-title">{c.orderTitle}</h3>
          <p className="pt-val">{c.orderBody}</p>
          <p className="pt-fine">
            <Link href="/terms" className="underline">{c.terms}</Link> · <Link href="/refund" className="underline">{pagesCopy[lang].footer.refund}</Link>
          </p>
        </div>
        <div className="pt-order-actions">
          <Link href="/request" className="btn btn-primary w-full">{c.orderCta}</Link>
          <div className="pt-order-ai">
            <Link href="/request?plan=ai" className="btn btn-glass w-full">{c.orderCtaAi}</Link>
            <p className="pt-order-hint">{c.orderCtaAiHint}</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
