"use client";

import Link from "next/link";
import { SampleCall } from "@/components/after-hours/SampleCall";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { useOfferNow } from "@/components/portal/use-offer-now";
import { useLocale, usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import { demosP10Copy } from "@/lib/i18n/demos-p10";
import { christmasPromoVisible, PROMO_CODES, quoteProducts, type ProductId } from "@/lib/pricing";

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

/** The example behind each of the two website-style product tiles (all fictional shops). */
const EXAMPLES = {
  website: {
    href: "/s/paws-pantry",
    name: "Paws & Pantry Pet Supply",
    location: "Calgary, AB",
    art: "/portal/paws-pantry.svg",
    badgeClass: "portal-demo-badge",
    frHref: "/s/paws-pantry-fr",
  },
  booking: {
    // P17: the booking-system example is the booking page itself (/book/royal-fades), pictured by that page,
    // not the Royal Fades website (/s/royal-fades), which is a Custom Website + Booking example.
    href: "/book/royal-fades",
    name: "Royal Fades Barbershop",
    location: "Calgary, AB",
    art: "/portal/book-royal-fades.svg",
    badgeClass: "portal-demo-badge portal-demo-badge-teal",
    frHref: undefined as string | undefined,
  },
  combo: {
    href: "/s/stillwater",
    name: "Stillwater Massage Studio",
    location: "Calgary, AB",
    art: "/portal/stillwater.svg",
    badgeClass: "portal-demo-badge portal-demo-badge-teal",
  },
} as const;

/** Regular price struck through with the code price beside it (same style as /pricing). */
function Was({ regular, payable, suffix = "", label }: { regular: number; payable: number; suffix?: string; label: string }) {
  const p = usePagesCopy();
  const $ = p.price;
  if (payable >= regular) return <span>{$(regular)}{suffix}</span>;
  return (
    <>
      <s className="portal-price-was"><span className="sr-only">{label} </span>{$(regular)}{suffix}</s>{" "}
      <span className="deal-now">{$(payable)}{suffix}</span>
    </>
  );
}

/**
 * /demos (P10): three equal product tiles (Custom Website, Booking system, Custom AI Receptionist),
 * then the Combo section with its price build, then the Custom design add-on (no price: quoted on request).
 * Each product shows its price next to its name (CHRISTMAS50 price, regular struck through).
 */
export function DemosView({ now }: { now?: number }) {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const { locale } = useLocale();
  const d = p.demos;
  const x = demosP10Copy[locale];
  const $ = p.price;
  const promoOn = christmasPromoVisible(useOfferNow(now));
  const off = promoOn ? 50 : 0;
  const code = promoOn ? PROMO_CODES.monthly : "";
  const regularLabel = p.pricing.regular;

  const one = (id: ProductId) => {
    const line = quoteProducts([id], off).lines[0];
    return line;
  };
  const web = one("website");
  const book = one("booking");
  const ai = one("ai");
  const combo = quoteProducts(["website", "booking"], off);
  const comboRegular = quoteProducts(["website", "booking"], 0);

  const priceBlock = (line: ReturnType<typeof one>) => (
    <p className="demo-price" data-demo-price>
      <span className="demo-price-row">
        <Was regular={line.setupRegular} payable={line.setupPayable} label={regularLabel} /> <span className="demo-price-unit">setup</span>
      </span>
      <span className="demo-price-row">
        <Was regular={line.monthlyRegular} payable={line.monthlyPayable} suffix={p.perMonth} label={regularLabel} />
      </span>
      <span className="demo-price-build">
        {x.build($(line.setupPayable), $(line.monthlyPayable))}
        {promoOn && <> · {x.codeNote(code)}</>}
      </span>
    </p>
  );

  const exampleTile = (ex: { href: string; name: string; location: string; art: string; badgeClass: string }, badge: string, desc: string) => (
    <Link href={ex.href} className="pane portal-demo-tile demo-tile-whole">
      <div className="portal-demo-photo" style={{ backgroundImage: `url(${ex.art})` }} aria-hidden />
      <div className="portal-demo-tile-body">
        <div className={ex.badgeClass}>{badge}</div>
        <p className="portal-demo-name">{ex.name}</p>
        <p className="portal-demo-location">{ex.location}</p>
        <p className="portal-demo-desc">{desc}</p>
        <span className="portal-demo-link">{d.open} →</span>
      </div>
    </Link>
  );

  return (
    <PortalShell>
      <PageIntro title={d.title} lead={d.lead} />

      <section className="portal-section demo-page">
        <div className="demo-board">
          {/* Three equal product tiles */}
          <div className="demo-trio">
            <section id="website" className="demo-product demo-product-website" aria-labelledby="demo-heading-website">
              <div className="demo-product-head">
                <span className="demo-product-tag">{x.products.website.tag}</span>
                <h2 id="demo-heading-website" className="demo-group-title">{x.products.website.name}</h2>
                {priceBlock(web)}
                <p className="demo-group-lead">{d.rows[0].means}</p>
              </div>
              <div className="demo-tile-stack">
                {exampleTile(EXAMPLES.website, x.products.website.tileBadge, x.products.website.tileDesc)}
                <Link href={EXAMPLES.website.frHref} className="demo-lang-tile" lang="fr">
                  <span className="demo-lang-badge" aria-hidden>FR</span> {d.frVersion} →
                </Link>
              </div>
              <div className="demo-product-details">
                <p className="demo-cat-may">{d.mayInclude}</p>
                <ul className="portal-list portal-list-yes">
                  {d.rows[0].may.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="demo-product-foot">
                <Link href="/pricing#plan-basic" className="demo-product-pricing">{d.seePricing}</Link>
              </div>
            </section>

            <section id="booking" className="demo-product demo-product-booking" aria-labelledby="demo-heading-booking">
              <div className="demo-product-head">
                <span className="demo-product-tag">{x.products.booking.tag}</span>
                <h2 id="demo-heading-booking" className="demo-group-title">{x.products.booking.name}</h2>
                {priceBlock(book)}
                <p className="demo-group-lead">{x.products.booking.means}</p>
              </div>
              <div className="demo-tile-stack">
                {exampleTile(EXAMPLES.booking, x.products.booking.tileBadge, x.products.booking.tileDesc)}
              </div>
              <div className="demo-product-details">
                <p className="demo-cat-may">{d.mayInclude}</p>
                <ul className="portal-list portal-list-yes">
                  {x.products.booking.may.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="demo-product-foot">
                <Link href="/pricing#plan-booking" className="demo-product-pricing">{d.seePricing}</Link>
              </div>
            </section>

            <section id="ai" className="demo-product demo-product-ai" aria-labelledby="demo-heading-ai">
              <div className="demo-product-head">
                <span className="demo-product-tag">{x.products.ai.tag}</span>
                <h2 id="demo-heading-ai" className="demo-group-title">{x.products.ai.name}</h2>
                {priceBlock(ai)}
                <p className="demo-group-lead">{x.products.ai.means}</p>
              </div>
              <div className="demo-tile-stack">
                {/* The /ai-receptionist sample call, smaller; plays by default, a still frame with reduced motion. */}
                <div className="ah-night demo-ai-call">
                  <SampleCall />
                </div>
              </div>
              <div className="demo-product-details">
                <p className="demo-cat-may">{d.mayInclude}</p>
                <ul className="portal-list portal-list-yes">
                  {x.products.ai.may.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
              <div className="demo-product-foot demo-foot-links">
                <Link href="/ai-receptionist" className="demo-product-pricing">{x.products.ai.openCta}</Link>
                <Link href="/demo-shop" className="demo-product-pricing">{x.products.ai.liveCta}</Link>
                <Link href="/pricing#plan-ai" className="demo-product-pricing">{d.seePricing}</Link>
              </div>
            </section>
          </div>

          {/* Combo: Custom Website + Booking */}
          <section id="combo" className="demo-product demo-product-combo" aria-labelledby="demo-heading-combo">
            <div className="demo-product-head">
              <span className="demo-product-tag">{x.combo.tag}</span>
              <h2 id="demo-heading-combo" className="demo-group-title">{x.combo.name}</h2>
              <p className="demo-group-lead">{x.combo.lead}</p>
            </div>
            <div className="demo-combo-grid">
              <div className="demo-combo-info">
                <p className="demo-cat-may">{d.mayInclude}</p>
                <ul className="portal-list portal-list-yes">
                  {d.rows[1].may.map((item) => <li key={item}>{item}</li>)}
                </ul>
                <div className="demo-combo-build" data-combo-build>
                  <p className="demo-cat-may">{x.combo.buildTitle}</p>
                  <p className="demo-combo-line">
                    {x.combo.setup}: {x.combo.sum($(combo.lines[0].setupAfterCode), $(combo.lines[1].setupAfterCode))} {x.combo.minus(combo.bundleOffPercent)} ={" "}
                    <strong><Was regular={comboRegular.setupRegular} payable={combo.setupPayable} label={regularLabel} /></strong>
                  </p>
                  <p className="demo-combo-line">
                    {x.combo.monthly}: {x.combo.sum(`${$(combo.lines[0].monthlyAfterCode)}${p.perMonth}`, `${$(combo.lines[1].monthlyAfterCode)}${p.perMonth}`)} {x.combo.minus(combo.bundleOffPercent)} ={" "}
                    <strong><Was regular={comboRegular.monthlyRegular} payable={combo.monthlyPayable} suffix={p.perMonth} label={regularLabel} /></strong>
                  </p>
                  <p className="demo-price-build">
                    {x.build($(combo.setupPayable), $(combo.monthlyPayable))}
                    {promoOn && <> · {x.codeNote(code)}</>}
                  </p>
                </div>
              </div>
              <div className="demo-combo-example">
                <p className="demo-cat-may">{x.combo.exampleTitle}</p>
                {exampleTile(EXAMPLES.combo, d.coreTiles.booking.badge, d.coreTiles.booking.desc)}
              </div>
            </div>
            <div className="demo-product-foot">
              <Link href="/pricing#plan-booking" className="demo-product-pricing">{d.seePricing}</Link>
            </div>
          </section>

          {/* Custom design add-on: animated websites, no price (quoted on request) */}
          <section id="animated" className="demo-product demo-product-anim" aria-labelledby="demo-heading-animated">
            <div className="demo-product-head">
              <div className="demo-product-head-meta">
                <span className="demo-product-tag">{d.productTags.animated}</span>
                <span className="demo-group-price">{x.design.quoted}</span>
              </div>
              <h2 id="demo-heading-animated" className="demo-group-title">{d.animTitle}</h2>
              <p className="demo-group-lead">{x.design.lead}</p>
            </div>

            <div className="portal-demo-tiles demo-animated-tiles">
              {t.demos.map((card) => (
                <Link key={card.href} href={card.href} className="pane portal-demo-tile demo-tile-whole">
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
          </section>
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
