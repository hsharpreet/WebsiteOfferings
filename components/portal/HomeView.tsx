"use client";

import Link from "next/link";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { DemoGrid } from "@/components/portal/DemoGrid";
import { FlipCard } from "@/components/portal/FlipCard";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { JourneyTimeline } from "@/components/portal/JourneyTimeline";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { ShopField } from "@/components/portal/ShopField";
import { Stars } from "@/components/portal/Stars";
import { RiseIn, SettleRow, TradeMarquee } from "@/components/portal/StageMotion";
import { usePortalCopy } from "@/lib/i18n/context";

/** Order add-ons: featured first, then available, then coming soon, then "contact us". */
function addonRank(a: { featured: boolean; soon: boolean; contact: boolean }): number {
  if (a.featured) return 0;
  if (a.contact) return 3;
  if (a.soon) return 2;
  return 1;
}

export function HomeView() {
  const t = usePortalCopy();
  const sortedAddons = [...t.addons].sort((a, b) => addonRank(a) - addonRank(b));

  return (
    <>
      <ShopField />
      <Stars />
      <div className="backdrop backdrop-clear" aria-hidden>
        <div className="glow glow-red" style={{ top: "-5%", left: "15%", opacity: 0.45 }} />
        <div className="glow glow-blue" style={{ top: "30%", right: "5%", opacity: 0.4 }} />
        <div className="glow glow-red" style={{ top: "65%", left: "50%", opacity: 0.25, width: "45vmax", height: "45vmax" }} />
        <div className="glow glow-blue" style={{ top: "85%", left: "5%", opacity: 0.3, width: "38vmax", height: "38vmax" }} />
      </div>
      <div className="grain" aria-hidden />

      <div className="portal-top">
        <OfferBar />
        <PortalNav demoHref="#demos" />
      </div>

      <main className="relative z-10">
        <section className="portal-section portal-strip portal-ribbon-first">
          <p className="portal-eyebrow portal-strip-label">{t.ribbonLabel}</p>
          <TradeMarquee />
        </section>

        <section className="portal-open">
          <div className="portal-quad">
            <div className="pane pane-hero portal-hero-pane portal-quad-box">
              <p className="portal-eyebrow">{t.eyebrow}</p>
              <h1 className="display portal-headline">
                <span className="text-shimmer">{t.headlineA}</span>
                <br />
                {t.headlineB}
              </h1>
              <p className="portal-subheadline">{t.sub}</p>
              <div className="portal-hero-actions">
                <Link href="/request" className="btn btn-primary portal-cta">{t.cta}</Link>
                <a href="#demos" className="btn btn-glass portal-cta-secondary">{t.ctaSecondary}</a>
              </div>
              <p className="portal-hero-price">
                <span className="portal-price-was">{t.priceWasSetup}</span>
                {t.priceSetup}
                {" · "}
                <span className="portal-price-was">{t.priceWasMonth}</span>
                {t.priceMonth}
                {" · "}
                {t.priceTail}
              </p>
            </div>

            <div className="pane portal-quad-box portal-quad-price" id="pricing">
              <h2 className="section-title">{t.pricingTitle}</h2>
              <p className="section-lead">{t.pricingLead}</p>
              <div className="portal-pricing-grid">
                <FlipCard
                  className="pane portal-price-card"
                  hint={t.includedHint}
                  backLabel={t.flipBack}
                  autoCloseMs={5000}
                  front={
                    <>
                      <p className="portal-price-label">{t.setupLabel}</p>
                      <p className="portal-price-amount">
                        <span className="portal-price-was">{t.priceWasSetup}</span>
                        {t.priceSetup} <span className="portal-price-unit">{t.setupUnit}</span>
                      </p>
                      <p className="portal-price-tag">{t.launchTag} · {t.regularTag} {t.priceWasSetup}</p>
                    </>
                  }
                  back={
                    <ul className="portal-price-list">
                      {t.setupItems.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  }
                />
                <FlipCard
                  className="pane portal-price-card portal-price-card-featured"
                  hint={t.includedHint}
                  backLabel={t.flipBack}
                  autoCloseMs={5000}
                  front={
                    <>
                      <p className="portal-price-label">{t.monthLabel}</p>
                      <p className="portal-price-amount">
                        <span className="portal-price-was">{t.priceWasMonth}</span>
                        {t.priceMonth} <span className="portal-price-unit">{t.monthUnit}</span>
                      </p>
                      <p className="portal-price-tag">{t.launchTag} · {t.regularTag} {t.priceWasMonth}</p>
                    </>
                  }
                  back={
                    <ul className="portal-price-list">
                      {t.monthItems.map((item) => <li key={item}>{item}</li>)}
                    </ul>
                  }
                />
              </div>
              <div className="portal-price-notice">
                <p className="portal-lock">🔒 {t.priceLock}</p>
                <p className="portal-price-fine">{t.priceLockNote}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-section portal-spread">
          <div className="portal-included-wrap pane">
            <ScrollReveal>
              <h2 className="section-title text-center">{t.featuresTitle}</h2>
              <p className="section-lead text-center mx-auto mb-8">{t.featuresLead}</p>
            </ScrollReveal>
            <ScrollReveal>
              <ul className="portal-included">
                {t.features.map((f) => (
                  <li key={f.title} className="portal-included-item">
                    <span className="portal-included-check" aria-hidden>✓</span>
                    <span>
                      <span className="portal-included-title">{f.title}</span>
                      <span className="portal-included-body">{f.body}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </ScrollReveal>
          </div>
        </section>

        <section className="portal-open">
          <div className="portal-quad">
            <div className="pane portal-quad-box portal-priority">
              <h2 className="section-title">{t.priorityTitle}</h2>
              <p>{t.priorityStandard}</p>
              <p>{t.priorityFast}</p>
              <p className="portal-referral">{t.referral}</p>
            </div>

            <div className="pane portal-quad-box portal-sample">
              <h2 className="section-title">{t.sampleTitle}</h2>
              <div className="portal-sample-grid">
                <div>
                  <h4>{t.sampleSiteTitle}</h4>
                  <p>{t.sampleSiteBody}</p>
                </div>
                <div>
                  <h4>{t.sampleAloneTitle}</h4>
                  <p>{t.sampleAloneBody}</p>
                  <a href={t.phoneHref}>{t.sampleCall} · {t.phoneDisplay}</a>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="portal-section portal-spread">
          <ScrollReveal>
            <h2 className="section-title text-center">{t.journeyTitle}</h2>
            <p className="section-lead text-center mx-auto mb-8">{t.journeyLead}</p>
          </ScrollReveal>
          <JourneyTimeline />
        </section>

        <section className="portal-section portal-spread">
          <ScrollReveal>
            <h2 className="section-title text-center">{t.addonsTitle}</h2>
            <p className="section-lead text-center mx-auto mb-8">{t.addonsLead}</p>
          </ScrollReveal>
          <SettleRow>
            {sortedAddons.map((a) => (
              <FlipCard
                key={a.title}
                autoCloseMs={5000}
                className={`pane portal-addon${a.featured ? " portal-addon-featured" : ""}`}
                hint={t.detailsHint}
                backLabel={t.flipBack}
                front={
                  <>
                    <div className="portal-addon-header">
                      <AddonIcon kind={a.kind} />
                      <div>
                        <h3 className="portal-addon-title">{a.title}</h3>
                        <p className={`portal-addon-price${a.free ? " portal-addon-price-free" : ""}`}>
                          {a.was ? <span className="portal-price-was">{a.was}</span> : null}
                          {a.price}
                        </p>
                        <p className="portal-addon-note">
                          {a.contact ? t.addonVaries : a.free ? t.addonIncluded : t.addonWithSite}
                        </p>
                      </div>
                    </div>
                    {a.badge === "popular" && <span className="portal-badge">{t.mostPopular}</span>}
                  </>
                }
                back={
                  <>
                    <h3 className="portal-addon-title">{a.title}</h3>
                    <p className="portal-addon-body">{a.body}</p>
                    {a.soon && <p className="portal-addon-soon">{t.soon}</p>}
                    {a.contact && (
                      <a className="portal-addon-call" href={t.phoneHref}>{t.phoneDisplay}</a>
                    )}
                  </>
                }
              />
            ))}
          </SettleRow>
        </section>

        <section id="demos" className="portal-section portal-spread">
          <ScrollReveal>
            <h2 className="section-title text-center">{t.demosTitle}</h2>
            <p className="section-lead text-center mx-auto mb-8">{t.demosLead}</p>
          </ScrollReveal>
          <DemoGrid />
        </section>

        <section className="portal-section portal-cta-section">
          <RiseIn>
            <div className="pane pane-strong portal-cta-pane">
              <h2 className="display text-3xl sm:text-4xl mb-4">
                <span className="text-shimmer">{t.ctaTitleA}</span> {t.ctaTitleB}
              </h2>
              <p className="text-chrome mb-8 max-w-prose">{t.ctaBody}</p>
              <Link href="/request" className="btn btn-primary text-base px-8 py-4">{t.ctaButton}</Link>
              <p className="mt-4 text-sm text-chrome">
                {t.questions}{" "}
                <a href={t.phoneHref} className="text-ice underline">{t.phoneDisplay}</a>
                {" · "}
                <a href={`mailto:${t.email}`} className="text-ice underline">{t.email}</a>
              </p>
            </div>
          </RiseIn>
        </section>
      </main>

      <footer className="portal-footer">
        <p className="text-chrome text-sm">
          <CanadaFlag className="portal-flag-inline" /> {t.footerCanada}
          {" · "}
          {t.rights}
          {" · "}
          <Link href="/privacy" className="underline">{t.privacy}</Link>
          {" · "}
          <Link href="/terms" className="underline">{t.terms}</Link>
        </p>
        <p className="text-chrome/80 text-xs mt-3 mx-auto max-w-xl">{t.footerNote}</p>
      </footer>
    </>
  );
}
