"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { HomeVideos } from "@/components/portal/HomeVideos";
import { JourneyTimeline } from "@/components/portal/JourneyTimeline";
import { PortalShell } from "@/components/portal/PortalShell";
import { PriceCount, Reveal, TradeMarquee } from "@/components/portal/StageMotion";
import { useOfferNow } from "@/components/portal/use-offer-now";
import { useLocale, usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";
import { CHRISTMAS_ENDS_MS, christmasPromoVisible, longDate, PRICING, PROMO_CODES } from "@/lib/pricing";

const DATE_LOCALE: Record<Locale, string> = { en: "en-CA", fr: "fr-CA", es: "es-CA" };

/** Three trades for the proof row: the demo page has all of them. */
const PROOF = [
  { href: "/s/northline", photo: "/portal/barber.jpg" },
  { href: "/s/velvet-nails", photo: "/portal/nails.jpg" },
  { href: "/s/brentwood-dental", photo: "/portal/clinic.jpg" },
];

/**
 * Home, in five sections (WEB-033): hero with the call video, proof, what your shop gets
 * (features beside the customer's journey), a slim price teaser, and how it works with the close.
 * Every number comes from lib/pricing; the full prices and fine print live on /pricing.
 */
export function HomeView({ now }: { now?: number }) {
  const { locale } = useLocale();
  const t = usePortalCopy();
  const p = usePagesCopy();
  const h = p.home;
  const at = useOfferNow(now);
  const promoOn = christmasPromoVisible(at);
  const fromMonthly = `${p.price(PRICING.basicMonthlyMonthlyPromo)}`;
  const fromPrepaid = `${p.price(PRICING.basicMonthlyLaunch)}`;
  const regular = `${p.price(PRICING.basicMonthlyRegular)}`;
  const from = promoOn ? fromMonthly : regular;
  const ends = longDate(new Date(CHRISTMAS_ENDS_MS - 1), DATE_LOCALE[locale]);

  // The phone bar appears once the hero's button has scrolled away, so the two never stack.
  const heroCta = useRef<HTMLAnchorElement>(null);
  const [showBar, setShowBar] = useState(false);
  useEffect(() => {
    const el = heroCta.current;
    if (!el) return;
    const watcher = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting && entry.boundingClientRect.top < 0));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <PortalShell>
      {/* 1. Hero: the promise and the call video together */}
      <section className="home-sec home-hero-sec">
        <div className="pane glass-strong home-hero">
          <div className="home-hero-copy home-stagger">
            <h1 className="display portal-headline">
              <span className="home-stagger-line">{t.headlineA}</span>{" "}
              <span className="home-stagger-line home-headline-accent">{t.headlineB}</span>
            </h1>
            <p className="portal-subheadline">{t.sub}</p>
            <div className="home-hero-actions">
              <Link ref={heroCta} href="/request" className="btn btn-primary portal-cta">{t.cta}</Link>
            </div>
            <p className="home-trust">{h.trust(PRICING.standardDaysMin, PRICING.standardDaysMax)}</p>
          </div>
          <HomeVideos />
        </div>
      </section>

      <div className="home-trust-strip">
        <TradeMarquee />
      </div>

      {/* 2. Proof: three real demo sites */}
      <section className="home-sec">
        <div className="home-head">
          <h2 className="home-title">{h.proofTitle}</h2>
          <p className="home-lead">{h.proofLead}</p>
        </div>
        <ul className="home-proof">
          {t.demos
            .filter((d) => PROOF.some((x) => x.href === d.href))
            .map((d, i) => (
              <li key={d.href}>
                <Reveal delay={i * 0.08}>
                  <Link href={d.href} className="home-proof-card">
                    <span className="home-proof-photo" style={{ backgroundImage: `url(${PROOF.find((x) => x.href === d.href)?.photo})` }} aria-hidden />
                    <span className="home-proof-meta">
                      <span className="home-proof-name">{d.name}</span>
                      <span className="home-proof-trade">{d.badge}</span>
                    </span>
                  </Link>
                </Reveal>
              </li>
            ))}
        </ul>
        <p className="home-more">
          <Link href="/demos" className="home-link">{h.proofCta} →</Link>
        </p>
      </section>

      {/* 3. What your shop gets: features beside the customer's journey */}
      <section className="home-sec">
        <div className="home-gets">
          <div className="home-features">
            <h2 className="home-title">{h.getsTitle}</h2>
            <p className="home-lead">{h.getsLead}</p>
            <ul className="home-feature-list">
              {h.highlights.map((f) => (
                <li key={f.title}>
                  <Link href={f.href} className="home-feature">
                    <AddonIcon kind={f.kind} />
                    <span>
                      <span className="home-feature-title">{f.title}</span>
                      <span className="home-feature-body">{f.body}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="home-more home-more-start">
              <Link href="/services" className="home-link">{h.seeServices} →</Link>
            </p>
          </div>
          <JourneyTimeline />
        </div>
      </section>

      {/* 4. Christmas offer & price teaser (both codes named clearly on the homepage) */}
      <section className="home-sec" aria-label={h.offer.sectionLabel}>
        <div className="pane glass-strong home-price">
          <div className="home-price-copy">
            <p className="home-price-line">
              {h.offer.teaser(from).split(from).map((part, i, all) => (
                <span key={i}>
                  {part}
                  {i < all.length - 1 && (
                    promoOn
                      ? <PriceCount from={PRICING.basicMonthlyRegular} to={PRICING.basicMonthlyMonthlyPromo} format={p.price} />
                      : <span className="home-price-count">{regular}</span>
                  )}
                </span>
              ))}
            </p>
            {promoOn && (
              <div className="home-offer-codes" role="list" aria-label={h.offer.codesHeading}>
                <div className="home-offer-card" role="listitem">
                  <div className="home-offer-card-head">
                    <strong className="pt-promo-code">{PROMO_CODES.monthly}</strong>
                    <span className="home-offer-badge">{h.offer.monthlyBadge(PRICING.monthlyOffPercent)}</span>
                  </div>
                  <p className="home-offer-card-body">{h.offer.monthlyBody(fromMonthly, regular)}</p>
                </div>
                <div className="home-offer-card" role="listitem">
                  <div className="home-offer-card-head">
                    <strong className="pt-promo-code">{PROMO_CODES.prepaid}</strong>
                    <span className="home-offer-badge">{h.offer.prepaidBadge(PRICING.prepaidOffPercent)}</span>
                  </div>
                  <p className="home-offer-card-body">{h.offer.prepaidBody(fromPrepaid, regular)}</p>
                </div>
              </div>
            )}
            <p className="home-price-note">{promoOn ? h.offer.teaserNote(regular, ends) : h.offer.teaserNoteRegular(regular)}</p>
            <ul className="home-chips">
              {h.offer.perks.map((b) => (
                <li key={b.title} className="home-chip">
                  <AddonIcon kind={b.kind} />
                  {b.title}
                </li>
              ))}
            </ul>
          </div>
          <div className="home-price-actions">
            <Link href="/request" className="btn btn-primary">{t.cta}</Link>
            <Link href="/pricing" className="home-link">{h.offer.cta} →</Link>
          </div>
        </div>
      </section>

      {/* 5. How it works, then the close */}
      <section className="home-sec">
        <div className="home-head">
          <h2 className="home-title">{h.pathTitle}</h2>
        </div>
        <ol className="home-steps">
          {h.path.map((step, i) => (
            <li key={step.href} className="home-step">
              <span className="home-step-num" aria-hidden>{i + 1}</span>
              <h3 className="home-step-title">{step.title}</h3>
              <p className="home-step-body">{step.body}</p>
              <Link href={step.href} className="home-link">{step.cta} →</Link>
            </li>
          ))}
        </ol>
        <Reveal y={0} className="home-close">
          <h2 className="display home-close-title">{t.ctaTitleA} {t.ctaTitleB}</h2>
          <p className="home-close-body">{t.ctaBody}</p>
          <div className="home-close-actions">
            <Link href="/request" className="btn btn-primary portal-cta">{t.ctaButton}</Link>
            <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-glass portal-cta-secondary">{h.bookCall}</a>
          </div>
          <p className="home-close-contact">
            {t.questions}{" "}
            {PRICING.aiLineLive && (
              <>
                {t.aiLineLabel} <a href={t.phoneHref}>{t.phoneDisplay}</a>
                {" · "}
              </>
            )}
            <a href={`mailto:${t.email}`}>{t.email}</a>
          </p>
        </Reveal>
      </section>

      {/* Phone only: one sticky call to action once the hero button is gone */}
      <div className={`home-mobilebar${showBar ? " is-on" : ""}`} aria-hidden={!showBar}>
        <Link href="/request" className="btn btn-primary" tabIndex={showBar ? undefined : -1}>
          {h.mobileBar(from)}
        </Link>
        <p className="home-mobilebar-sub">{h.mobileBarSub(regular)}</p>
      </div>
    </PortalShell>
  );
}
