"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { FlipCard } from "@/components/portal/FlipCard";
import { PageIntro, PortalShell, SectionHeading } from "@/components/portal/PortalShell";
import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { SettleRow } from "@/components/portal/StageMotion";
import { usePagesCopy } from "@/lib/i18n/context";

/** Order add-on tiles: featured, available, contact us, then coming soon. */
const rank = (a: { featured: boolean; status: string }) =>
  a.featured ? 0 : a.status === "available" ? 1 : a.status === "contact" ? 2 : 3;

/**
 * Services: exactly what the website includes, what we do every month, what is NOT included
 * (so non-technical buyers assume nothing), and the optional add-ons. Prices live on /pricing.
 */
export function ServicesView() {
  const p = usePagesCopy();
  const s = p.services;
  const addons = [...s.addons].sort((a, b) => rank(a) - rank(b));

  return (
    <PortalShell>
      <PageIntro eyebrow={s.eyebrow} title={s.title} lead={s.lead} />

      <section className="portal-section portal-spread">
        <div className="portal-included-wrap pane">
          <ScrollReveal>
            <h2 className="section-title text-center mb-8">{s.websiteTitle}</h2>
          </ScrollReveal>
          <ul className="portal-included">
            {s.website.map((f) => (
              <li key={f.title} className="portal-included-item">
                <span className="portal-included-check" aria-hidden>✓</span>
                <span>
                  <span className="portal-included-title">{f.title}</span>
                  <span className="portal-included-body">{f.body}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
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
        <SettleRow>
          {addons.map((a) => (
            <FlipCard
              key={a.title}
              autoCloseMs={5000}
              className={`pane portal-addon${a.featured ? " portal-addon-featured" : ""}`}
              hint={s.tapHint}
              backLabel={s.back}
              front={
                <>
                  <div className="portal-addon-header">
                    <AddonIcon kind={a.kind} />
                    <div>
                      <h3 className="portal-addon-title">{a.title}</h3>
                      {a.status === "soon" && <p className="portal-addon-soon">{s.soon}</p>}
                    </div>
                  </div>
                  {a.featured && <span className="portal-badge">{s.popular}</span>}
                </>
              }
              back={
                <>
                  <h3 className="portal-addon-title">{a.title}</h3>
                  <p className="portal-addon-body">{a.body}</p>
                  {a.status === "soon" ? (
                    <p className="portal-addon-soon">{s.soon}</p>
                  ) : (
                    <Link className="portal-addon-call" href={a.href}>
                      {a.featured ? s.learnMore : a.status === "contact" ? s.askUs : s.seePricing} →
                    </Link>
                  )}
                </>
              }
            />
          ))}
        </SettleRow>
      </section>

      <section className="portal-section portal-cta-section">
        <div className="pane pane-strong portal-cta-pane">
          <Link href="/request" className="btn btn-primary text-base px-8 py-4">{s.cta}</Link>
        </div>
      </section>
    </PortalShell>
  );
}
