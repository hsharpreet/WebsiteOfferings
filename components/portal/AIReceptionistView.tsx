"use client";

import Link from "next/link";
import { CompareTable } from "@/components/portal/CompareTable";
import { PlanPrices } from "@/components/portal/PlanPrices";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";
import { AI_BOOKING, AI_RECEPTIONIST as AI, BUNDLE_SETUP, CANCEL, PRICING } from "@/lib/pricing";

/**
 * The AI receptionist, for a reader who isn't technical. The price is near the top: comparison
 * (cost first), then price beside what's included, then which AI answers. One continuous panel.
 */
export function AIReceptionistView() {
  const p = usePagesCopy();
  const a = p.ai;
  const $ = p.price;
  const r = p.pricing;
  const mo = p.perMonth;
  const faq = [a.faqOver($(AI.overagePerMinute), $(AI.extraPackPrice), AI.extraPackMinutes), ...a.faq(CANCEL.days, CANCEL.freeMinutes, CANCEL.freeTexts)];

  return (
    <PortalShell>
      <Flow>
        <FlowIntro title={a.name} lead={`${a.title}. ${a.lead}`}>
          <p className="portal-flow-price">
            {a.fromPrice(`${$(AI.launchMonthly)}${mo}`)}
          </p>
          <p className="portal-flow-price-note">{a.fromNote(`${$(AI.regularMonthly)}${mo}`)}</p>
          <div className="portal-hero-actions">
            <Link href="/request?plan=ai" className="btn btn-primary">{a.ctaAlone}</Link>
            <Link href="/request" className="btn btn-glass">{a.ctaWithSite}</Link>
          </div>
          {PRICING.aiLineLive && (
            <p className="text-chrome text-sm mt-4">
              {a.tryIt} <a href={PRICING.phoneHref} className="text-ice underline"><span className="nowrap">{PRICING.phoneDisplay}</span></a>
            </p>
          )}
        </FlowIntro>

        <FlowBlock title={a.compareTitle} lead={a.compareLead}>
          <CompareTable
            themTitle={a.compareThem}
            usTitle={a.compareUs}
            rows={[
              {
                label: a.compareCostLabel,
                them: a.compareCostThem($(AI.typicalWageMonthly)),
                us: a.compareCostUs(`${$(AI.launchMonthly)}${mo}`),
              },
              ...a.compare,
            ]}
          />
          <p className="portal-compare-note">{a.compareNote}</p>
        </FlowBlock>

        <FlowBlock>
          <div className="portal-two-up">
            <div>
              <h2 className="portal-flow-title">{a.costTitle}</h2>
              <div className="pane portal-plan-card mt-4">
                <PlanPrices setup={AI.setupFee} monthly={AI.regularMonthly}
                  setupLaunch={AI.setupLaunch} monthlyLaunch={AI.launchMonthly} noCodeToday={AI.firstMonth} />
                <ul className="portal-list portal-list-yes">
                  <li>{r.aiBundle(AI.bundleOffPercent, `${$(AI.bundleMonthly)}${mo}`)}</li>
                  <li>{r.aiBundleSetup($(BUNDLE_SETUP.basicAi), $(BUNDLE_SETUP.bookingAi))}</li>
                  <li>{r.deliveryAI(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
                  <li>{a.bookingAddon(r.extras.aiBooking, $(AI_BOOKING.setupFee), $(AI_BOOKING.monthly), AI_BOOKING.texts)}</li>
                </ul>
              </div>
            </div>
            <div>
              <h2 className="portal-flow-title">{a.includedTitle}</h2>
              <p className="text-chrome mt-3">{a.includedLead(AI.baseMinutes, AI.bonusMinutes, AI.simultaneousCalls)}</p>
              <ul className="portal-list portal-list-yes mt-4">
                {a.included(AI.baseMinutes, AI.bonusMinutes, AI.simultaneousCalls).map((item) => <li key={item}>{item}</li>)}
              </ul>
              <p className="text-chrome text-sm mt-4">{r.carrierNote}</p>
              <p className="text-chrome text-sm mt-4">{a.overNote($(AI.overagePerMinute), $(AI.extraPackPrice), AI.extraPackMinutes)}</p>
            </div>
          </div>
        </FlowBlock>

        <FlowBlock title={a.tiersTitle} lead={a.tiersLead}>
          <div className="portal-tiers">
            <div className="pane portal-tier portal-tier-featured">
              <p className="portal-tier-tag">{a.standardTag}</p>
              <h3 className="portal-tier-name">{a.standardName}</h3>
              <p className="portal-tier-model">{a.standardModel}</p>
              <p className="portal-tier-body">{a.standardBody}</p>
              <p className="portal-tier-meta">{a.tierExtra($(AI.overagePerMinute), $(AI.extraPackPrice), AI.extraPackMinutes)}</p>
            </div>
            <div className="pane portal-tier">
              <p className="portal-tier-tag">+{$(AI.premiumMonthly)}{p.perMonth}</p>
              <h3 className="portal-tier-name">{a.premiumName}</h3>
              <p className="portal-tier-model">{a.premiumModel}</p>
              <p className="portal-tier-body">{a.premiumBody}</p>
              <p className="portal-tier-meta">{a.tierPremiumExtra}</p>
            </div>
            <div className="pane portal-tier">
              <p className="portal-tier-tag">{a.customTag}</p>
              <h3 className="portal-tier-name">{a.customName}</h3>
              <p className="portal-tier-body">{a.customBody}</p>
              <p className="portal-tier-meta">
                <Link href="/about#contact" className="text-ice underline">{p.footer.contact} →</Link>
              </p>
            </div>
          </div>
        </FlowBlock>

        <FlowBlock>
          <div className="portal-two-up">
            <div>
              <h2 className="portal-flow-title">{a.faqTitle}</h2>
              <div className="portal-faq mt-4">
                {faq.map((item) => (
                  <details key={item.q} className="portal-faq-item">
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
            <div>
              <h2 className="portal-flow-title">{a.needsTitle}</h2>
              <ul className="portal-list portal-list-dot mt-4">
                {a.needs.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </FlowBlock>

        <FlowBlock>
          <div className="portal-hero-actions justify-center">
            <Link href="/request?plan=ai" className="btn btn-primary">{a.ctaAlone}</Link>
            <Link href="/pricing" className="btn btn-glass">{p.nav.pricing}</Link>
          </div>
        </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
