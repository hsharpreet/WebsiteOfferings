"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CHRISTMAS_ENDS_MS,
  CHRISTMAS_PREPAID_MONTHS,
  launchPrice,
  longDate,
  PACKS,
  PRICING,
  RENEWAL,
  SMS_ALLOWANCE,
} from "@/lib/pricing";

const DATE_LOCALE: Record<Locale, string> = { en: "en-CA", fr: "fr-CA", es: "es-CA" };

/**
 * The one price table (WEB-049): three plan columns, one highlighted, with the regular price
 * struck through beside the CHRISTMAS price. Used on /pricing and on the "Pricing table" tab of
 * /leads. Every number comes from lib/pricing. The simultaneous-calls claim is written here and nowhere else.
 * At 380 px the plans stack as full-width cards; from 900 px they sit side by side with a gap.
 */
export function PricingTable({ locale, withOrder = false }: { locale?: Locale; withOrder?: boolean }) {
  const ctx = useLocale().locale;
  const lang = locale ?? ctx;
  const c = pricingTableCopy[lang];
  const $ = pagesCopy[lang].price;
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[lang]);

  const plans = [
    { key: "basic", setup: PRICING.basicSetupRegular, monthly: PRICING.basicMonthlyRegular, href: "/request?plan=basic" },
    { key: "booking", setup: PRICING.setupRegular, monthly: PRICING.monthlyRegular, href: "/request?plan=booking", featured: true },
    { key: "ai", setup: AI_TILE.setup, monthly: AI_TILE.monthly, href: "/request?plan=ai" },
  ] as const;

  const values = (key: (typeof plans)[number]["key"]): { texts: string | null; minutes: string | null; calls: string | null } =>
    key === "basic"
      ? { texts: null, minutes: null, calls: null }
      : key === "booking"
        ? { texts: c.texts.booking(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember), minutes: null, calls: null }
        : { texts: c.texts.ai(AI_TILE.texts), minutes: c.minutes(AI.baseMinutes, AI.bonusMinutes), calls: c.calls(AI.simultaneousCalls) };

  const price = (regular: number, unit: string) => (
    <p className="pt-price">
      <s className="pt-was"><span className="sr-only">{c.regularSr} </span>{$(regular)}{unit}</s>
      <span className="pt-now">{$(launchPrice(regular))}{unit}</span>
      <span className="pt-code">{c.withChristmas}</span>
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

      <div className="pt-grid">
        {plans.map((plan, i) => {
          const v = values(plan.key);
          const featured = "featured" in plan && plan.featured;
          const rows: [string, string | null][] = [
            [c.rows.texts, v.texts],
            [c.rows.minutes, v.minutes],
            [c.rows.calls, v.calls],
          ];
          return (
            <article key={plan.key} className={`pane pt-col${featured ? " is-featured" : ""}`}>
              {featured && <span className="pt-flag">{c.recommended}</span>}
              <h3 className="pt-name">{c.plans[i].name}</h3>
              <p className="pt-sub">{c.plans[i].sub}</p>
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
        {c.codeNote(CHRISTMAS_PREPAID_MONTHS, ends)} {c.yearTwo(RENEWAL.offPercent)}
      </p>

      <div className="pt-lock" role="note">
        <strong>{c.noLock}</strong>
        <span>{c.noLockBody(7)}</span>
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
        <h3 className="pt-box-title">{c.orderTitle}</h3>
        <p className="pt-val">{c.orderBody}</p>
        <Link href="/request" className="btn btn-primary w-full">{c.orderCta}</Link>
        <Link href="/request?plan=ai" className="btn btn-glass w-full">{c.orderCtaAi}</Link>
        <p className="pt-fine">
          <Link href="/terms" className="underline">{c.terms}</Link> · <Link href="/refund" className="underline">{pagesCopy[lang].footer.refund}</Link>
        </p>
      </aside>
    </div>
  );
}
