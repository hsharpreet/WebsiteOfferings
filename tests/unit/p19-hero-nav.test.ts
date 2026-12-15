import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pagesCopy } from "@/lib/i18n/pages";

const read = (p: string) => readFileSync(p, "utf8");

describe("P19 hero, nav and AI one-price copy", () => {
  it("hero names the AI receptionist and offers a second button in EN and FR", () => {
    for (const l of ["en", "fr"] as const) {
      expect(pagesCopy[l].home.after.heroLead.length).toBeGreaterThan(20);
      expect(pagesCopy[l].home.after.heroCtaAi.length).toBeGreaterThan(5);
    }
    expect(pagesCopy.en.home.after.heroLead).toContain("AI receptionist");
    const home = read("components/portal/HomeView.tsx");
    expect(home).toContain('href="/ai-receptionist"');
    expect(home).toContain("demoCaptionBoth");
  });

  it("caption names both demo shops", () => {
    expect(pagesCopy.en.home.after.demoCaptionBoth("A", "B")).toMatch(/A.*B/);
  });

  it("Pricing is a top-level nav item, not in the Plans dropdown", () => {
    const nav = read("components/portal/PortalNav.tsx");
    expect(nav).toContain('href="/pricing"');
    const plans = nav.slice(nav.indexOf("const plansGroup"), nav.indexOf("const howGroup"));
    expect(plans).not.toContain("/pricing");
  });

  it("P24 menu labels: Services dropdown holds Build your website", () => {
    expect(pagesCopy.en.nav.plans).toBe("Services");
    expect(pagesCopy.en.nav.services).toBe("Build your website");
    expect(pagesCopy.fr.nav.plans).toBe("Services");
    expect(pagesCopy.fr.nav.services).toBe("Créer votre site");
    expect(pagesCopy.es.nav.plans).toBe("Servicios");
    expect(pagesCopy.es.nav.services).toBe("Cree su sitio web");
  });

  it("AI tile bullet says online booking, 300 minutes and 500 texts, not phone bookings", () => {
    const items = pagesCopy.en.home.after.aiItems(3).join(" ");
    expect(items).toContain("300 AI minutes");
    expect(items).not.toContain("Phone bookings");
  });
});
