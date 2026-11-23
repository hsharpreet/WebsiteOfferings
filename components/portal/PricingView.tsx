"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { PlanPrices } from "@/components/portal/PlanPrices";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import {
  AI_BOOKING,
  AI_RECEPTIONIST as AI,
  BUNDLE_SETUP,
  CANCEL,
  CHRISTMAS_PREPAID_MONTHS,
  EXTRAS,
  FIRST_MONTH,
  PRICING,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
} from "@/lib/pricing";

interface ExtraRow {
  label: string;
  /** One plain sentence, for extras a non-technical reader would otherwise have to guess at. */
  sub?: string;
  value: string;
}

function ExtrasGroup({ title, rows }: { title: string; rows: ExtraRow[] }) {
  return (
    <>
      <h3 className="portal-extras-group">{title}</h3>
      <table className="portal-extras">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">
                {row.label}
                {row.sub && <span className="portal-extras-sub">{row.sub}</span>}
              </th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/**
 * The one place prices are listed. Every number comes from lib/pricing (the same constants
 * checkout charges from). CHRISTMAS is shown as what it is since ADR 0021: 60% off when the setup
 * and 12 months are paid up front, with the regular prices beside it and the end date in the
 * fine print (Competition Act — ADR 0012).
 */
export function PricingView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const r = p.pricing;
  const s = p.services;
  const $ = p.price;
  const mo = p.perMonth;
  const coded = (regular: number, launch: number, unit = "") => `${$(regular)}${unit} (${r.extras.withCode(`${$(launch)}${unit}`)})`;

  const aiExtras: ExtraRow[] = [
    { label: r.extras.overage, sub: r.extras.overageSub, value: r.extras.perMinute($(AI.overagePerMinute)) },
    { label: r.extras.minutes, sub: r.extras.minutesSub(AI.extraPackMinutes), value: $(AI.extraPackPrice) },
    { label: r.extras.premium, sub: r.extras.premiumSub, value: `+${$(AI.premiumMonthly)}${mo}` },
    { label: r.extras.aiBooking, sub: r.extras.aiBookingSub(AI_BOOKING.texts), value: r.extras.addOnValue($(AI_BOOKING.setupFee), $(AI_BOOKING.monthly)) },
  ];
  const siteExtras: ExtraRow[] = [
    { label: r.extras.team, sub: r.extras.teamSub(TEAM_MEMBERS.textsEach, TEAM_MEMBERS.maxExtra), value: r.extras.addOnValue($(TEAM_MEMBERS.setupFee), $(TEAM_MEMBERS.monthly)) },
    { label: r.extras.texts, sub: r.extras.textsSub(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember, SMS_ALLOWANCE.oneTextChars), value: r.extras.textsValue($(SMS_ALLOWANCE.blockPrice), SMS_ALLOWANCE.blockSize) },
    { label: r.extras.ownDomain, value: r.extras.free },
    { label: r.extras.domain, sub: r.extras.domainSub, value: coded(EXTRAS.managedDomainMonthly, EXTRAS.managedDomainLaunch, mo) },
    { label: r.extras.domainEmail, sub: r.extras.domainEmailSub, value: r.extras.free },
    { label: r.extras.mailbox, sub: r.extras.mailboxSub, value: r.extras.quoted },
    { label: r.extras.domainRelease, sub: r.extras.domainReleaseSub, value: $(EXTRAS.domainReleaseFee) },
    { label: r.extras.animated, sub: r.extras.animatedSub, value: `+${coded(EXTRAS.animatedMonthly, EXTRAS.animatedLaunch, mo)}` },
    { label: r.extras.priority, value: coded(PRICING.priorityFee, PRICING.priorityLaunch) },
    { label: r.extras.revision, value: $(EXTRAS.extraRevision) },
    { label: r.extras.reviews, value: coded(EXTRAS.liveReviewsRegular, EXTRAS.liveReviewsLaunch, mo) },
    { label: r.extras.languages, value: r.extras.quoted },
    { label: r.extras.logo, sub: r.extras.logoSub, value: $(EXTRAS.logoDesign) },
    { label: r.extras.ads, sub: r.extras.adsSub, value: r.extras.quoted },
  ];

  return (
    <PortalShell>
      <Flow>
      <FlowIntro title={r.title} lead={r.lead} />

      <FlowBlock>
        <div className="portal-two-up portal-three-up">
          <div className="pane portal-plan-card">
            <h2 className="portal-plan-title">{r.basicTitle}</h2>
            <p className="portal-plan-note">{r.basicNote}</p>
            <PlanPrices setup={PRICING.basicSetupRegular} monthly={PRICING.basicMonthlyRegular}
              setupLaunch={PRICING.basicSetupLaunch} monthlyLaunch={PRICING.basicMonthlyLaunch} noCodeToday={FIRST_MONTH.basic} />
            <ul className="portal-list portal-list-yes">
              <li>{r.deliveryWebsite(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
              {r.basicPoints($(EXTRAS.extraRevision)).map((point) => <li key={point}>{point}</li>)}
            </ul>
            <ul className="portal-list portal-list-no">
              <li>{r.basicNoBooking}</li>
            </ul>
            <Link href="/request?plan=basic" className="btn btn-glass w-full mt-4">{r.ctaWebsite}</Link>
          </div>

          <div className="pane portal-plan-card portal-plan-card-featured">
            <span className="portal-bonus">{r.bonus}</span>
            <h2 className="portal-plan-title">{r.websiteTitle}</h2>
            <p className="portal-plan-note">{r.websiteCustom}</p>
            <PlanPrices setup={PRICING.setupRegular} monthly={PRICING.monthlyRegular}
              setupLaunch={PRICING.setupLaunch} monthlyLaunch={PRICING.monthlyLaunch} noCodeToday={FIRST_MONTH.booking} />
            <ul className="portal-list portal-list-yes">
              <li>{r.deliveryWebsite(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
              {r.websitePoints.map((point) => <li key={point}>{point}</li>)}
              <li>{r.textsPoint(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember)}</li>
              <li>{r.carrierShort}</li>
              <li>{r.teamPoint($(TEAM_MEMBERS.setupFee), $(TEAM_MEMBERS.monthly), TEAM_MEMBERS.maxExtra)}</li>
            </ul>
            <Link href="/request?plan=booking" className="btn btn-primary w-full mt-4">{r.ctaWebsite}</Link>
          </div>

          <div className="pane portal-plan-card">
            <h2 className="portal-plan-title">{r.aiTitle}</h2>
            <p className="portal-plan-note">{r.aiNote}</p>
            <PlanPrices setup={AI.setupFee} monthly={AI.regularMonthly}
              setupLaunch={AI.setupLaunch} monthlyLaunch={AI.launchMonthly} noCodeToday={AI.firstMonth} />
            <ul className="portal-list portal-list-yes">
              <li>{r.aiNumber}</li>
              <li>{r.aiMinutes(AI.baseMinutes, AI.bonusMinutes)}</li>
              <li>{r.aiCalls(AI.simultaneousCalls)}</li>
              <li>{r.aiModel}</li>
              <li>{r.aiBundle(AI.bundleOffPercent, `${$(AI.bundleMonthly)}${mo}`)}</li>
              <li>{r.aiBundleSetup($(BUNDLE_SETUP.basicAi), $(BUNDLE_SETUP.bookingAi))}</li>
              <li>{r.deliveryAI(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
              <li>{r.carrierShort}</li>
            </ul>
            <Link href="/ai-receptionist" className="text-ice underline text-sm">{r.aiMore} →</Link>
            <Link href="/request?plan=ai" className="btn btn-glass w-full mt-4">{r.ctaAI}</Link>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div>
          <h2 className="portal-flow-title">{r.extrasTitle}</h2>
          <p className="portal-flow-lead">{r.extrasLead}</p>
          <ExtrasGroup title={r.extrasAiGroup} rows={aiExtras} />
          <ExtrasGroup title={r.extrasSiteGroup} rows={siteExtras} />
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="portal-two-up">
          <div>
            <h2 className="portal-flow-title">{r.includedTitle}</h2>
            {/* The full list lives on /services (WEB-033: one home per block). */}
            <Link href="/services" className="home-link">{r.seeAll} →</Link>
          </div>
          <div>
            <h2 className="portal-flow-title">{r.notIncludedTitle}</h2>
            <ul className="portal-list portal-list-no">
              {s.notIncluded.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="portal-two-up">
          <div className="pane portal-guarantee">
            <div className="portal-guarantee-badge"><AddonIcon kind="check" /></div>
            <h2 className="portal-flow-title">{r.guaranteeTitle}</h2>
            <p className="text-chrome">{r.guaranteeBody(CANCEL.days, CANCEL.freeMinutes, $(CANCEL.perMinute), CANCEL.freeTexts, $(CANCEL.perText))}</p>
            <Link href="/refund" className="text-ice underline text-sm">{p.footer.refund} →</Link>
          </div>
          <div className="pane portal-guarantee">
            <div className="portal-guarantee-badge"><AddonIcon kind="star" /></div>
            <h2 className="portal-flow-title">{r.yearsTitle}</h2>
            <p className="text-chrome">{r.yearsBody}</p>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="text-center">
          <div className="portal-hero-actions">
            <Link href="/request" className="btn btn-primary">{r.ctaWebsite}</Link>
            <Link href="/request?plan=ai" className="btn btn-glass">{r.ctaAI}</Link>
          </div>
          <p className="portal-fineprint">{r.carrierNote}</p>
          <p className="portal-fineprint">
            {r.offerSmall($(PRICING.basicSetupRegular), $(PRICING.basicMonthlyRegular), $(PRICING.setupRegular), $(PRICING.monthlyRegular), CHRISTMAS_PREPAID_MONTHS, EXTRAS.promoEnds)}
          </p>
          <p className="portal-fineprint">
            {r.smallPrint} <Link href="/terms" className="underline">{t.terms}</Link> · <Link href="/offer" className="underline">{t.offerTerms}</Link>
          </p>
        </div>
      </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
