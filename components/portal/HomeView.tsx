"use client";

import Link from "next/link";
import { HeroDog } from "@/components/after-hours/HeroDog";
import { HeroSeason } from "@/components/after-hours/HeroSeason";
import { HeroSign } from "@/components/after-hours/HeroSign";
import { Lamp } from "@/components/after-hours/Lamp";
import { Peeker } from "@/components/after-hours/Peeker";
import { TextsReplay } from "@/components/after-hours/TextsReplay";
import type { HomeTextsLayout } from "@/lib/site/home-layout";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { PhoneBookingDemo } from "@/components/portal/PhoneBookingDemo";
import { PortalShell } from "@/components/portal/PortalShell";
import { useOfferNow } from "@/components/portal/use-offer-now";
import { useLocale, usePagesCopy } from "@/lib/i18n/context";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST,
  CHRISTMAS_ENDS_MS,
  christmasPromoVisible,
  launchPrice,
  longDate,
  PRICING,
  PROMO_CODES,
  quoteProducts,
} from "@/lib/pricing";

const DATE_LOCALE: Record<Locale, string> = { en: "en-CA", fr: "fr-CA", es: "es-CA" };

/**
 * Home, re-skinned to demo 3's "After hours" look (WEB-134): the hero window, "Pick your
 * window" plans with the AI sample call, the two-code Christmas offer, the day-lit showcase,
 * three steps and the amber close. Every number comes from lib/pricing; the full prices and
 * fine print stay on /pricing. The main button still goes to /request.
 */
