"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { CompareTable } from "@/components/portal/CompareTable";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";
import { EXTRAS, PRICING, SMS_ALLOWANCE } from "@/lib/pricing";

/** One drawn icon per "Your website may include" item, in the same order as the copy. */
const WEBSITE_ICONS = ["globe", "search", "pin", "calendar", "bell", "lang", "globe", "star", "check", "lock"];

/** The bilingual site is the free extra, so its row (same order as the copy) wears a Bonus tag. */
const BONUS_TILE = 5;

/**
 * Services: custom-built, what the website may include (the one full list on the site), how that
 * differs from doing it yourself, and what we do every month. Not included, add-ons, the refund and
 * the price lock live on /pricing, linked at the end (WEB-033). One continuous panel.
 */
export function ServicesView() {
  const p = usePagesCopy();
  const s = p.services;

  return (
    <PortalShell>
      <Flow>
        <FlowIntro title={s.customTitle} lead={s.customBody}>
          <ul className="portal-custom-points">
            {s.customPoints.map((point) => <li key={point}>{point}</li>)}
          </ul>
        </FlowIntro>

        <FlowBlock title={s.websiteTitle}>
          <ul className="portal-tile-grid">
            {s.website.map((f, i) => (
              <li key={f.title} className="portal-tile">
                <span className="portal-tile-icon" aria-hidden><AddonIcon kind={WEBSITE_ICONS[i]} /></span>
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

        <FlowBlock title={s.monthlyTitle}>
          <ul className="portal-list portal-list-yes">
            {s.monthly(p.price(EXTRAS.extraRevision), p.pricing.textsPoint(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember)).map((item) => <li key={item}>{item}</li>)}
          </ul>
        </FlowBlock>

        <FlowBlock title={s.readyTitle}>
          <ul className="portal-list portal-list-yes">
            <li>{s.ready(PRICING.standardDaysMin, PRICING.standardDaysMax)}</li>
            <li>{p.pricing.carrierNote}</li>
          </ul>
        </FlowBlock>

        <FlowBlock title={s.moreTitle} lead={s.moreBody}>
          <p className="portal-flow-links">
            <Link href="/pricing" className="home-link">{s.seePricing} →</Link>
            <Link href="/ai-receptionist" className="home-link">{s.aiLink} →</Link>
          </p>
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
