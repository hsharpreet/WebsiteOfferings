import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SimpleSitePage } from "@/components/site/SimpleSitePage";
import { larkhillChiro } from "@/lib/demo/chiropractor";
import { larkhillChiroFr } from "@/lib/demo/chiropractor-fr";
import { LocaleProvider } from "@/lib/i18n/context";
import { portalCopy } from "@/lib/i18n/portal";
import { getSite, listDemoSlugs } from "@/lib/site/get-site";
import type { SimpleLook, TenantSite } from "@/lib/site/types";

// React 19's createElement types reject `null` props when `children` is required.
// The cast lets the child stay an argument, which react/no-children-prop requires.
const Provider = LocaleProvider as React.ComponentType<{ children?: React.ReactNode }>;
const render = (node: React.ReactElement) =>
  renderToStaticMarkup(React.createElement(Provider, null, node));

function asSimple(site: TenantSite): TenantSite & { simple: SimpleLook } {
  if (!site.simple) throw new Error(`${site.slug} has no simple look`);
  return { ...site, isDemo: false, simple: site.simple };
}

describe("chiropractor demo (WEB-106)", () => {
  it("is registered at /s/<slug> in English and French", async () => {
    expect(listDemoSlugs()).toEqual(expect.arrayContaining(["larkhill-chiro", "larkhill-chiro-fr"]));
    expect((await getSite("larkhill-chiro"))?.name).toBe("Larkhill Chiropractic Clinic");
    expect((await getSite("larkhill-chiro-fr"))?.simple?.lang).toBe("fr");
  });

  it("is a bookable demo in the Alberta time zone with a fictional phone", () => {
    for (const s of [larkhillChiro, larkhillChiroFr]) {
      expect(s.isDemo).toBe(true);
      expect(s.timezone).toBe("America/Edmonton");
      expect(s.simple?.booking).toBe(true);
      expect(s.content.contact.phone).toMatch(/555-01\d\d/);
      expect(s.content.contact.address).toMatch(/, AB$/);
    }
  });

  it("has realistic prices, and new vs returning patient as the only visit reason", () => {
    expect(larkhillChiro.services.map((s) => s.id)).toEqual(
      expect.arrayContaining(["new-patient", "returning"]),
    );
    for (const s of larkhillChiro.services) {
      expect(s.durationMin).toBeGreaterThanOrEqual(20);
      expect(s.priceCents).toBeGreaterThanOrEqual(6000);
      expect(s.priceCents).toBeLessThanOrEqual(15000);
      expect(`${s.name} ${s.blurb}`).toMatch(/new patient|returning patient/i);
    }
    // No health questions anywhere in the site text.
    const text = JSON.stringify(larkhillChiro).toLowerCase();
    for (const word of ["symptom", "medication", "diagnos", "pain level", "health history"]) {
      expect(text).not.toContain(word);
    }
  });

  it("French twin keeps the same ids, prices and hours, and links back to English", () => {
    expect(larkhillChiroFr.services.map((s) => [s.id, s.priceCents, s.durationMin])).toEqual(
      larkhillChiro.services.map((s) => [s.id, s.priceCents, s.durationMin]),
    );
    expect(larkhillChiroFr.hours).toEqual(larkhillChiro.hours);
    expect(larkhillChiroFr.simple?.altLangHref).toBe("/s/larkhill-chiro");
    expect(larkhillChiro.simple?.altLangHref).toBe("/s/larkhill-chiro-fr");
    for (const st of larkhillChiroFr.staff) {
      for (const id of st.serviceIds) {
        expect(larkhillChiroFr.services.some((s) => s.id === id)).toBe(true);
      }
    }
  });

  it("renders the page in both languages", () => {
    const en = render(React.createElement(SimpleSitePage, { site: asSimple(larkhillChiro) }));
    expect(en).toContain("Chiropractic care that gets you moving.");
    expect(en).toContain("Dr. Amara");
    const fr = render(React.createElement(SimpleSitePage, { site: asSimple(larkhillChiroFr) }));
    expect(fr).toContain("Des soins chiropratiques pour bouger librement.");
    expect(fr).toContain("Dre Amara");
  });

  it("has a /demos card in EN, FR and ES", () => {
    for (const locale of ["en", "fr", "es"] as const) {
      const card = portalCopy[locale].demos.find((d) => d.href === "/s/larkhill-chiro");
      expect(card, locale).toBeDefined();
      expect(card!.name.length).toBeGreaterThan(0);
      expect(card!.desc.length).toBeGreaterThan(0);
    }
    expect(portalCopy.fr.demos.find((d) => d.href === "/s/larkhill-chiro")!.badge).toBe("Chiropratique");
    expect(portalCopy.es.demos.find((d) => d.href === "/s/larkhill-chiro")!.badge).toBe("Quiropráctica");
  });
});
