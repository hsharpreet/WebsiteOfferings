"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { CompareTable } from "@/components/portal/CompareTable";
import { PageIntro, PortalShell, SectionHeading } from "@/components/portal/PortalShell";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { usePagesCopy } from "@/lib/i18n/context";

/** Order add-on tiles: featured, available, contact us, then coming soon. */
const rank = (a: { featured: boolean; status: string }) =>
  a.featured ? 0 : a.status === "available" ? 1 : a.status === "contact" ? 2 : 3;

/** One icon per "Your website includes" item, in the same order as the copy. */
const WEBSITE_ICONS = ["🪟", "💈", "📍", "📅", "💬", "🌐", "🔗", "⭐", "📲", "🔒"];

/** The bilingual site is the free extra, so its tile (same order as the copy) wears a Bonus ribbon. */
const BONUS_TILE = 5;

/**
 * Services: exactly what the website includes, how that differs from doing it yourself, what we
 * do every month, what is NOT included (so non-technical buyers assume nothing), and the optional
 * add-ons. Prices live on /pricing.
 */
export function ServicesView() {
  const p = usePagesCopy();
  const s = p.services;
  const addons = [...s.addons].sort((a, b) => rank(a) - rank(b));

  return (
    <PortalShell>
      <PageIntro eyebrow={s.eyebrow} title={s.title} lead={s.lead} />

      <section className="portal-section portal-spread">
        <div className="pane pane-strong portal-custom-banner">
          <h2 className="section-title">{s.customTitle}</h2>
          <p className="portal-custom-body">{s.customBody}</p>
          <ul className="portal-custom-points">
            {s.customPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <div className="pane portal-list-pane">
          <h2 className="section-title">{s.builtTitle}</h2>
          <ul className="portal-list portal-list-yes portal-list-columns">
            {s.built.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={s.websiteTitle} />
        </ScrollReveal>
        <ul className="portal-tile-grid">
          {s.website.map((f, i) => (
            <li key={f.title} className={`pane portal-tile${i === BONUS_TILE ? " portal-tile-featured" : ""}`}>
              {i === BONUS_TILE && <span className="portal-bonus">{s.bonus}</span>}
              <span className="portal-tile-icon" aria-hidden>{WEBSITE_ICONS[i]}</span>
              <h3 className="portal-tile-title">{f.title}</h3>
              <p className="portal-tile-body">{f.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={s.compareTitle} lead={s.compareLead} />
        </ScrollReveal>
        <CompareTable themTitle={s.compareThem} usTitle={s.compareUs} rows={s.compare} />
      </section>

      <section className="portal-section portal-spread">
        <div className="portal-two-up">
          <div className="pane portal-list-pane">
            <h2 className="section-title">{s.monthlyTitle}</h2>
            <ul className="portal-list portal-list-yes">
              {s.monthly.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
          <div className="pane portal-list-pane">
            <h2 className="section-title">{s.notIncludedTitle}</h2>
            <p className="text-chrome text-sm mb-3">{s.notIncludedLead}</p>
            <ul className="portal-list portal-list-no">
              {s.notIncluded.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="portal-section portal-spread">
        <ScrollReveal>
          <SectionHeading title={s.addonsTitle} lead={s.addonsLead} />
        </ScrollReveal>
        <ul className="portal-tile-grid">
          {addons.map((a) => (
            <li
              key={a.title}
              className={`pane portal-tile${a.featured ? " portal-tile-featured" : ""}${a.status === "soon" ? " portal-tile-soon" : ""}`}
            >
              <div className="portal-tile-top">
                <AddonIcon kind={a.kind} />
                {a.featured && <span className="portal-badge">{s.popular}</span>}
                {a.status === "soon" && <span className="portal-addon-soon">{s.soon}</span>}
              </div>
              <h3 className="portal-tile-title">{a.title}</h3>
              <p className="portal-tile-body">{a.body}</p>
              {a.status !== "soon" && (
                <Link className="portal-addon-call" href={a.href}>
                  {a.featured ? s.learnMore : a.status === "contact" ? s.askUs : s.seePricing} →
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="portal-section portal-cta-section">
        <div className="pane pane-strong portal-cta-pane">
          <Link href="/request" className="btn btn-primary text-base px-8 py-4">{s.cta}</Link>
        </div>
      </section>
    </PortalShell>
  );
}
