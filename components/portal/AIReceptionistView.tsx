"use client";

import Link from "next/link";
import { Fold } from "@/components/after-hours/Fold";
import { Lamp } from "@/components/after-hours/Lamp";
import { SampleCall } from "@/components/after-hours/SampleCall";
import { PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";
import {
  AI_RECEPTIONIST as AI,
  AI_TILE,
  quoteProducts,
  AI_COMBO,
  CANCEL,
  PACKS,
  PRICING,
} from "@/lib/pricing";

/**
 * The Custom AI Receptionist, rebuilt in demo 3's "After hours" layout (WEB-134): the hero with
 * the sample call, "When it helps" + "Three steps" on night, "What it does" on paper, then "Add it
 * to a website" beside the folds. Every number comes from lib/pricing; the true-AI wording
 * (hours you choose, calls at once) is kept.
 */
export function AIReceptionistView() {
  const p = usePagesCopy();
  const a = p.ai;
  const r = p.pricing;

  // P5: with a website or booking the AI part is $1,300 + $360/mo, no bundle discount; totals come from lib/pricing.
  const bookingAi = quoteProducts(["booking", "ai"]);
  const basicAi = quoteProducts(["website", "ai"]);

  const faq = [a.faqOver(AI.extraPackMinutes), ...a.faq(CANCEL.days, CANCEL.freeMinutes, CANCEL.freeTexts)];

  return (
    <PortalShell>
      {/* 1. Hero: the written sample call */}
      <section className="ah-band-tight ah-night" aria-labelledby="ah-ai-title">
        <div className="ah-wrap ah-ai-hero">
          <div className="ah-ai-hero-words">
            <h1 id="ah-ai-title" className="portal-page-title">{a.heroTitle}</h1>
            <p className="ah-lead">{a.heroLead(AI.simultaneousCalls)}</p>
            <p className="ah-pricetag">
              <strong>{a.setupThen(p.price(AI_TILE.setup), p.price(AI_TILE.monthly))}</strong>
              <span className="ah-soft ah-small">{a.cadNote}</span>
            </p>
            <p className="ah-soft ah-small">{a.notIncluded(AI.baseMinutes)}</p>
            {PRICING.aiLineLive && (
              <a href={PRICING.phoneHref} className="ah-btn ah-btn-amber">
                {a.callItNow} {PRICING.phoneDisplay}
              </a>
            )}
            <p className="ah-soft ah-small">{a.callNote}</p>
          </div>
          <div className="ah-ai-hero-show">
            <SampleCall />
          </div>
        </div>
      </section>

      {/* 2. When it helps + three steps */}
      <section className="ah-band ah-night" aria-label={`${a.whenItHelpsTitle}, ${a.threeStepsTitle}`}>
        <div className="ah-wrap">
          <h2 data-reveal>{a.whenItHelpsTitle}</h2>
          <ul className="ah-list ah-lead ah-when-list" data-reveal>
            {a.whenItHelps.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2 className="ah-three-title" data-reveal>{a.threeStepsTitle}</h2>
          <ol className="ah-ai-steps">
            {a.threeSteps(PRICING.standardDaysMin, PRICING.standardDaysMax).map((step) => (
              <li key={step.title} data-reveal>
                <h3>{step.title}</h3>
                <p className="ah-soft">{step.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. What it does (paper) */}
      <section className="ah-band ah-day" aria-labelledby="ah-does-title" data-lamp>
        <Lamp />
        <div className="ah-wrap ah-grid12">
          <div className="ah-ai-does-left" data-reveal>
            <h2 id="ah-does-title">{a.doesTitle}</h2>
            <ul className="ah-list ah-lead ah-when-list">
              {a.doesShort.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="ah-ai-does-right" data-reveal>
            <p className="ah-ai-does-stat">
              <span className="ah-ai-does-num">{AI.simultaneousCalls}</span>
              <span className="ah-ai-does-label">{a.callsAtOnce}</span>
            </p>
            <ul className="ah-list ah-when-list">
              <li>{a.doesMinutes(AI.baseMinutes, AI.includedCalls, AI.christmasMinutes)}</li>
              <li>{a.doesTexts(AI_TILE.texts)}</li>
              <li>{a.doesNumber}</li>
              <li>{a.doesLanguages}</li>
              <li>{a.doesTrained}</li>
              <li>{a.doesDisclosure}</li>
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Add it to a website + the folds */}
      <section className="ah-band ah-night" aria-labelledby="ah-add-title">
        <div className="ah-wrap ah-grid12 ah-ai-split">
          <div className="ah-ai-split-left" data-reveal>
            <h2 id="ah-add-title">{a.addToSiteTitle}</h2>
            <p className="ah-lead">{a.addToSiteLead(p.price(AI_COMBO.setup), p.price(AI_COMBO.monthly))}</p>
            <ul className="ah-list ah-when-list">
              <li>{a.addToSiteBooking(p.price(bookingAi.setupPayable), p.price(bookingAi.monthlyPayable))}</li>
              <li>{a.addToSiteBasic(p.price(basicAi.setupPayable), p.price(basicAi.monthlyPayable))}</li>
            </ul>
            <div className="ah-ai-actions">
              <Link href="/request?plan=ai" className="ah-btn ah-btn-amber">
                {a.orderAi}
              </Link>
              <Link href="/request" className="ah-btn ah-btn-line">
                {a.buildWebsite}
              </Link>
            </div>
          </div>
          <div className="ah-ai-split-right" data-reveal>
            <Fold title={a.faqTitle}>
              <dl className="ah-fold-dl">
                {faq.map((item) => (
                  <div key={item.q}>
                    <dt>{item.q}</dt>
                    <dd>{item.a}</dd>
                  </div>
                ))}
              </dl>
            </Fold>
            <Fold title={a.needsTitle}>
              <ul>
                {a.needs.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </Fold>
            <Fold title={a.foldTiers}>
              <dl className="ah-fold-dl">
                <div>
                  <dt>
                    {a.standardName} <span className="ah-soft">({a.standardTag})</span>
                  </dt>
                  <dd>{a.standardBody}</dd>
                </div>
                <div>
                  <dt>{a.premiumName}</dt>
                  <dd>
                    {a.premiumBody} {a.tierPremiumExtra}
                  </dd>
                </div>
                <div>
                  <dt>{a.customName}</dt>
                  <dd>{a.customBody}</dd>
                </div>
              </dl>
            </Fold>
            <Fold title={a.foldWage}>
              <p>{a.foldWageBody(p.price(AI.typicalWageMonthly))}</p>
              <p>{a.foldWageBody2(p.price(AI_TILE.monthly))}</p>
            </Fold>
            <Fold title={a.foldPacks}>
              <p>{a.foldPacksBody(80, PACKS.minutes.size, p.price(PACKS.minutes.price))}</p>
              <p>{a.foldPacksTexts(p.price(PACKS.texts.price), PACKS.texts.size)}</p>
            </Fold>
            <Fold title={a.foldReady}>
              <p>{r.deliveryAI(PRICING.standardDaysMin, PRICING.standardDaysMax)}</p>
              <p>{r.carrierNote}</p>
            </Fold>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
