"use client";

import Link from "next/link";
import { HeroDog } from "@/components/after-hours/HeroDog";
import { HeroSign } from "@/components/after-hours/HeroSign";
import { Lamp } from "@/components/after-hours/Lamp";
import { Peeker } from "@/components/after-hours/Peeker";
import { TextsReplay } from "@/components/after-hours/TextsReplay";
import type { HomeTextsLayout } from "@/lib/site/home-layout";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { PortalShell } from "@/components/portal/PortalShell";
import { useOfferNow } from "@/components/portal/use-offer-now";
import { useLocale, usePagesCopy } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST,
  AI_TILE,
  CHRISTMAS_ENDS_MS,
  christmasPromoVisible,
  longDate,
  PRICING,
  PROMO_CODES,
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
  const fromPrepaid = p.price(PRICING.basicMonthlyLaunch);
  const regular = p.price(PRICING.basicMonthlyRegular);
  const from = promoOn ? fromMonthly : regular;
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[locale]);

  const plans = [
    {
      key: "basic",
      name: p.pricing.basicTitle,
      monthly: PRICING.basicMonthlyRegular,
      setup: PRICING.basicSetupRegular,
      marked: false,
      items: a.basicItems,
      choose: a.chooseBasic,
    },
    {
      key: "booking",
      name: p.pricing.websiteTitle,
      monthly: PRICING.monthlyBundled,
      setup: PRICING.setupBundled,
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
          <Link href="/request" className="ah-btn ah-btn-amber" data-magnetic>
            {a.heroCta}
          </Link>
          <p className="ah-soft ah-small">{h.trust(PRICING.standardDaysMin, PRICING.standardDaysMax)}</p>
        </div>
        <figure className="ah-hero-show">
          <HeroSign closed={a.sign} open={a.signOpen} />
          <div className="ah-window ah-switch-on" data-lean="hero">
            <Link className="ah-glass" href="/s/paws-pantry" aria-label={a.demoCaption("Paws & Pantry")}>
              <span className="ah-shot" aria-hidden="true" style={{ backgroundImage: "url(/portal/paws-pantry.svg)" }} />
              <HeroDog />
            </Link>
          </div>
          <div className="ah-sill" />
          <div className="ah-spill" />
          <figcaption className="ah-soft ah-small">{a.demoCaption("Paws & Pantry")}</figcaption>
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
                <p className="ah-bigprice">
                  <b>
                    {p.price(plan.monthly)}
                    {p.perMonth}
                  </b>
                  <span className="ah-soft">{a.setupOnce(p.price(plan.setup))}</span>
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
          </div>

          <div className="ah-ai-band" data-reveal>
            <div className="ah-slip">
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
            <p className="ah-lead ah-ai-lead">
              {a.aiLead(AI_RECEPTIONIST.simultaneousCalls, p.price(AI_TILE.setup), p.price(AI_TILE.monthly))}
            </p>
            <Link href="/ai-receptionist" className="ah-btn ah-btn-line">
              {a.meetIt}
            </Link>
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
          <p className="ah-offer-teaser">{h.offer.teaser(from)}</p>
          {promoOn && (
            <div className="ah-offer-grid">
              <div className="ah-offer-card">
                <div className="ah-offer-card-head">
                  <strong className="ah-offer-code">{PROMO_CODES.monthly}</strong>
                  <span className="ah-offer-badge">{h.offer.monthlyBadge(PRICING.monthlyOffPercent)}</span>
                </div>
                <p className="ah-offer-card-body">{h.offer.monthlyBody(fromMonthly, regular)}</p>
              </div>
              <div className="ah-offer-card">
                <div className="ah-offer-card-head">
                  <strong className="ah-offer-code">{PROMO_CODES.prepaid}</strong>
                  <span className="ah-offer-badge">{h.offer.prepaidBadge(PRICING.prepaidOffPercent)}</span>
                </div>
                <p className="ah-offer-card-body">{h.offer.prepaidBody(fromPrepaid, regular)}</p>
              </div>
            </div>
          )}
          <p className="ah-offer-note">{promoOn ? h.offer.teaserNote(regular, ends) : h.offer.teaserNoteRegular(regular)}</p>
          <ul className="ah-offer-chips">
            {h.offer.perks.map((b) => (
              <li key={b.title} className="ah-offer-chip">
                <AddonIcon kind={b.kind} /> {b.title}
              </li>
            ))}
          </ul>
          <Link href="/pricing" className="ah-link">
            {h.offer.cta} →
          </Link>
        </div>
      </section>

      {/* 4. Showcase: the booking page that stays open after hours */}
      <section className="ah-band ah-day ah-lean-room" aria-labelledby="ah-showcase-title" data-lamp>
        <Lamp />
        <div className="ah-wrap">
          <div className="ah-grid12 ah-showcase-head" data-reveal>
            <h2 id="ah-showcase-title" className="ah-showcase-title">
              {a.showcaseTitle}
            </h2>
            <p className="ah-lead ah-showcase-lead">{a.showcaseLead}</p>
          </div>
          <div className="ah-peek-row">
            <Peeker slot="showcase" />
          </div>
          <div className="ah-showcase-window" data-reveal>
            <div className="ah-window" data-lean="mid">
              <Link className="ah-glass" href="/s/stillwater" aria-label={a.demoCaption("Stillwater Massage Studio")}>
                <span className="ah-shot" aria-hidden="true" style={{ backgroundImage: "url(/portal/stillwater.svg)" }} />
              </Link>
            </div>
            <div className="ah-sill" />
            <div className="ah-spill" />
          </div>
          <div className="ah-showcase-actions">
            <Link href="/s/stillwater" className="ah-btn ah-btn-night">
              {a.tryDemo}
            </Link>
            <Link href="/demos" className="ah-link">
              {a.seeDemos}
            </Link>
          </div>
          <p className="ah-soft ah-small ah-showcase-note">{a.sampleNote}</p>
        </div>
      </section>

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
