import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { intakeCopy } from "@/lib/i18n/intake";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { PROMO_CODES } from "@/lib/pricing";

const read = (p: string) => readFileSync(p, "utf8");
const LOCALES = ["en", "fr", "es"] as const;

describe("P9 step 0: order page leftovers", () => {
  it("step 1 intro says the monthly code is already applied and points to the prepaid-year switch (EN/FR/ES)", () => {
    for (const l of LOCALES) {
      const t = (intakeCopy[l] as unknown as { step1?: { lead: string; leadRegular: string } }).step1 ?? findStep1(intakeCopy[l]);
      expect(t.lead).toContain(PROMO_CODES.monthly);
      expect(t.lead).toContain(PROMO_CODES.prepaid);
      expect(t.lead).not.toMatch(/Pay step|étape du paiement|paso de pago/);
      expect(t.leadRegular).not.toMatch(/CHRISTMAS/);
      expect(t.leadRegular).not.toContain(PROMO_CODES.monthly);
    }
  });

  it("order tiles no longer carry the Year 2 line; applied box is green", () => {
    const form = read("components/intake/IntakeForm.tsx");
    expect(form).not.toContain("t.laterCode(");
    const css = read("app/globals.css");
    const rule = css.match(/\.cfg-code-box \{[^}]*\}/)?.[0] ?? "";
    expect(rule).toContain("22, 163, 74");
    expect(rule).not.toContain("--deal");
  });
});

describe("P9 step 2: homepage", () => {
  const home = read("components/portal/HomeView.tsx");

  it("puts the from-price line above the hero button and drops it from the offer band", () => {
    const from = home.indexOf("data-home-from");
    const cta = home.indexOf("{a.heroCta}");
    expect(from).toBeGreaterThan(-1);
    expect(from).toBeLessThan(cta);
    expect(home.match(/h\.offer\.teaser\(from\)/g)).toHaveLength(1);
  });

  it("removes the Stillwater section and the Year 2 / Google-icon perk (EN/FR/ES)", () => {
    expect(home).not.toMatch(/\/s\/stillwater|Stillwater Massage/);
    for (const l of LOCALES) {
      const perks = pagesCopy[l].home.offer.perks;
      expect(perks.some((p) => p.kind === "star")).toBe(false);
      expect(JSON.stringify(perks)).not.toMatch(/30\s?%/);
    }
  });

  it("shows regular struck through, then the CHRISTMAS50 price with the code, only while the promo is live", () => {
    expect(home).toContain("promoOn && (");
    expect(home).toContain("<s className=\"ah-was\">");
    expect(home).toContain("withCode(PROMO_CODES.monthly)");
    expect(pricingTableCopy.en.withCode("CHRISTMAS50")).toBe("with CHRISTMAS50");
    expect(pricingTableCopy.fr.withCode("CHRISTMAS50")).toBe("avec CHRISTMAS50");
  });
});

function findStep1(copy: unknown): { lead: string; leadRegular: string } {
  const walk = (o: unknown): { lead: string; leadRegular: string } | null => {
    if (!o || typeof o !== "object") return null;
    const r = o as Record<string, unknown>;
    if (typeof r.lead === "string" && typeof r.leadRegular === "string") return r as { lead: string; leadRegular: string };
    for (const v of Object.values(r)) {
      const f = walk(v);
      if (f) return f;
    }
    return null;
  };
  const found = walk(copy);
  if (!found) throw new Error("step 1 copy not found");
  return found;
}
