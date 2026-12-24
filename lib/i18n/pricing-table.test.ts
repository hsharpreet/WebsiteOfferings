import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { AI_RECEPTIONIST, AI_TILE, EXTRAS, launchPrice, PACKS, PRICING, PROMO_CODES, SMS_ALLOWANCE } from "@/lib/pricing";

const ROOT = process.cwd();
const LOCALES = ["en", "fr", "es"] as const;

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === ".next" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(name) && !/\.test\./.test(name)) out.push(p);
  }
  return out;
}
const rel = (p: string) => p.slice(ROOT.length + 1).replace(/\\/g, "/");
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

describe("PricingTable copy and numbers (WEB-049, Run 9b)", () => {
  it("has three plans, in order, with direct 'Start with this plan' CTAs in every language", () => {
    for (const l of LOCALES) {
      expect(pricingTableCopy[l].plans).toHaveLength(3);
      for (const plan of pricingTableCopy[l].plans) expect(plan.cta.length).toBeGreaterThan(0);
    }
    expect(pricingTableCopy.en.plans.map((p) => p.name)).toEqual([
      "Custom Website",
      "Booking system",
      "Custom AI Receptionist",
    ]);
    expect(pricingTableCopy.en.plans.map((p) => p.cta)).toEqual([
      "Start with this plan",
      "Start with this plan",
      "Start with this plan",
    ]);
  });

  it("shows a 'Best for' line on every plan in every language and no 'Recommended' badge (Run 35)", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      expect(c.bestForLabel.length).toBeGreaterThan(0);
      for (const plan of c.plans) expect(plan.bestFor.length).toBeGreaterThan(10);
      expect(JSON.stringify(c)).not.toMatch(/recommend|recomend/i);
    }
    expect(pricingTableCopy.en.plans[0].bestFor).toContain("Busy phone");
    expect(pricingTableCopy.en.plans[0].bestFor).toContain("AI Receptionist");
    expect(pricingTableCopy.en.plans[1].bestFor).toContain("nail salons");
    expect(pricingTableCopy.en.plans[2].bestFor).toContain("dentists");
    const src = read("components/portal/PricingTable.tsx");
    expect(src).not.toContain("pt-flag");
    expect(src).toContain("pt-best");
  });

  it("has every row label (including add-on pack rows) and the CAD note in every language", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      for (const k of ["setup", "monthly", "edits", "texts", "minutes", "calls", "extraTexts", "extraMinutes"] as const) {
        expect(c.rows[k].length).toBeGreaterThan(0);
      }
      expect(c.promoPricesRise.length).toBeGreaterThan(0);
      expect(c.promoPricesRise).not.toMatch(/CHRISTMAS/i);
      expect(c.edits.basic.length).toBeGreaterThan(0);
      expect(c.edits.booking.length).toBeGreaterThan(0);
      expect(c.cad.length).toBeGreaterThan(0);
      expect(c.noLock.length).toBeGreaterThan(0);
    }
    expect(pricingTableCopy.en.cad).toBe("All prices in CAD");
  });

  it("states the no-lock-in line and refund wording", () => {
    const en = pricingTableCopy.en;
    expect(en.noLock).toBe("No lock-in: cancel anytime, prorated refund");
    expect(en.noLockBody(7)).toContain("first 7 days");
    expect(en.noLockBody(7)).toContain("keep the setup fee");
  });

  it("describes texts and minutes per plan from the pricing numbers", () => {
    const en = pricingTableCopy.en;
    expect(en.texts.booking(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember)).toBe("500 included, +300 per extra team member");
    expect(en.texts.ai(AI_TILE.texts)).toBe("500 included");
    expect(en.minutes(AI_RECEPTIONIST.baseMinutes, AI_RECEPTIONIST.bonusMinutes)).toBe("200 included, +100 bonus with code");
  });

  it("mentions CHRISTMAS50 and CHRISTMAS60 in the /pricing promo line and never in /pricing intro, packs note, or extras", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      expect(c.promoCodeMonthly).toBe(PROMO_CODES.monthly);
      expect(c.promoCodePrepaid).toBe(PROMO_CODES.prepaid);
      expect(c.minutes(AI_RECEPTIONIST.baseMinutes, AI_RECEPTIONIST.bonusMinutes)).not.toMatch(/CHRISTMAS/i);
      expect(c.offerEnds("December 31, 2026")).not.toMatch(/CHRISTMAS/i);
      expect(c.packsNote).not.toMatch(/CHRISTMAS/i);
      expect(c.customBody).not.toMatch(/CHRISTMAS/i);
      const p = pagesCopy[l].pricing;
      expect(p.lead).not.toMatch(/CHRISTMAS/i);
      expect(p.extras.withCode("$4")).not.toMatch(/CHRISTMAS/i);
      expect(p.extras.prioritySub(PRICING.priorityDays)).not.toMatch(/CHRISTMAS/i);
      expect(p.extras.logoSub).not.toMatch(/CHRISTMAS/i);
      expect(p.guaranteeBody(7, 100, 100)).not.toMatch(/CHRISTMAS/i);
      expect(p.yearsBody).not.toMatch(/CHRISTMAS/i);
      expect(p.smallPrint).not.toMatch(/CHRISTMAS/i);
    }
  });

  it("shows regular price struck beside the CHRISTMAS price for each plan", () => {
    const money = pagesCopy.en.price;
    const rows = [
      [PRICING.basicSetupRegular, PRICING.basicMonthlyRegular, "$400", "$160", "$40", "$16"],
      [PRICING.setupRegular, PRICING.monthlyRegular, "$800", "$320", "$90", "$36"],
      [AI_TILE.setup, AI_TILE.monthly, "$2,000", "$800", "$450", "$180"],
    ] as const;
    for (const [setup, monthly, setupWas, setupNow, monthWas, monthNow] of rows) {
      expect(money(setup)).toBe(setupWas);
      expect(money(launchPrice(setup))).toBe(setupNow);
      expect(money(monthly)).toBe(monthWas);
      expect(money(launchPrice(monthly))).toBe(monthNow);
    }
  });

  it("puts flat packs inside the table columns: +100 for $5 and +100 for $29, no discount", () => {
    expect(PACKS.texts).toEqual({ size: 100, price: 5 });
    expect(PACKS.minutes).toEqual({ size: 100, price: 29 });
    const en = pricingTableCopy.en;
    expect(en.packTexts(PACKS.texts.size, pagesCopy.en.price(PACKS.texts.price))).toBe("+100 for $5");
    expect(en.packMinutes(PACKS.minutes.size, pagesCopy.en.price(PACKS.minutes.price))).toBe("+100 for $29");
    expect(en.packsNote.toLowerCase()).toContain("flat prices");
    expect(en.packsNote.toLowerCase()).toContain("doesn't apply");
  });

  it("never applies CHRISTMAS to packs or priority build in component source, and removes the Ready to order box", () => {
    const tableSrc = read("components/portal/PricingTable.tsx");
    expect(tableSrc).not.toMatch(/launchPrice\(\s*PACKS/);
    expect(tableSrc).not.toContain("pt-order");
    expect(tableSrc).not.toContain("pt-bar");
    expect(tableSrc).toContain("/request?plan=basic");
    expect(tableSrc).toContain("/request?plan=booking");
    expect(tableSrc).toContain("/request?plan=ai");

    const viewSrc = read("components/portal/PricingView.tsx");
    expect(viewSrc).not.toContain("withOrder");
    expect(viewSrc).not.toContain("priorityLaunch");
    expect(viewSrc).not.toContain("managedDomainLaunch");
    expect(viewSrc).toContain('href="/pricing/details"');
    expect(viewSrc).toContain("<CustomRequestsBand");
    // Terms · Refund policy links sit at the bottom of /pricing.
    const bottomBlock = viewSrc.slice(viewSrc.lastIndexOf("<FlowBlock>"));
    expect(bottomBlock).toContain('href="/terms"');
    expect(bottomBlock).toContain('href="/refund"');

    // Optional extras & flat add-on packs live on /pricing/details (WEB-118 / r99).
    const detailsSrc = read("components/portal/PricingDetailsView.tsx");
    expect(detailsSrc).not.toContain("priorityLaunch");
    expect(detailsSrc).not.toContain("managedDomainLaunch");
    expect(detailsSrc).not.toMatch(/launchPrice\(\s*PACKS/);
    expect(detailsSrc).toContain("$(PRICING.priorityFee)");
    expect(detailsSrc).toContain("r.extras.fromPrice($(EXTRAS.logoDesign))");
    expect(detailsSrc).toContain("r.extras.fromPrice(`${$(EXTRAS.managedDomainMonthly)}${mo}`)");
    expect(detailsSrc).toContain('href="/pricing"');
  });

  it("formats priority build flat ($249) and custom logo 'from $49' in EN, FR and ES", () => {
    expect(pagesCopy.en.pricing.extras.prioritySub(PRICING.priorityDays)).toContain("2 business days");
    expect(pagesCopy.en.pricing.extras.fromPrice(pagesCopy.en.price(EXTRAS.logoDesign))).toBe("from $49");
    expect(pagesCopy.fr.pricing.extras.fromPrice(pagesCopy.fr.price(EXTRAS.logoDesign))).toBe("à partir de 49 $");
    expect(pagesCopy.es.pricing.extras.fromPrice(pagesCopy.es.price(EXTRAS.logoDesign))).toBe("desde $49");
  });

  it("gives custom requests a contact link and the phone number, no price", () => {
    for (const l of LOCALES) expect(pricingTableCopy[l].customBody).not.toMatch(/\$\s?\d|\d\s?\$/);
    expect(pricingTableCopy.en.customBody).toContain("Premium AI voice");
    expect(pricingTableCopy.en.customBody).toContain("hero video");
    const src = read("components/portal/PricingTable.tsx");
    expect(src).toContain("PRICING.contactPhoneHref");
    expect(src).toContain("PRICING.contactPhoneDisplay");
    expect(PRICING.contactPhoneDisplay).toBe("403-713-1007");
  });

  it("takes the 'calls at once' number from lib/pricing everywhere, never typed by hand", () => {
    expect(pricingTableCopy.en.calls(AI_RECEPTIONIST.simultaneousCalls)).toBe("2 calls at once");
    expect(pricingTableCopy.fr.calls(AI_RECEPTIONIST.simultaneousCalls)).toBe("2 appels à la fois");
    expect(pricingTableCopy.es.calls(AI_RECEPTIONIST.simultaneousCalls)).toBe("2 llamadas a la vez");
    const pattern = /\b\d+\s+calls at once|\b\d+\s+appels à la fois|\b\d+\s+llamadas a la vez|\b(five|up to \d+)\s+calls at once/i;
    const hits: string[] = [];
    for (const dir of ["app", "components", "lib"]) {
      for (const f of walk(join(ROOT, dir))) {
        if (pattern.test(readFileSync(f, "utf8"))) hits.push(rel(f));
      }
    }
    // lib/i18n/pricing-table.ts uses a template (${n}), so a numeric literal should appear nowhere.
    expect(hits).toEqual([]);
    expect(readFileSync(join(ROOT, "lib/i18n/pricing-table.ts"), "utf8")).toContain("${n} calls at once");
    // Public copy takes the number from the pricing table, the AI page and the Home line (D-025).
    // The private /leads script does too (WEB-068).
    const users = ["app", "components", "lib"]
      .flatMap((d) => walk(join(ROOT, d)))
      .filter((f) => readFileSync(f, "utf8").includes("simultaneousCalls"))
      .map(rel)
      .sort();
    expect(users).toEqual([
      "components/portal/AIReceptionistView.tsx",
      "components/portal/HomeView.tsx",
      "components/portal/PricingTable.tsx",
      "lib/ai-concurrency/constants.ts",
      "lib/i18n/pages.ts",
      "lib/i18n/portal.ts",
      "lib/leads/lead-email-template.ts",
      "lib/leads/offer.ts",
      "lib/pricing.ts",
    ]);
  });

  it("keeps the top-of-page copy free of the retired per-minute and old pack prices", () => {
    const all = JSON.stringify(LOCALES.map((l) => pricingTableCopy[l].packsNote)) + read("lib/i18n/pricing-table.ts");
    expect(all).not.toContain("$149");
    expect(all).not.toContain("500 minutes");
    expect(all).not.toContain("0.35");
  });
});

