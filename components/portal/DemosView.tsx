"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/** A photo for each demo tile. The townhome demo has no shop photo, so it gets the salon interior. */
const PHOTOS: Record<string, string> = {
  "/s/northline": "/portal/barber.jpg",
  "/s/brentwood-dental": "/portal/clinic.jpg",
  "/s/velvet-nails": "/portal/nails.jpg",
  "/s/apex-auto": "/portal/detail.jpg",
  "/s/rowan-court": "/portal/salon.jpg",
};

/** The demo shops as large tiles that stack down the page. Real client sites stay on the unlisted /clients page. */
export function DemosView() {
  const t = usePortalCopy();
  const d = usePagesCopy().demos;

  return (
    <PortalShell>
      <PageIntro eyebrow={d.eyebrow} title={d.title} lead={d.lead} />

      <section className="portal-section portal-spread">
        <div className="pane portal-demo-steps">
          <h2 className="portal-demo-steps-title">{d.stepsTitle}</h2>
          <ol>
            {d.steps.map((step, i) => (
              <li key={step}>
                <span className="portal-demo-step-num" aria-hidden>{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <Link href="/demo-shop" className="pane portal-live-demo">
          <span className="portal-live-demo-badge">● {d.liveBadge}</span>
          <h2 className="portal-live-demo-title">{d.liveTitle}</h2>
          <p className="portal-live-demo-body">{d.liveBody}</p>
          <span className="btn btn-primary">{d.liveCta} →</span>
        </Link>

        <div className="portal-demo-tiles">
          {t.demos.map((card) => (
            <Link key={card.href} href={card.href} className="pane portal-demo-tile">
              <div className="portal-demo-photo" style={{ backgroundImage: `url(${PHOTOS[card.href]})` }} aria-hidden />
              <div className="portal-demo-tile-body">
                <div className={card.badgeClass}>{card.badge}</div>
                <h3 className="portal-demo-name">{card.name}</h3>
                <p className="portal-demo-location">{card.location}</p>
                <p className="portal-demo-desc">{card.desc}</p>
                <span className="portal-demo-link">{d.open} →</span>
              </div>
            </Link>
          ))}
        </div>
        <p className="portal-compare-note">{d.note}</p>
      </section>
    </PortalShell>
  );
}
