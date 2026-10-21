import Link from "next/link";
import { BookingProvider } from "@/components/booking/BookingContext";
import { Hero } from "@/components/site/Hero";
import { MobileBookBar } from "@/components/site/MobileBookBar";
import { BarberPoleProgress } from "@/components/site/motion";
import { About, Faq, Footer, Reviews, Services, Team, Visit } from "@/components/site/Sections";
import { SignatureReveal } from "@/components/site/SignatureReveal";
import { ParallaxDivider } from "@/components/site/ParallaxDivider";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { TenantSite } from "@/lib/site/types";

const KIND_THEME: Partial<Record<TenantSite["kind"], string>> = {
  dental: "theme-dental",
  nail_studio: "theme-nail",
  auto_detailing: "theme-auto",
};

/**
 * The whole one-page tenant site. Section order follows docs/10-design-direction.md.
 * Gallery is skipped until the tenant has photos (none in the demo).
 * The outer div applies per-kind CSS variable overrides so accent colours cascade to
 * every child including position:fixed elements (backdrop, progress bar, booking sheet).
 */
export function TenantSitePage({ site }: { site: TenantSite }) {
  const themeClass = KIND_THEME[site.kind] ?? "";
  return (
    <div className={themeClass}>
    <BookingProvider site={site}>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" />
        <div className="glow glow-blue" />
      </div>
      <div className="grain" aria-hidden />
      <BarberPoleProgress />
      <SiteHeader site={site} />

      <main id="top" className="relative z-10">
        {site.isDemo && (
          <div className="demo-banner">
            <span>Demo site — names, prices and reviews are samples.</span>
            <Link href="/request" className="demo-banner-cta">
              Want one like this? →
            </Link>
          </div>
        )}
        <Hero site={site} />
        <SignatureReveal site={site} />
        <About site={site} />
        <ParallaxDivider kind={site.kind} />
        <Services site={site} />
        <Team site={site} />
        <Reviews site={site} />
        <Visit site={site} />
        <Faq site={site} />
      </main>
      <div className="relative z-10">
        <Footer site={site} />
      </div>
      <MobileBookBar site={site} />
    </BookingProvider>
    </div>
  );
}
