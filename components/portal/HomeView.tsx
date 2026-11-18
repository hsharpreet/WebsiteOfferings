"use client";

import Link from "next/link";
import { HomeVideos } from "@/components/portal/HomeVideos";
import { JourneyTimeline } from "@/components/portal/JourneyTimeline";
import { PortalShell, SectionHeading } from "@/components/portal/PortalShell";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { RiseIn, TradeMarquee } from "@/components/portal/StageMotion";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { EXTRAS, FIRST_MONTH, PRICING } from "@/lib/pricing";

/**
 * Home: what Bookfront is and why, in one scroll. Details live on their own pages —
 * Services (what's included), AI receptionist, Pricing (the only place prices appear),
 * Demos and About.
 */
export function HomeView() {
  const t = usePortalCopy();
  const p = usePagesCopy();

  return (
    <PortalShell>
      <section className="portal-section portal-strip portal-ribbon-first">
        <p className="portal-eyebrow portal-strip-label">{t.ribbonLabel}</p>
        <TradeMarquee />
      </section>

      <section className="portal-open">
        <div className="pane pane-hero portal-hero-pane portal-home-hero">
          <p className="portal-eyebrow">{t.eyebrow}</p>
          <h1 className="display portal-headline">
            <span className="text-shimmer">{t.headlineA}</span>
            <br />
            {t.headlineB}
          </h1>
          <p className="portal-subheadline">{t.sub}</p>
          <div className="portal-hero-actions">
            <Link href="/request" className="btn btn-primary portal-cta">{t.cta}</Link>
            <Link href="/demos" className="btn btn-glass portal-cta-secondary">{t.ctaSecondary}</Link>
          </div>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <HomeVideos />
      </section>

      <section className="portal-section portal-spread">
        <div className="pane portal-offer-tile">
          <p className="portal-eyebrow">🎄 {p.home.offer.eyebrow}</p>
          <h2 className="portal-offer-tile-from">
            {p.home.offer.from(p.price(PRICING.basicMonthlyLaunch))}{" "}
            <small>{p.home.offer.fromNote(p.price(FIRST_MONTH.basicLaunch), EXTRAS.promoEnds)}</small>
          </h2>
          <ul className="portal-offer-tile-grid">
            {p.home.offer.bonuses.map((bonus) => (
              <li key={bonus.title}>
                <strong>🎁 {bonus.title}</strong>
                {bonus.body}
              </li>
            ))}
          </ul>
          <div className="portal-hero-actions">
            <Link href="/request" className="btn btn-primary">{t.cta}</Link>
            <Link href="/pricing" className="btn btn-glass">{p.home.offer.cta} →</Link>
          </div>
          <p className="portal-offer-tile-small">
            {p.home.offer.small(p.price(FIRST_MONTH.basic), p.price(PRICING.basicMonthlyRegular), PRICING.launchMonths, p.price(PRICING.monthlyRegular))}
          </p>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="pane portal-path">
          <h2 className="portal-flow-title">{p.home.pathTitle}</h2>
          <ol className="portal-path-steps">
            {p.home.path.map((step, i) => (
              <li key={step.href}>
                <span className="portal-demo-step-num" aria-hidden>{i + 1}</span>
                <h3 className="portal-tile-title">{step.title}</h3>
                <p className="portal-tile-body">{step.body}</p>
                <Link href={step.href} className="portal-addon-call">{step.cta} →</Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-included-wrap pane">
          <ScrollReveal>
            <h2 className="section-title text-center">{p.home.highlightsTitle}</h2>
            <p className="section-lead text-center mx-auto mb-8">{p.home.highlightsLead}</p>
          </ScrollReveal>
          <div className="portal-highlights">
            {p.home.highlights.map((h, i) => (
              <ScrollReveal key={h.title} delay={i * 0.06}>
                <Link href={h.href} className="portal-highlight">
                  <span className="portal-highlight-icon" aria-hidden>{h.icon}</span>
                  <span className="portal-highlight-title">{h.title}</span>
                  <span className="portal-highlight-body">{h.body}</span>
                </Link>
              </ScrollReveal>
            ))}
          </div>
          <p className="text-center mt-6">
            <Link href="/services" className="btn btn-glass">{p.home.seeServices} →</Link>
          </p>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={t.journeyTitle} lead={t.journeyLead} />
        </ScrollReveal>
        <JourneyTimeline />
      </section>

      <section className="portal-section portal-cta-section">
        <RiseIn>
          <div className="pane pane-strong portal-cta-pane">
            <h2 className="display text-3xl sm:text-4xl mb-4">
              <span className="text-shimmer">{t.ctaTitleA}</span> {t.ctaTitleB}
            </h2>
            <p className="text-chrome mb-8 max-w-prose">{t.ctaBody}</p>
            <div className="portal-hero-actions justify-center">
              <Link href="/request" className="btn btn-primary text-base px-8 py-4">{t.ctaButton}</Link>
              <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-glass text-base px-8 py-4">{p.home.bookCall}</a>
            </div>
            <p className="mt-4 text-sm text-chrome">
              {t.questions}{" "}
              {PRICING.aiLineLive && (
                <>
                  <a href={t.phoneHref} className="text-ice underline">{t.phoneDisplay}</a>
                  {" · "}
                </>
              )}
              <a href={`mailto:${t.email}`} className="text-ice underline">{t.email}</a>
            </p>
          </div>
        </RiseIn>
      </section>
    </PortalShell>
  );
}