describe("no prices outside /pricing (WEB-049 step 8, WEB-071, WEB-114)", () => {
  it("Home says 'Websites from $25/mo, cancel anytime' and names both CHRISTMAS50 and CHRISTMAS60 in EN/FR/ES", () => {
    const home = pagesCopy.en.home as unknown as Record<string, unknown>;
    // Plain-string copy on Home carries no dollar amounts (teaser & note are functions fed from lib/pricing).
    expect(JSON.stringify(home).match(/\$\s?\d/g) ?? []).toEqual([]);
    expect(pagesCopy.en.home.offer.teaser("$25")).toBe("From $25/mo · cancel anytime");
    expect(pagesCopy.en.home.offer.teaserNote("$50", "December 31, 2026")).toContain("$50/mo after 12 months");
    expect(pagesCopy.en.home.mobileBar("$25")).toContain("cancel anytime");
    expect(pagesCopy.en.home.mobileBarSub("$50")).toContain(PROMO_CODES.monthly);
    expect(pagesCopy.en.home.mobileBarSub("$50")).not.toContain(PROMO_CODES.prepaid);

    expect(pagesCopy.fr.home.offer.teaser("25 $")).toBe("Dès 25 $/mois · annulable en tout temps");
    expect(pagesCopy.fr.home.offer.teaserNote("50 $", "31 décembre 2026")).toContain("50 $/mois");
    expect(pagesCopy.fr.home.mobileBar("25 $")).toContain("25 $/mois");
    expect(pagesCopy.fr.home.mobileBarSub("50 $")).toContain(PROMO_CODES.monthly);

    expect(pagesCopy.es.home.offer.teaser("$25")).toBe("Desde $25/mes · cancele cuando quiera");
    expect(pagesCopy.es.home.offer.teaserNote("$50", "31 de diciembre de 2026")).toContain("$50/mes");
    expect(pagesCopy.es.home.mobileBar("$25")).toContain("cancele cuando quiera");
    expect(pagesCopy.es.home.mobileBarSub("$50")).toContain(PROMO_CODES.monthly);
  });
});
