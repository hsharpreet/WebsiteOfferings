"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { CompareTable } from "@/components/portal/CompareTable";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";

/** Order add-on tiles: featured, available, contact us, then coming soon. */
const rank = (a: { featured: boolean; status: string }) =>
  a.featured ? 0 : a.status === "available" ? 1 : a.status === "contact" ? 2 : 3;

/** One icon per "Your website includes" item, in the same order as the copy. */
const WEBSITE_ICONS = ["🪟", "💈", "📍", "📅", "💬", "🌐", "🔗", "⭐", "📲", "🔒"];

/** The bilingual site is the free extra, so its row (same order as the copy) wears a Bonus tag. */
const BONUS_TILE = 5;

/**
 * Services: custom-built, exactly what the website includes, how that differs from doing it
 * yourself, what we do every month, what is NOT included, and the optional add-ons. One continuous
 * panel. Prices live on /pricing.
 */
export function ServicesView() {
  const p = usePagesCopy();
  const s = p.services;
  const addons = [...s.addons].sort((a, b) => rank(a) - rank(b));

  return (
    <PortalShell>
      <Flow>
        <FlowIntro eyebrow={s.eyebrow} title={s.customTitle} lead={s.customBody}>
          <ul className="portal-custom-points">
            {s.customPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </FlowIntro>

        <FlowBlock title={s.builtTitle}>
          <ul className="portal-list portal-list-yes portal-list-columns">
            {s.built.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </FlowBlock>

        <FlowBlock title={s.websiteTitle}>
          <ul className="portal-tile-grid">
            {s.website.map((f, i) => (
              <li key={f.title} className="portal-tile">
                <span className="portal-tile-icon" aria-hidden>{WEBSITE_ICONS[i]}</span>
                {i === BONUS_TILE && <span className="portal-bonus">{s.bonus}</span>}
                <h3 className="portal-tile-title">{f.title}</h3>
                <p className="portal-tile-body">{f.body}</p>
              </li>
            ))}
          </ul>
        </FlowBlock>

        <FlowBlock title={s.compareTitle} lead={s.compareLead}>
          <CompareTable themTitle={s.compareThem} usTitle={s.compareUs} rows={s.compare} />
        </FlowBlock>

        <FlowBlock>
          <div className="portal-two-up">
            <div>
              <h2 className="portal-flow-title">{s.monthlyTitle}</h2>
              <ul className="portal-list portal-list-yes mt-4">
                {s.monthly.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h2 className="portal-flow-title">{s.notIncludedTitle}</h2>
              <p className="text-chrome text-sm mb-3">{s.notIncludedLead}</p>
              <ul className="portal-list portal-list-no">
                {s.notIncluded.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        </FlowBlock>

        <FlowBlock title={s.addonsTitle} lead={s.addonsLead}>
          <ul className="portal-tile-grid">
            {addons.map((a) => (
              <li key={a.title} className={`portal-tile${a.status === "soon" ? " portal-tile-soon" : ""}`}>
                <span className="portal-tile-icon" aria-hidden><AddonIcon kind={a.kind} /></span>
                {a.featured && <span className="portal-badge">{s.popular}</span>}
                {a.status === "soon" && <span className="portal-addon-soon">{s.soon}</span>}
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
        </FlowBlock>

        <FlowBlock>
          <div className="text-center">
            <Link href="/request" className="btn btn-primary text-base px-8 py-4">{s.cta}</Link>
          </div>
        </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
