"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { AI_RECEPTIONIST as AI, EXTRAS, PRICING, SMS_ALLOWANCE } from "@/lib/pricing";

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
    { label: r.extras.minutes, sub: r.extras.minutesSub($(AI.overagePremium)), value: `${$(AI.overageStandard)}/min` },
  ];
  const siteExtras: ExtraRow[] = [
    { label: r.extras.texts, value: `${$(SMS_ALLOWANCE.extraBlockPrice)} ${r.extras.textsUnit}` },
    { label: r.extras.ownDomain, value: r.extras.free },
    { label: r.extras.domain, sub: r.extras.domainSub, value: `${$(EXTRAS.managedDomainMonthly)}${mo}` },
    { label: r.extras.priority, value: $(PRICING.priorityFee) },
    { label: r.extras.revision, value: $(EXTRAS.extraRevision) },
    { label: r.extras.reviews, value: `${$(EXTRAS.liveReviewsLaunch)}${mo} (${r.regular.toLowerCase()} ${$(EXTRAS.liveReviewsRegular)})` },
    { label: r.extras.languages, value: r.extras.quoted },
  ];

  return (
    <PortalShell>
      <PageIntro eyebrow={r.eyebrow} title={r.title} lead={r.lead} />

      <section className="portal-section portal-spread">
        <p className="portal-promo-note">🎄 {r.promo(EXTRAS.promoEnds)}</p>

        <div className="portal-two-up">
          <div className="pane portal-plan-card portal-plan-card-featured">
            <span className="portal-bonus">{r.bonus}</span>
            <h2 className="portal-plan-title">{r.websiteTitle}</h2>
            <p className="portal-plan-note">{r.websiteCustom}</p>
            <div className="portal-plan-row">
              <div>
                <p className="portal-plan-label">{r.setupLabel}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(PRICING.setupRegular)}</span>
                  {$(PRICING.setupLaunch)}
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
              {r.withCode} · {r.regular} {$(PRICING.setupRegular)} + {$(PRICING.monthlyRegular)}{mo}
            </p>
            <ul className="portal-list portal-list-yes">
              {r.websitePoints.map((point) => <li key={point}>{point}</li>)}
            </ul>
            <Link href="/request" className="btn btn-primary w-full mt-4">{r.ctaWebsite}</Link>
          </div>

          <div className="pane portal-plan-card">
            <h2 className="portal-plan-title">{r.aiTitle}</h2>
            <div className="portal-plan-row">
              <div>
                <p className="portal-plan-label">{r.aiWithSite}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(AI.regularMonthly)}</span>
                  {$(AI.launchWithWebsite)}<span className="portal-plan-unit">{mo}</span>
                </p>
                <p className="portal-plan-note">{r.aiSetupWaived}</p>
              </div>
              <div>
                <p className="portal-plan-label">{r.aiAlone}</p>
                <p className="portal-plan-amount">
                  <span className="portal-price-was">{$(AI.regularMonthly)}</span>
                  {$(AI.launchAlone)}<span className="portal-plan-unit">{mo}</span>
                </p>
                <p className="portal-plan-note">{r.aiSetup($(AI.setupFee))}</p>
              </div>
            </div>
            <p className="portal-plan-tag">{r.withCode} · {r.regular} {$(AI.regularMonthly)}{mo}</p>
            <ul className="portal-list portal-list-yes">
              <li>{r.aiMinutes(AI.includedMinutes, AI.includedCalls)}</li>
              <li>{r.aiModel}</li>
            </ul>
            <Link href="/ai-receptionist" className="text-ice underline text-sm">{r.aiMore} →</Link>
            <Link href="/request?plan=ai" className="btn btn-glass w-full mt-4">{r.ctaAI}</Link>
          </div>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-included-wrap pane">
          <h2 className="section-title text-center">{r.extrasTitle}</h2>
          <p className="text-chrome text-center text-sm mt-2">{r.extrasLead}</p>
          <ExtrasGroup title={r.extrasAiGroup} rows={aiExtras} />
          <ExtrasGroup title={r.extrasSiteGroup} rows={siteExtras} />
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-two-up">
          <div className="pane portal-list-pane">
            <h2 className="section-title">{r.includedTitle}</h2>
            <ul className="portal-list portal-list-yes">
              {s.website.map((f) => <li key={f.title}>{f.title}</li>)}
            </ul>
            <Link href="/services" className="text-ice underline text-sm">{r.seeAll} →</Link>
          </div>
          <div className="pane portal-list-pane">
            <h2 className="section-title">{r.notIncludedTitle}</h2>
            <ul className="portal-list portal-list-no">
              {s.notIncluded.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-two-up">
          <div className="pane portal-guarantee">
            <p className="portal-guarantee-badge" aria-hidden>✓</p>
            <h2 className="section-title">{r.guaranteeTitle}</h2>
            <p className="text-chrome">{r.guaranteeBody}</p>
          </div>
          <div className="pane portal-guarantee">
            <p className="portal-guarantee-badge" aria-hidden>🔒</p>
            <h2 className="section-title">{r.lockTitle}</h2>
            <p className="text-chrome">{r.lockBody}</p>
          </div>
        </div>
      </section>

      <section className="portal-section portal-cta-section">
        <div className="pane pane-strong portal-cta-pane">
          <div className="portal-hero-actions">
            <Link href="/request" className="btn btn-primary">{r.ctaWebsite}</Link>
            <Link href="/request?plan=ai" className="btn btn-glass">{r.ctaAI}</Link>
          </div>
          <p className="mt-4 text-xs text-chrome">
            {r.smallPrint} <Link href="/terms" className="underline">{t.terms}</Link>
          </p>
        </div>
      </section>
    </PortalShell>
  );
}
