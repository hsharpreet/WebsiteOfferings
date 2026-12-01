"use client";

import Link from "next/link";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/** A photo for each animated demo tile. The townhome demo has no shop photo, so it gets the salon interior. */
const PHOTOS: Record<string, string> = {
  "/s/northline-film": "/demo/scroll-film/desktop/frame_001.webp",
  "/s/northline": "/portal/barber.jpg",
  "/s/brentwood-dental": "/portal/clinic.jpg",
  "/s/velvet-nails": "/portal/nails.jpg",
  "/s/apex-auto": "/portal/detail.jpg",
  "/s/rowan-court": "/portal/salon.jpg",
  "/s/larkhill-chiro": "/portal/clinic.jpg",
  "/s/ridgeway-physio": "/portal/clinic.jpg",
};

/**
 * The Custom Website rows (2026-11-17): one demo on the left, what the plan means on the right.
 * The thumbnail is the same illustration as the demo's hero. English only for now, like the demo shop.
 */
const PLAN_ROWS = [
  {
    id: "website",
    href: "/s/paws-pantry",
    name: "Paws & Pantry Pet Supply",
    location: "Calgary, AB",
    art: "/portal/paws-pantry.svg",
    frHref: "/s/paws-pantry-fr" as string | undefined,
  },
  {
    id: "booking",
    href: "/s/stillwater",
    name: "Stillwater Massage Studio",
    location: "Calgary, AB",
    art: "/portal/stillwater.svg",
    frHref: undefined as string | undefined,
  },
];

/** Demos: the live texts + AI demo first (WEB-055), then Custom Website, with booking, and animated (on request, no price). */
export function DemosView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const d = p.demos;

  return (
    <PortalShell>
      <PageIntro title={d.title} lead={d.lead} />

      <section className="portal-section demo-page">
        {/* WEB-055: the live demo and the Custom AI Receptionist come first. */}
        <div id="ai" className="demo-cat demo-cat-wide">
          <div className="demo-cat-text">
            <h2 className="demo-group-title">{d.extrasTitle}</h2>
          </div>
          <div className="demo-extra-row">
            <Link href="/demo-shop" className="pane portal-live-demo">
              <span className="portal-live-demo-badge">● {d.liveBadge}</span>
              <h2 className="portal-live-demo-title">{d.liveTitle}</h2>
              <p className="portal-live-demo-body">{d.liveBody}</p>
              <span className="btn btn-primary">{d.liveCta} →</span>
            </Link>
            <Link href="/ai-receptionist" className="pane portal-live-demo">
              <span className="portal-live-demo-badge">● {d.aiBadge}</span>
              <h2 className="portal-live-demo-title">{d.aiTitle}</h2>
              <p className="portal-live-demo-body">{d.aiBody}</p>
              <span className="btn btn-primary">{d.aiCta}</span>
            </Link>
          </div>
        </div>

        {PLAN_ROWS.map((row, i) => (
          <div key={row.href} id={row.id} className="demo-cat">
            <div className="demo-tile-stack">
            <Link href={row.href} className="pane demo-simple-tile">
              <div className="demo-simple-swatch" style={{ backgroundImage: `url(${row.art})` }} aria-hidden />
              <div className="portal-demo-tile-body">
                <p className="portal-demo-name">{row.name}</p>
                <p className="portal-demo-location">{row.location}</p>
                <span className="portal-demo-link">{d.open} →</span>
              </div>
            </Link>
            {row.frHref && (
              <Link href={row.frHref} className="demo-lang-tile" lang="fr">
                <span className="demo-lang-badge" aria-hidden>FR</span> {d.frVersion} →
              </Link>
            )}
            </div>
            <div className="demo-cat-text">
              <h2 className="demo-group-title">{d.rows[i].plan}</h2>
              <p className="demo-group-lead">{d.rows[i].means}</p>
              <p className="demo-cat-may">{d.mayInclude}</p>
              <ul className="portal-list portal-list-yes">
                {d.rows[i].may.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <Link href="/pricing" className="text-ice underline text-sm">{d.seePricing}</Link>
            </div>
          </div>
        ))}

        <div className="demo-cat demo-cat-wide">
          <div className="demo-cat-text">
            <h2 className="demo-group-title">
              {d.animTitle} <span className="demo-group-price">{d.animNote}</span>
            </h2>
            <p className="demo-group-lead">
              {d.animLead}
            </p>
          </div>
          <div className="portal-demo-tiles demo-animated-tiles">
            {t.demos.map((card) => (
              <Link key={card.href} href={card.href} className="pane portal-demo-tile">
                <div className="portal-demo-photo" style={{ backgroundImage: `url(${PHOTOS[card.href]})` }} aria-hidden />
                <div className="portal-demo-tile-body">
                  <div className={card.badgeClass}>{card.badge}</div>
                  <p className="portal-demo-name">{card.name}</p>
                  <p className="portal-demo-location">{card.location}</p>
                  <p className="portal-demo-desc">{card.desc}</p>
                  <span className="portal-demo-link">{d.open} →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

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
        <p className="portal-compare-note">{d.note}</p>
      </section>
    </PortalShell>
  );
}
