"use client";

import Link from "next/link";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { AI_RECEPTIONIST as AI, EXTRAS, FIRST_MONTH, PRICING } from "@/lib/pricing";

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
 * checkout charges from). The crossed-out regular price is the price new customers pay after
 * CHRISTMAS ends (Competition Act — ADR 0012); the end date is stated beside it.
 */
export function PricingView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const r = p.pricing;
  const s = p.services;
  const $ = p.price;
  const mo = p.perMonth;

  const aiExtras: ExtraRow[] = [
    { label: r.extras.premium, sub: r.extras.premiumSub, value: `+${$(AI.premiumMonthly)}${mo}` },
    { label: r.extras.minutes, sub: r.extras.minutesSub(AI.extraPackMinutes), value: $(AI.extraPackPrice) },
  ];
  const siteExtras: ExtraRow[] = [
    { label: r.extras.ownDomain, value: r.extras.free },
    { label: r.extras.domain, sub: r.extras.domainSub, value: `${$(EXTRAS.managedDomainLaunch)}${mo} (${r.regular.toLowerCase()} ${$(EXTRAS.managedDomainMonthly)})` },
    { label: r.extras.domainEmail, sub: r.extras.domainEmailSub, value: r.extras.free },
    { label: r.extras.mailbox, sub: r.extras.mailboxSub, value: r.extras.quoted },
    { label: r.extras.domainRelease, sub: r.extras.domainReleaseSub, value: $(EXTRAS.domainReleaseFee) },
    { label: r.extras.animated, sub: r.extras.animatedSub, value: `+${$(EXTRAS.animatedLaunch)}${mo} (${r.regular.toLowerCase()} ${$(EXTRAS.animatedMonthly)})` },
    { label: r.extras.priority, value: `${$(PRICING.priorityLaunch)} (${r.regular.toLowerCase()} ${$(PRICING.priorityFee)})` },
    { label: r.extras.revision, value: $(EXTRAS.extraRevision) },
    { label: r.extras.reviews, value: `${$(EXTRAS.liveReviewsLaunch)}${mo} (${r.regular.toLowerCase()} ${$(EXTRAS.liveReviewsRegular)})` },
    { label: r.extras.languages, value: r.extras.quoted },
    { label: r.extras.logo, sub: r.extras.logoSub, value: $(EXTRAS.logoDesign) },
    { label: r.extras.ads, sub: r.extras.adsSub, value: r.extras.quoted },
  ];

  return (
    <PortalShell>
      <Flow>
      <FlowIntro eyebrow={r.eyebrow} title={r.title} lead={r.lead} />

      <FlowBlock>
        <div className="portal-two-up portal-three-up">
          <div className="pane portal-plan-card">
            <h2 className="portal-plan-title">{r.basicTitle}</h2>
            <p className="portal-plan-note">{r.basicNote}</p>
            <div className="portal-plan-row">
              <div>
                <p className="portal-plan-label">{r.setupLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(FIRST_MONTH.basic)}</span>
                  {$(FIRST_MONTH.basicLaunch)}
                </p>
              </div>
              <div>
                <p className="portal-plan-label">{r.monthlyLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(PRICING.basicMonthlyRegular)}</span>
                  {$(PRICING.basicMonthlyLaunch)}<span className="portal-plan-unit">{mo}</span>
                </p>
              </div>
            </div>
            <p className="portal-plan-tag">
              {r.withCode}, {r.firstYear} · {r.regular} {$(FIRST_MONTH.basic)} → {$(PRICING.basicMonthlyRegular)}{mo}
            </p>
            <p className="portal-plan-free">🧾 {r.freeMonth}</p>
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
            <div className="portal-plan-row">
              <div>
                <p className="portal-plan-label">{r.setupLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(FIRST_MONTH.booking)}</span>
                  {$(FIRST_MONTH.bookingLaunch)}
                </p>
              </div>
              <div>
                <p className="portal-plan-label">{r.monthlyLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(PRICING.monthlyRegular)}</span>
                  {$(PRICING.monthlyLaunch)}<span className="portal-plan-unit">{mo}</span>
                </p>
              </div>
            </div>
            <p className="portal-plan-tag">
              {r.withCode}, {r.firstYear} · {r.regular} {$(FIRST_MONTH.booking)} → {$(PRICING.monthlyRegular)}{mo}
            </p>
            <p className="portal-plan-free">🧾 {r.freeMonth}</p>
            <ul className="portal-list portal-list-yes">
              <li>{r.deliveryWebsite(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
              {r.websitePoints.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <Link href="/request?plan=booking" className="btn btn-primary w-full mt-4">{r.ctaWebsite}</Link>
          </div>

          <div className="pane portal-plan-card">
            <h2 className="portal-plan-title">{r.aiTitle}</h2>
            <div className="portal-plan-row">
              <div>
                <p className="portal-plan-label">{r.setupLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(AI.firstMonth)}</span>
                  {$(AI.firstMonthLaunch)}
                </p>
              </div>
              <div>
                <p className="portal-plan-label">{r.monthlyLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(AI.regularMonthly)}</span>
                  {$(AI.launchMonthly)}<span className="portal-plan-unit">{mo}</span>
                </p>
              </div>
            </div>
            <p className="portal-plan-tag">
              {r.withCode}, {r.firstYear} · {r.regular} {$(AI.firstMonth)} → {$(AI.regularMonthly)}{mo}
            </p>
            <p className="portal-plan-free">🧾 {r.aiFreeMonth(AI.includedMinutes)}</p>
            <ul className="portal-list portal-list-yes">
              <li>{r.aiBundle(AI.bundleOffPercent, `${$(AI.bundleMonthly)}${mo}`)}</li>
              <li>{r.deliveryAI(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
              <li>{r.aiMinutes(AI.includedMinutes, AI.includedCalls)}</li>
              <li>{r.aiCalls(AI.simultaneousCalls)}</li>
              <li>{r.aiModel}</li>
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
            <ul className="portal-list portal-list-yes">
              {s.website.map((f) => <li key={f.title}>{f.title}</li>)}
            </ul>
            <Link href="/services" className="text-ice underline text-sm">{r.seeAll} →</Link>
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
            <p className="portal-guarantee-badge" aria-hidden>✓</p>
            <h2 className="portal-flow-title">{r.guaranteeTitle}</h2>
            <p className="text-chrome">{r.guaranteeBody}</p>
            <Link href="/refund" className="text-ice underline text-sm">{p.footer.refund} →</Link>
          </div>
          <div className="pane portal-guarantee">
            <p className="portal-guarantee-badge" aria-hidden>🔒</p>
            <h2 className="portal-flow-title">{r.lockTitle}</h2>
            <p className="text-chrome">{r.lockBody}</p>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="text-center">
          <div className="portal-hero-actions">
            <Link href="/request" className="btn btn-primary">{r.ctaWebsite}</Link>
            <Link href="/request?plan=ai" className="btn btn-glass">{r.ctaAI}</Link>
          </div>
          <p className="mt-4 text-xs text-chrome">
            {r.smallPrint} <Link href="/terms" className="underline">{t.terms}</Link> · <Link href="/offer" className="underline">{t.offerTerms}</Link>
          </p>
        </div>
      </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