export function HomeView({ now, textsLayout = "off" }: { now?: number; textsLayout?: HomeTextsLayout }) {
  const { locale } = useLocale();
  const p = usePagesCopy();
  const h = p.home;
  const a = h.after;
  const at = useOfferNow(now);
  const promoOn = christmasPromoVisible(at);

  const fromMonthly = p.price(PRICING.basicMonthlyMonthlyPromo);
  const regular = p.price(PRICING.basicMonthlyRegular);
  const from = promoOn ? fromMonthly : regular;
  // CHRISTMAS60 on the Website plan: 60% off setup plus 12 months paid up front.
  const prepaidToday =
    launchPrice(PRICING.basicSetupRegular, 60) + PRICING.promoMonths * launchPrice(PRICING.basicMonthlyRegular, 60);
  const withCode = pricingTableCopy[locale].withCode;
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[locale]);

  const ai = quoteProducts(["ai"], promoOn ? PRICING.monthlyOffPercent : 0).lines[0];

  const plans = [
    {
      key: "basic",
      name: p.pricing.basicTitle,
      regularMonthly: PRICING.basicMonthlyRegular,
      regularSetup: PRICING.basicSetupRegular,
      promoMonthly: PRICING.basicMonthlyMonthlyPromo,
      promoSetup: PRICING.basicSetupMonthlyPromo,
      marked: false,
      items: a.basicItems,
      choose: a.chooseBasic,
    },
    {
      key: "booking",
      name: p.pricing.websiteTitle,
      regularMonthly: PRICING.monthlyRegular,
      regularSetup: PRICING.setupRegular,
      promoMonthly: PRICING.monthlyMonthlyPromo,
      promoSetup: PRICING.setupMonthlyPromo,
      marked: true,
      items: a.bookingItems,
      choose: a.chooseBooking,
    },
  ];

  const texts =
    textsLayout === "off" ? null : <TextsReplay id="home-texts" title={h.texts.title} lead={h.texts.lead} />;

  return (
    <PortalShell>
      {/* 1. Hero: the lit window */}
      <section
        className={`ah-hero ah-night${textsLayout === "side" ? " ah-hero-side" : ""}`}
        aria-labelledby="ah-hero-title"
        data-lamp
      >
        <Lamp />
        <div className="ah-hero-words">
          <h1 id="ah-hero-title">
            <span>{a.heroTitleA}</span> <span>{a.heroTitleB}</span>
          </h1>
          <p className="ah-lead">{a.heroLead}</p>
          <p className="ah-from ah-from-pill" data-home-from>{h.offer.teaser(from)}</p>
          <div className="ah-hero-ctas">
            <Link href="/request" className="ah-btn ah-btn-amber" data-magnetic>
              {a.heroCta}
            </Link>
            <Link href="/ai-receptionist" className="ah-btn ah-btn-line">
              {a.heroCtaAi}
            </Link>
          </div>
          <p className="ah-soft ah-small">{h.trust(PRICING.standardDaysMin, PRICING.standardDaysMax)}</p>
        </div>
        <figure className="ah-hero-show">
          <HeroSign closed={a.sign} open={a.signOpen} />
          <div className="ah-window ah-switch-on" data-lean="hero">
            <Link className="ah-glass" href="/s/paws-pantry" aria-label={a.demoCaption("Paws & Pantry")}>
              <span className="ah-shot" aria-hidden="true" style={{ backgroundImage: "url(/portal/paws-pantry.svg)" }} />
              <HeroSeason />
              <HeroDog />
            </Link>
          </div>
          <PhoneBookingDemo />
          <div className="ah-sill" />
          <div className="ah-spill" />
          <figcaption className="ah-soft ah-small">{a.demoCaptionBoth("Paws & Pantry", "Royal Fades")}</figcaption>
        </figure>
        {textsLayout === "side" && <div className="ah-hero-texts">{texts}</div>}
      </section>

      {textsLayout === "below" && texts}

      {/* 2. Plans: pick your window, with the AI receptionist sample call */}
      <section className="ah-band ah-night" aria-labelledby="ah-plans-title" data-lamp>
        <Lamp />
        <div className="ah-wrap">
          <div className="ah-peek-head">
            <h2 id="ah-plans-title">{a.plansTitle}</h2>
            <Peeker slot="plans" />
          </div>

          <div className="ah-plans ah-plans-2">
            {plans.map((plan) => (
              <article
                key={plan.key}
                className={`ah-plan${plan.marked ? " lit" : ""}`}
                data-tilt="3.5"
                data-reveal
                data-lamp={plan.marked ? undefined : true}
              >
                {!plan.marked && <Lamp />}
                {plan.marked && <p className="ah-mark">{a.ourPick}</p>}
                <h3>{plan.name}</h3>
                <p className="ah-bigprice" data-promo-code={promoOn ? PROMO_CODES.monthly : undefined}>
                  <b>
                    {promoOn && (
                      <s className="ah-was">
                        {p.price(plan.regularMonthly)}
                        {p.perMonth}
                      </s>
                    )}
                    {p.price(promoOn ? plan.promoMonthly : plan.regularMonthly)}
                    {p.perMonth}
                  </b>
                  <span className="ah-soft">
                    {promoOn && <s>{p.price(plan.regularSetup)}</s>}{" "}
                    {a.setupOnce(p.price(promoOn ? plan.promoSetup : plan.regularSetup))}
                  </span>
                  {promoOn && <span className="ah-code-tag">{withCode(PROMO_CODES.monthly)}</span>}
                </p>
                <ul className="ah-list">
                  {plan.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link href="/request" className={`ah-btn ${plan.marked ? "ah-btn-night" : "ah-btn-line"}`}>
                  {plan.choose}
                </Link>
              </article>
            ))}

            {/* P17: the AI Receptionist is a product tile like the two above, full width; the sample call is inside it. */}
            <article className="ah-plan ah-plan-wide" data-reveal data-testid="home-ai-tile">
              <div className="ah-plan-col">
                <h3>{a.aiName}</h3>
                <p className="ah-bigprice" data-promo-code={promoOn ? PROMO_CODES.monthly : undefined}>
                  <b>
                    {promoOn && (
                      <s className="ah-was">
                        {p.price(ai.monthlyRegular)}
                        {p.perMonth}
                      </s>
                    )}
                    {p.price(ai.monthlyPayable)}
                    {p.perMonth}
                  </b>
                  <span className="ah-soft">
                    {promoOn && <s>{p.price(ai.setupRegular)}</s>}{" "}
                    {a.setupOnce(p.price(ai.setupPayable))}
                  </span>
                  {promoOn && <span className="ah-code-tag">{withCode(PROMO_CODES.monthly)}</span>}
                </p>
              </div>
              <div className="ah-plan-col">
                <ul className="ah-list">
                  {a.aiItems(AI_RECEPTIONIST.simultaneousCalls).map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
                <Link href="/ai-receptionist" className="ah-btn ah-btn-line">
                  {a.aiChoose}
                </Link>
              </div>
              <div className="ah-slip ah-plan-col">
                <p className="ah-soft ah-small">{a.sampleCall}</p>
                <ol>
                  <li className="ah-turn ah-turn-ai">
                    <b>AI</b>
                    <span>{a.sampleAi}</span>
                  </li>
                  <li className="ah-turn ah-turn-caller">
                    <b>Caller</b>
                    <span>{a.sampleCaller}</span>
                  </li>
                </ol>
              </div>
            </article>
          </div>

          <div className="ah-plans-foot">
            <Link href="/pricing" className="ah-link">
              {a.notIncluded}
            </Link>
          </div>
        </div>
      </section>

      {/* 3. The two-code Christmas offer (kept from the real home) */}
      <section className="ah-band ah-offer-band" aria-label={h.offer.sectionLabel}>
        <div className="ah-wrap">
          {promoOn && (
            <div className="ah-offer-grid">
              <div className="ah-offer-card">
                <div className="ah-offer-card-head">
                  <strong className="ah-offer-code">{PROMO_CODES.monthly}</strong>
                  <span className="ah-offer-badge">{h.offer.monthlyBadge(PRICING.monthlyOffPercent)}</span>
                </div>
                <p className="ah-offer-card-body">{h.offer.monthlyBody(fromMonthly, regular)}</p>
              </div>
              {/* P12: the CHRISTMAS60 tile is back beside CHRISTMAS50 (owner, 14 Dec); it says "prepay the year". */}
              <div className="ah-offer-card" data-promo-tile={PROMO_CODES.prepaid}>
                <div className="ah-offer-card-head">
                  <strong className="ah-offer-code">{PROMO_CODES.prepaid}</strong>
                  <span className="ah-offer-badge">{h.offer.prepaidBadge(PRICING.prepaidOffPercent)}</span>
                </div>
                <p className="ah-offer-card-body">{h.offer.prepaidBody(fromMonthly, regular)}</p>
                <p className="ah-offer-card-body">{h.offer.prepaidToday(p.price(prepaidToday), regular)}</p>
              </div>
            </div>
          )}
          <p className="ah-offer-note">{promoOn ? h.offer.teaserNote(regular, ends) : h.offer.teaserNoteRegular(regular)}</p>
          <ul className="ah-offer-chips">
            {h.offer.perks.map((b) => (
              <li key={b.title} className="ah-offer-chip ah-guarantee-box">
                <AddonIcon kind={b.kind} /> {b.title}
              </li>
            ))}
          </ul>
          <Link href="/pricing" className="ah-link">
            {h.offer.cta} →
          </Link>
        </div>
      </section>

      {/* (The massage-studio demo showcase was removed from Home on 2026-12-13, P9; its route and files stay.) */}

      {/* 5. Three steps */}
      <section className="ah-band ah-night" aria-labelledby="ah-steps-title">
        <div className="ah-wrap">
          <h2 id="ah-steps-title" data-reveal>{a.stepsTitle}</h2>
          <ol className="ah-steps">
            <li data-reveal>
              <h3>{a.stepPick}</h3>
            </li>
            <li data-reveal>
              <h3>{a.stepTell}</h3>
            </li>
            <li data-reveal>
              <h3>{a.stepPay}</h3>
            </li>
          </ol>
          <div className="ah-steps-foot">
            <Link href="/what-you-get" className="ah-link">
              {a.howItWorks}
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Close: the amber band */}
      <section className="ah-band ah-amberband" aria-labelledby="ah-close-title">
        <div className="ah-wrap ah-grid12 ah-close-grid">
          <h2 id="ah-close-title" className="ah-close-title" data-reveal>
            {a.closeTitle}
          </h2>
          <div className="ah-close-actions" data-reveal>
            <Link href="/request" className="ah-btn ah-btn-night" data-magnetic>
              {a.heroCta}
            </Link>
            <p className="ah-close-refund">{a.closeRefund}</p>
            <p>
              {a.talkToPerson("")}
              <a href={PRICING.contactPhoneHref}>{PRICING.contactPhoneDisplay}</a>
            </p>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
