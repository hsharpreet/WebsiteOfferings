"use client";

import { useMemo } from "react";
import { BookingProvider } from "@/components/booking/BookingContext";
import { useLocale } from "@/lib/i18n/context";
import { demoHasLocale, localizeDemo } from "@/lib/i18n/demo";
import { Hero } from "@/components/site/Hero";
import { MobileBookBar } from "@/components/site/MobileBookBar";
import { BarberPoleProgress } from "@/components/site/motion";
import { About, ContactBand, Faq, Footer, Reviews, Services, Team, Visit } from "@/components/site/Sections";
import { SignatureReveal } from "@/components/site/SignatureReveal";
import { ParallaxDivider } from "@/components/site/ParallaxDivider";
import { SiteHeader } from "@/components/site/SiteHeader";
import { DemoPortalTop } from "@/components/site/DemoPortalTop";
import { SimpleSitePage } from "@/components/site/SimpleSitePage";
import type { TenantSite } from "@/lib/site/types";

const KIND_THEME: Partial<Record<TenantSite["kind"], string>> = {
  dental: "theme-dental",
  nail_studio: "theme-nail",
  auto_detailing: "theme-auto",
  real_estate: "theme-realty",
};

/**
 * The whole one-page tenant site. Section order follows docs/10-design-direction.md.
 * Gallery is skipped until the tenant has photos (none in the demo).
 * The outer div applies per-kind CSS variable overrides so accent colours cascade to
 * every child including position:fixed elements (backdrop, progress bar, booking sheet).
 */
export function TenantSitePage({ site }: { site: TenantSite }) {
  const { locale } = useLocale();
  const shown = useMemo(() => localizeDemo(site, locale), [site, locale]);
  const partial = !demoHasLocale(site.slug, locale);
  const themeClass = KIND_THEME[shown.kind] ?? "theme-barber";
  if (shown.simple) return <SimpleSitePage site={{ ...shown, simple: shown.simple }} />;
  return (
    <div className={`tenant-site-root ${themeClass}`}>
    <BookingProvider site={shown}>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" />
        <div className="glow glow-blue" />
      </div>
      <div className="grain" aria-hidden />
      {shown.isDemo && <DemoPortalTop partial={partial} />}
      <BarberPoleProgress />
      <SiteHeader site={shown} />

      <main id="top" className="relative z-10">
        <Hero site={shown} />
        <SignatureReveal site={shown} />
        <About site={shown} />
        <ParallaxDivider kind={shown.kind} />
        <Services site={shown} />
        <Team site={shown} />
        <Reviews site={shown} />
        <Visit site={shown} />
        <Faq site={shown} />
        <ContactBand site={shown} />
      </main>
      <div className="relative z-10">
        <Footer site={shown} />
      </div>
      <MobileBookBar site={shown} />
    </BookingProvider>
    </div>
  );
}
