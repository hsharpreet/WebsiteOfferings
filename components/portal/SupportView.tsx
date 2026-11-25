"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { useSupportCopy } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";

/**
 * Support: where a customer goes for help with their site, their bill or their AI receptionist.
 * This is the support link on Stripe receipts and the checkout page. EN/FR/ES since 2026-11-18.
 */
export function SupportView() {
  const s = useSupportCopy();
  return (
    <PortalShell>
      <PageIntro title={s.title} lead={s.lead} />

      <section className="portal-section portal-spread">
        <div className="support-grid">
          <div className="pane support-card">
            <h2>{s.contactTitle}</h2>
            <ul>
              <li>{s.email} <a href={`mailto:${PRICING.email}`}>{PRICING.email}</a></li>
              <li>{s.phone} <a href={PRICING.phoneHref}><span className="nowrap">{PRICING.phoneDisplay}</span></a>. {s.phoneNote}</li>
              <li>{s.hours} {s.hoursValue}</li>
              <li>{s.person}</li>
            </ul>
            <a href={PRICING.bookCallHref} target="_blank" rel="noopener noreferrer" className="btn btn-primary">{s.bookCall}</a>
          </div>

          <div className="pane support-card">
            <h2>{s.changeTitle}</h2>
            <p>{s.changeBody}</p>
            <a href={`mailto:${PRICING.email}?subject=${encodeURIComponent(s.changeSubject)}`} className="btn btn-glass">{s.changeCta}</a>
          </div>

          <div className="pane support-card">
            <h2>{s.billingTitle}</h2>
            <p>
              {s.billingBody} <Link href="/refund">{s.refund}</Link>.
            </p>
          </div>

          <div className="pane support-card">
            <h2>{s.cancelTitle}</h2>
            <p>
              {s.cancel1} <a href={`mailto:${PRICING.email}?subject=${encodeURIComponent(s.cancelSubject)}`}>{PRICING.email}</a> {s.cancel2}{" "}
              <Link href="/terms">{s.terms}</Link>.
            </p>
          </div>

          <div className="pane support-card">
            <h2>{s.aiTitle}</h2>
            <p>{s.aiBody}</p>
          </div>

          <div className="pane support-card">
            <h2>{s.textsTitle}</h2>
            <p>
              {s.texts1} <Link href="/messaging">{s.messaging}</Link> {s.texts2} <Link href="/privacy">{s.privacy}</Link>.
            </p>
          </div>
        </div>
      </section>
    </PortalShell>
  );
}
