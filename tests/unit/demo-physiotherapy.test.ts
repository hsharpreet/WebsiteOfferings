import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { SimpleSitePage } from "@/components/site/SimpleSitePage";
import { ridgewayPhysio } from "@/lib/demo/physiotherapy";
import { ridgewayPhysioFr } from "@/lib/demo/physiotherapy-fr";
import { LocaleProvider } from "@/lib/i18n/context";
import { portalCopy } from "@/lib/i18n/portal";
import { getSite, listDemoSlugs } from "@/lib/site/get-site";
import type { SimpleLook, TenantSite } from "@/lib/site/types";

const render = (node: React.ReactElement) =>
  renderToStaticMarkup(React.createElement(LocaleProvider, null, node));

function asSimple(site: TenantSite): TenantSite & { simple: SimpleLook } {
  if (!site.simple) throw new Error(`${site.slug} has no simple look`);
  return { ...site, isDemo: false, simple: site.simple };
}

describe("physiotherapy demo (WEB-107)", () => {
  it("is registered at /s/<slug> in English and French", async () => {
    expect(listDemoSlugs()).toEqual(expect.arrayContaining(["ridgeway-physio", "ridgeway-physio-fr"]));
    expect((await getSite("ridgeway-physio"))?.name).toBe("Ridgeway Physiotherapy");
    expect((await getSite("ridgeway-physio-fr"))?.simple?.lang).toBe("fr");
  });

  it("is a bookable demo in the Alberta time zone with a fictional phone", () => {
    for (const s of [ridgewayPhysio, ridgewayPhysioFr]) {
      expect(s.isDemo).toBe(true);
      expect(s.timezone).toBe("America/Edmonton");
      expect(s.simple?.booking).toBe(true);
      expect(s.content.contact.phone).toMatch(/555-01\d\d/);
      expect(s.content.contact.address).toMatch(/, AB$/);
    }
  });

  it("has realistic prices, and assessment vs follow-up as the only visit reason", () => {
    expect(ridgewayPhysio.services.map((s) => s.id)).toEqual(
      expect.arrayContaining(["initial-assessment", "follow-up"]),
    );
    for (const s of ridgewayPhysio.services) {
      expect(s.durationMin).toBeGreaterThanOrEqual(30);
      expect(s.priceCents).toBeGreaterThanOrEqual(8000);
      expect(s.priceCents).toBeLessThanOrEqual(15000);
      expect(`${s.name} ${s.blurb}`).toMatch(/assessment|follow-up/i);
    }
    // No health questions anywhere in the site text.
    const text = JSON.stringify(ridgewayPhysio).toLowerCase();
    for (const word of ["symptom", "medication", "diagnos", "pain level", "health history"]) {
      expect(text).not.toContain(word);
    }
  });

  it("mentions direct billing in the FAQ in both languages", () => {
    expect(JSON.stringify(ridgewayPhysio.content.faq)).toMatch(/direct bill/i);
    expect(JSON.stringify(ridgewayPhysioFr.content.faq)).toMatch(/facturation directe|directement/i);
  });

  it("French twin keeps the same ids, prices and hours, and links back to English", () => {
    expect(ridgewayPhysioFr.services.map((s) => [s.id, s.priceCents, s.durationMin])).toEqual(
      ridgewayPhysio.services.map((s) => [s.id, s.priceCents, s.durationMin]),
    );
    expect(ridgewayPhysioFr.hours).toEqual(ridgewayPhysio.hours);
    expect(ridgewayPhysioFr.simple?.altLangHref).toBe("/s/ridgeway-physio");
    expect(ridgewayPhysio.simple?.altLangHref).toBe("/s/ridgeway-physio-fr");
    for (const st of ridgewayPhysioFr.staff) {
      for (const id of st.serviceIds) {
        expect(ridgewayPhysioFr.services.some((s) => s.id === id)).toBe(true);
      }
    }
  });

  it("renders the page in both languages", () => {
    const en = render(React.createElement(SimpleSitePage, { site: asSimple(ridgewayPhysio) }));
    expect(en).toContain("Physiotherapy that gets you back to it.");
    expect(en).toContain("Priya");
    const fr = render(React.createElement(SimpleSitePage, { site: asSimple(ridgewayPhysioFr) }));
    expect(fr).toContain("De la physiothérapie pour reprendre vos activités.");
    expect(fr).toContain("Physiothérapeute");
  });

  it("has a /demos card in EN, FR and ES", () => {
    for (const locale of ["en", "fr", "es"] as const) {
      const card = portalCopy[locale].demos.find((d) => d.href === "/s/ridgeway-physio");
      expect(card, locale).toBeDefined();
      expect(card!.name.length).toBeGreaterThan(0);
      expect(card!.desc.length).toBeGreaterThan(0);
    }
    expect(portalCopy.fr.demos.find((d) => d.href === "/s/ridgeway-physio")!.badge).toBe("Physiothérapie");
    expect(portalCopy.es.demos.find((d) => d.href === "/s/ridgeway-physio")!.badge).toBe("Fisioterapia");
  });
});
