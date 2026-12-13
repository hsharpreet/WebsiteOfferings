// WEB-039: the three order tiles must quote exactly what lib/pricing.ts says.
// These mirror the plan/add-on selections StepPlanAndType writes via set() (IntakeForm.tsx).
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { AI_TILE, PRICING, AI_RECEPTIONIST as AI, computeQuote, launchPrice } from "@/lib/pricing";
import { intakeCopy } from "@/lib/i18n/intake";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { supportCopy } from "@/lib/i18n/support";

const NOW = Date.UTC(2026, 10, 23);
const q = (plan: "website_basic" | "website" | "ai_only", addons: string[] = [], code = "") =>
  computeQuote({ plan, addons, delivery: "standard", code, now: NOW });

describe("order tiles quote (WEB-039)", () => {
  it("AI tile is $2,000 setup + $450/mo with 500 texts", () => {
    expect(AI_TILE).toMatchObject({ setup: 2000, monthly: 450, texts: 500 });
    const quote = q("ai_only");
    expect(quote.dueNowRegular).toBe(2000);
    expect(quote.monthlyRegular).toBe(450);
    expect(quote.textsMonthly).toBe(500);
    expect(quote.todayPayable).toBe(2450); // setup + first month
  });

  it("AI tile ignores a stray ai_booking add-on (no double charge)", () => {
    expect(q("ai_only", ["ai_booking"]).monthlyRegular).toBe(450);
    expect(q("ai_only", ["ai_booking"]).dueNowRegular).toBe(2000);
  });

  it("Website tile is $400 then $40/mo; Website + Booking is $800 then $90/mo at list", () => {
    expect(q("website_basic")).toMatchObject({ dueNowRegular: PRICING.basicSetupRegular, monthlyRegular: PRICING.basicMonthlyRegular });
    expect(q("website")).toMatchObject({ dueNowRegular: PRICING.setupRegular, monthlyRegular: PRICING.monthlyRegular });
    expect([PRICING.basicSetupRegular, PRICING.basicMonthlyRegular, PRICING.setupRegular, PRICING.monthlyRegular]).toEqual([400, 40, 800, 90]);
  });

  it("AI add-on on a website uses the bundle setup and monthly", () => {
    const basic = q("website_basic", ["ai_receptionist"]);
    expect(basic.dueNowRegular).toBe(400 + 2000);
    expect(basic.monthlyRegular).toBe(40 + 450);
    const booking = q("website", ["ai_receptionist"]);
    expect(booking.dueNowRegular).toBe(800 + 2000);
    expect(booking.monthlyRegular).toBe(90 + 450);
  });

  it("Premium has no price: the add-on is ignored", () => {
    const plain = q("ai_only", [], "CHRISTMAS");
    const prem = q("ai_only", ["ai_premium"], "CHRISTMAS");
    expect(prem.monthlyPayable).toBe(plain.monthlyPayable);
    expect(prem.todayPayable).toBe(plain.todayPayable);
  });

  it("CHRISTMAS: every tile is 60% off setup and monthly, prepaid 12 months", () => {
    for (const plan of ["website_basic", "website", "ai_only"] as const) {
      const r = q(plan);
      const c = q(plan, [], "christmas");
      expect(c.codeApplied).toBe(true);
      // Website + Booking is a two-product bundle: 10% off after the code.
      const bundleFactor = plan === "website" ? 0.9 : 1;
      expect(c.dueNowPayable).toBeCloseTo(launchPrice(r.dueNowRegular) * bundleFactor, 0);
      expect(c.prepaidMonths).toBe(12);
      expect(c.monthlyLater).toBeCloseTo(r.monthlyRegular * bundleFactor, 2);
    }
  });

  it("team members only count on the Online Booking tile; clamped for abuse", () => {
    expect(q("website_basic").teamMembers).toBe(0);
    expect(q("ai_only").teamMembers).toBe(0);
    const many = computeQuote({ plan: "website", addons: [], delivery: "standard", code: "", teamMembers: 9999, now: NOW });
    expect(many.teamMembers).toBeLessThanOrEqual(20);
    expect(computeQuote({ plan: "website", addons: [], delivery: "standard", code: "", teamMembers: -3, now: NOW }).teamMembers).toBe(0);
  });

  it("the retired 'animated' add-on is not offered on the AI tile", () => {
    expect(q("ai_only", ["animated"]).monthlyRegular).toBe(450);
  });
});

