"use client";

import Link from "next/link";
import { CompareTable } from "@/components/portal/CompareTable";
import { PortalShell, SectionHeading } from "@/components/portal/PortalShell";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { AI_RECEPTIONIST as AI } from "@/lib/pricing";

/**
 * The AI receptionist, for a reader who isn't technical: how it compares with a front-desk hire,
 * what the price includes, then which AI answers. Overage appears once beside the allowance and
 * once in the questions, so the page doesn't read as a list of extra charges (ADR 0012).
 */
export function AIReceptionistView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const a = p.ai;
  const $ = p.price;
  const faq = [a.faqOver($(AI.overageStandard), $(AI.overagePremium)), ...a.faq];

  return (
    <PortalShell>
      <section className="portal-section portal-page-intro">
        <div className="pane portal-page-intro-pane">
          <p className="portal-eyebrow">{a.eyebrow}</p>
          <h1 className="display portal-page-title">{a.title}</h1>
          <p className="portal-page-lead">{a.lead}</p>
          <div className="portal-hero-actions">
            <Link href="/request?plan=ai" className="btn btn-primary">{a.ctaAlone}</Link>
            <Link href="/request" className="btn btn-glass">{a.ctaWithSite}</Link>
          </div>
          <p className="mt-4 text-sm text-chrome">
            <a href={t.phoneHref} className="text-ice underline">{t.phoneDisplay}</a>
          </p>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={a.compareTitle} lead={a.compareLead} />
        </ScrollReveal>
        <CompareTable
          themTitle={a.compareThem}
          usTitle={a.compareUs}
          rows={[
            ...a.compare,
            {
              label: a.compareCostLabel,
              them: a.compareCostThem($(AI.typicalWageMonthly)),
              us: a.compareCostUs(`${$(AI.launchWithWebsite)}${p.perMonth}`),
            },
          ]}
        />
        <p className="portal-compare-note">{a.compareNote}</p>
      </section>

      <section className="portal-section portal-spread">
        <SectionHeading title={a.costTitle} />
        <div className="portal-two-up">
          <div className="pane portal-plan-card portal-plan-card-featured">
            <p className="portal-plan-label">{a.withSite}</p>
            <p className="portal-plan-amount">
              <span className="portal-price-was">{$(AI.regularMonthly)}</span>
              {$(AI.launchWithWebsite)}<span className="portal-plan-unit">{p.perMonth}</span>
            </p>
            <p className="portal-plan-tag">{a.withCode} · {a.regular} {$(AI.regularMonthly)}</p>
            <p className="portal-plan-note">{a.setupWaived($(AI.setupFee))}</p>
          </div>
          <div className="pane portal-plan-card">
            <p className="portal-plan-label">{a.alone}</p>
            <p className="portal-plan-amount">
              <span className="portal-price-was">{$(AI.regularMonthly)}</span>
              {$(AI.launchAlone)}<span className="portal-plan-unit">{p.perMonth}</span>
            </p>
            <p className="portal-plan-tag">{a.withCode} · {a.regular} {$(AI.regularMonthly)}</p>
            <p className="portal-plan-note">{a.setupFee($(AI.setupFee))}</p>
          </div>
        </div>
        <div className="pane portal-list-pane portal-ai-included">
          <h2 className="section-title">{a.includedTitle}</h2>
          <ul className="portal-list portal-list-yes">
            {a.included(AI.includedMinutes, AI.includedCalls).map((item) => <li key={item}>{item}</li>)}
          </ul>
          <p className="text-chrome text-sm mt-4">{a.overNote($(AI.overageStandard))}</p>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={a.tiersTitle} lead={a.tiersLead} />
        </ScrollReveal>
        <div className="portal-tiers">
          <div className="pane portal-tier portal-tier-featured">
            <p className="portal-tier-tag">{a.standardTag}</p>
            <h3 className="portal-tier-name">{a.standardName}</h3>
            <p className="portal-tier-model">{a.standardModel}</p>
            <p className="portal-tier-body">{a.standardBody}</p>
          </div>
          <div className="pane portal-tier">
            <p className="portal-tier-tag">+{$(AI.premiumMonthly)}{p.perMonth}</p>
            <h3 className="portal-tier-name">{a.premiumName}</h3>
            <p className="portal-tier-model">{a.premiumModel}</p>
            <p className="portal-tier-body">{a.premiumBody}</p>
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
      </section>

      <section className="portal-section portal-spread">
        <div className="pane portal-list-pane">
          <h2 className="section-title">{a.needsTitle}</h2>
          <ul className="portal-list portal-list-dot">
            {a.needs.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-included-wrap pane">
          <h2 className="section-title text-center mb-6">{a.faqTitle}</h2>
          <div className="portal-faq">
            {faq.map((item) => (
              <details key={item.q} className="portal-faq-item">
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="portal-section portal-cta-section">
        <div className="pane pane-strong portal-cta-pane">
          <div className="portal-hero-actions">
            <Link href="/request?plan=ai" className="btn btn-primary">{a.ctaAlone}</Link>
            <Link href="/pricing" className="btn btn-glass">{p.nav.pricing}</Link>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
