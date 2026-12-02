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

interface CoreProduct {
  id: "website" | "booking";
  rowIndex: 0 | 1;
  href: string;
  name: string;
  location: string;
  art: string;
  badgeClass: string;
  pricingHref: string;
  frHref?: string;
}

/**
 * Row 1 core website products: each shown as its own clearly framed product column with a tile
 * matching the animated-website tile style and a direct link to its price on /pricing.
 */
const CORE_PRODUCTS: CoreProduct[] = [
  {
    id: "website",
    rowIndex: 0,
    href: "/s/paws-pantry",
    name: "Paws & Pantry Pet Supply",
    location: "Calgary, AB",
    art: "/portal/paws-pantry.svg",
    badgeClass: "portal-demo-badge",
    pricingHref: "/pricing#plan-basic",
    frHref: "/s/paws-pantry-fr",
  },
  {
    id: "booking",
    rowIndex: 1,
    href: "/s/stillwater",
    name: "Stillwater Massage Studio",
    location: "Calgary, AB",
    art: "/portal/stillwater.svg",
    badgeClass: "portal-demo-badge portal-demo-badge-teal",
    pricingHref: "/pricing#plan-booking",
  },
];

/**
 * Demos grouped clearly by product (WEB-115):
 * - Desktop (>= 1024px): Left (~2/3) has Row 1 (Custom Website | Custom Website + Booking) and
 *   Row 2 (Animated Custom Website 8-tile grid); Right (~1/3, sticky) has the Custom AI Receptionist
 *   & live booking-texts demo box with its own distinct border colour.
 * - Mobile (< 1024px): single column, Row 1 -> AI & live demo box -> Row 2.
 */
export function DemosView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const d = p.demos;

  return (
    <PortalShell>
      <PageIntro title={d.title} lead={d.lead} />

      <section className="portal-section demo-page">
        <div className="demo-board">
          {/* Row 1: two side-by-side core website products on tablet/desktop */}
          <div className="demo-row-core">
            {CORE_PRODUCTS.map((product) => {
              const rowCopy = d.rows[product.rowIndex];
              const tileCopy = d.coreTiles[product.id];
              return (
                <section
                  key={product.id}
                  id={product.id}
                  className={`demo-product demo-product-${product.id}`}
                  aria-labelledby={`demo-heading-${product.id}`}
                >
                  <div className="demo-product-head">
                    <span className="demo-product-tag">{d.productTags[product.id]}</span>
                    <h2 id={`demo-heading-${product.id}`} className="demo-group-title">
                      {rowCopy.plan}
                    </h2>
                    <p className="demo-group-lead">{rowCopy.means}</p>
                  </div>

                  <div className="demo-tile-stack">
                    <Link href={product.href} className="pane portal-demo-tile">
                      <div
                        className="portal-demo-photo"
                        style={{ backgroundImage: `url(${product.art})` }}
                        aria-hidden
                      />
                      <div className="portal-demo-tile-body">
                        <div className={product.badgeClass}>{tileCopy.badge}</div>
                        <p className="portal-demo-name">{product.name}</p>
                        <p className="portal-demo-location">{product.location}</p>
                        <p className="portal-demo-desc">{tileCopy.desc}</p>
                        <span className="portal-demo-link">{d.open} →</span>
                      </div>
                    </Link>
                    {product.frHref && (
                      <Link href={product.frHref} className="demo-lang-tile" lang="fr">
                        <span className="demo-lang-badge" aria-hidden>FR</span> {d.frVersion} →
                      </Link>
                    )}
                  </div>

                  <div className="demo-product-details">
                    <p className="demo-cat-may">{d.mayInclude}</p>
                    <ul className="portal-list portal-list-yes">
                      {rowCopy.may.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="demo-product-foot">
                    <Link href={product.pricingHref} className="demo-product-pricing">
                      {d.seePricing}
                    </Link>
                  </div>
                </section>
              );
            })}
          </div>

          {/* Right column on desktop (>= 1024px, sticky); appears right after Row 1 on mobile */}
          <div className="demo-aside">
            <aside
              id="ai"
              className="demo-product demo-product-ai demo-ai-sticky"
              aria-labelledby="demo-heading-ai"
            >
              <div className="demo-product-head">
                <span className="demo-product-tag">{d.productTags.ai}</span>
                <h2 id="demo-heading-ai" className="demo-group-title">
                  {d.extrasTitle}
                </h2>
              </div>

              <div className="demo-aside-stack">
                <Link href="/ai-receptionist" className="pane portal-live-demo demo-aside-card">
                  <span className="portal-live-demo-badge">● {d.aiBadge}</span>
                  <h3 className="portal-live-demo-title">{d.aiTitle}</h3>
                  <p className="portal-live-demo-body">{d.aiBody}</p>
                  <span className="btn btn-primary">{d.aiCta}</span>
                </Link>

                <Link href="/demo-shop" className="pane portal-live-demo demo-aside-card">
                  <span className="portal-live-demo-badge">● {d.liveBadge}</span>
                  <h3 className="portal-live-demo-title">{d.liveTitle}</h3>
                  <p className="portal-live-demo-body">{d.liveBody}</p>
                  <span className="btn btn-primary">{d.liveCta} →</span>
                </Link>
              </div>

              <div className="demo-product-foot">
                <Link href="/pricing#plan-ai" className="demo-product-pricing">
                  {d.seePricing}
                </Link>
              </div>
            </aside>
          </div>

          {/* Row 2: Animated Custom Website (custom design add-on) 8-tile grid */}
          <div className="demo-row-anim">
            <section
              id="animated"
              className="demo-product demo-product-anim"
              aria-labelledby="demo-heading-animated"
            >
              <div className="demo-product-head">
                <div className="demo-product-head-meta">
                  <span className="demo-product-tag">{d.productTags.animated}</span>
                  <span className="demo-group-price">{d.animNote}</span>
                </div>
                <h2 id="demo-heading-animated" className="demo-group-title">
                  {d.animTitle}
                </h2>
                <p className="demo-group-lead">{d.animLead}</p>
              </div>

              <div className="portal-demo-tiles demo-animated-tiles">
                {t.demos.map((card) => (
                  <Link key={card.href} href={card.href} className="pane portal-demo-tile">
                    <div
                      className="portal-demo-photo"
                      style={{ backgroundImage: `url(${PHOTOS[card.href]})` }}
                      aria-hidden
                    />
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

              <div className="demo-product-foot">
                <Link href="/pricing#custom-requests" className="demo-product-pricing">
                  {d.seePricing}
                </Link>
              </div>
            </section>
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