describe("order copy (WEB-039)", () => {
  const visible = (o: unknown): string[] =>
    typeof o === "string" ? [o] : Array.isArray(o) ? o.flatMap(visible) : o && typeof o === "object" ? Object.values(o).flatMap(visible) : [];
  for (const locale of ["en", "fr", "es"] as const) {
    it(`${locale}: no 'SMS' or 'heavy graphics' in step 2 strings, custom box present`, () => {
      const c = intakeCopy[locale];
      const text = visible(c.s2).join("\n");
      expect(text).not.toMatch(/\bSMS\b/i);
      expect(text).not.toMatch(/heavy graphics/i);
      expect(c.s2.customLabel.length).toBeGreaterThan(0);
      expect(c.s2.customPh.length).toBeGreaterThan(0);
      expect(c.s2.included.length).toBeGreaterThan(0);
      expect(c.s2.hideDetails.length).toBeGreaterThan(0);
      expect(c.s2.seeDemos.length).toBeGreaterThan(0);
      expect(c.s2.tileBarLabel("Website").length).toBeGreaterThan(0);
      expect(c.s1.businessName.length).toBeGreaterThan(0);
      expect(c.s2.addPriority.length).toBeGreaterThan(0);
      expect(c.s2.addDomain).toMatch(/from \$5\/mo|à partir de 5 \$\/mois|desde \$5\/mes/);
      expect(c.s2.addDomainBody.length).toBeGreaterThan(0);
      expect(c.s2.aiCustomNote.length).toBeGreaterThan(0);
      expect(c.s2.aiCustomLink.length).toBeGreaterThan(0);
      expect(c.s4.priorityBody).not.toMatch(/CHRISTMAS/i);
      expect(c.s4.logoAds).toMatch(/from \$49|à partir de 49 \$|desde \$49/);
    });
  }

  it("WEB-063: removes 24/7, day-and-night and evenings-and-weekends copy across EN/FR/ES, and removes Premium AI checkbox", () => {
    const banned = /24\/7|24\s*h\s*(?:\/|sur)\s*24|24 heures sur 24|24 hours a day|24 horas|day and night|day or night|jour et nuit|día y noche|de día o de noche|evenings and weekends|soir et la fin de semaine|noches y los fines de semana/i;
    for (const locale of ["en", "fr", "es"] as const) {
      const combined = [
        ...visible(intakeCopy[locale]),
        ...visible(pagesCopy[locale]),
        ...visible(pricingTableCopy[locale]),
        ...visible(supportCopy[locale]),
      ].join("\n");
      expect(combined, `banned wording in ${locale}`).not.toMatch(banned);
    }
    const intakeSrc = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
    expect(intakeSrc).not.toContain("t.addPremium");
    expect(intakeSrc).toContain('a !== "ai_premium"');
  });

  it("WEB-074: tile links sit outside .cfg-tile in a reserved .cfg-bar-slot under each tile", () => {
    const intakeSrc = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
    const tileIdx = intakeSrc.indexOf('className={`pane cfg-tile');
    const bodyBtnEnd = intakeSrc.indexOf("</button>", tileIdx);
    const barSlotIdx = intakeSrc.indexOf('className="cfg-bar-slot"');
    const detailsSlotIdx = intakeSrc.indexOf('className="cfg-details-slot"');
    expect(tileIdx).toBeGreaterThan(-1);
    expect(barSlotIdx).toBeGreaterThan(bodyBtnEnd);
    expect(detailsSlotIdx).toBeGreaterThan(barSlotIdx);
    expect(intakeSrc).toContain('demoHref="/demos#website"');
    expect(intakeSrc).toContain('demoHref="/demos#booking"');
    expect(intakeSrc).toContain('demoHref="/demos#ai"');
  });
});
