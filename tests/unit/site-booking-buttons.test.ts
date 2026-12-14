import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BookingProvider } from "@/components/booking/BookingContext";
import { MobileBookBar } from "@/components/site/MobileBookBar";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SimpleSitePage } from "@/components/site/SimpleSitePage";
import { royalFades } from "@/lib/clients/royal-fades";
import { northline } from "@/lib/demo/northline";
import { stillwater } from "@/lib/demo/stillwater";
import { LocaleProvider } from "@/lib/i18n/context";
import type { TenantSite } from "@/lib/site/types";

const CAL_URL = "https://cal.com/royal-fades/fresh-fade";

function render(node: React.ReactElement): string {
  return renderToStaticMarkup(React.createElement(LocaleProvider, null, node));
}

describe("SiteHeader and MobileBookBar bookingUrl rendering (WEB-085 step 14)", () => {
  it("renders external Cal.com link with target=_blank and rel=noopener when bookingUrl is set", () => {
    const site: TenantSite = { ...royalFades, isDemo: false, bookingUrl: CAL_URL };
    const headerHtml = render(React.createElement(SiteHeader, { site }));
    const mobileHtml = render(React.createElement(MobileBookBar, { site }));

    for (const html of [headerHtml, mobileHtml]) {
      expect(html).toContain(`href="${CAL_URL}"`);
      expect(html).toContain('target="_blank"');
      expect(html).toContain('rel="noopener"');
      expect(html).toContain(">Book</a>");
      expect(html).not.toContain("<button");
    }
  });

  it("renders call (header) and call + directions (MobileBookBar) fallback when bookingUrl is absent on a client site", () => {
    const site: TenantSite = { ...royalFades, isDemo: false, bookingUrl: undefined, phoneE164: "+14035550199" };
    const headerHtml = render(React.createElement(SiteHeader, { site }));
    const mobileHtml = render(React.createElement(MobileBookBar, { site }));

    expect(headerHtml).toContain('href="tel:+14035550199"');
    expect(headerHtml).toContain(">Call</a>");
    expect(headerHtml).not.toContain("<button");

    expect(mobileHtml).toContain('href="tel:+14035550199"');
    expect(mobileHtml).toContain(">Call</a>");
    expect(mobileHtml).toContain('href="https://www.google.com/maps/dir/?api=1&amp;destination=');
    expect(mobileHtml).toContain('target="_blank"');
    expect(mobileHtml).toContain('rel="noopener"');
    expect(mobileHtml).toContain(">Directions</a>");
    expect(mobileHtml).not.toContain("<button");
  });

  it("keeps the interactive demo BookButton for demo sites without bookingUrl", () => {
    const Provider = BookingProvider as React.ComponentType<{ site: TenantSite; children?: React.ReactNode }>;
    const html = render(
      React.createElement(
        Provider,
        { site: northline },
        React.createElement(SiteHeader, { site: northline }),
        React.createElement(MobileBookBar, { site: northline }),
      ),
    );
    expect(html).toContain("<button");
    expect(html).toContain(">Book</button>");
    expect(html).toContain(`>${northline.content.hero.ctaLabel}</button>`);
  });

  it("wires bookingUrl in SimpleSitePage for simple-template booking clients and falls back when absent", () => {
    const simpleLook = stillwater.simple!;
    const simpleWithUrl = { ...stillwater, simple: simpleLook, isDemo: false, bookingUrl: CAL_URL };
    const withUrlHtml = render(React.createElement(SimpleSitePage, { site: simpleWithUrl }));
    expect(withUrlHtml).toContain(`href="${CAL_URL}"`);
    expect(withUrlHtml).toContain('target="_blank"');
    expect(withUrlHtml).toContain('rel="noopener"');
    expect(withUrlHtml).not.toContain("<button");

    const simpleNoUrl = { ...stillwater, simple: simpleLook, isDemo: false, bookingUrl: undefined };
    const noUrlHtml = render(React.createElement(SimpleSitePage, { site: simpleNoUrl }));
    expect(noUrlHtml).toContain('href="tel:+1');
    expect(noUrlHtml).toContain('href="https://www.google.com/maps/dir/?api=1&amp;destination=');
    expect(noUrlHtml).not.toContain("<button");
  });
});
