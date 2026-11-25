import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { AI_RECEPTIONIST, AI_TILE, launchPrice, PACKS, PRICING, SMS_ALLOWANCE } from "@/lib/pricing";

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

describe("PricingTable copy and numbers (WEB-049)", () => {
  it("has three plans, in order, in every language", () => {
    for (const l of LOCALES) expect(pricingTableCopy[l].plans).toHaveLength(3);
    expect(pricingTableCopy.en.plans.map((p) => p.name)).toEqual([
      "Business Website",
      "Business Website + Text Reminders",
      "Custom AI Receptionist",
    ]);
  });

  it("has every row label and the CAD note in every language", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      for (const k of ["setup", "monthly", "texts", "minutes", "calls"] as const) expect(c.rows[k].length).toBeGreaterThan(0);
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

  it("mentions CHRISTMAS once in pricing table copy (the promo line) and never in /pricing intro/extras", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      const promo = `${c.promoPrefix}${c.promoCode}${c.promoSuffix(PRICING.launchOffPercent, 12)}`;
      expect(promo.match(/CHRISTMAS/gi)).toHaveLength(1);
      expect(c.minutes(AI_RECEPTIONIST.baseMinutes, AI_RECEPTIONIST.bonusMinutes)).not.toMatch(/CHRISTMAS/i);
      expect(c.offerEnds("December 31, 2026")).not.toMatch(/CHRISTMAS/i);
      expect(c.packsNote).not.toMatch(/CHRISTMAS/i);
      const details = [
        ...c.planDetails.basic("$25", 5, 10),
        ...c.planDetails.booking(500, 300, 7),
        ...c.planDetails.ai(500, 200, 100, 7),
      ].join("\n");
      expect(details).not.toMatch(/CHRISTMAS/i);
      const p = pagesCopy[l].pricing;
      expect(p.lead).not.toMatch(/CHRISTMAS/i);
      expect(p.extras.withCode("$4")).not.toMatch(/CHRISTMAS/i);
      expect(p.guaranteeBody(7, 100, 100)).not.toMatch(/CHRISTMAS/i);
      expect(p.yearsBody).not.toMatch(/CHRISTMAS/i);
      expect(p.smallPrint).not.toMatch(/CHRISTMAS/i);
    }
  });

  it("provides column bar actions, details, and AI-only hint in EN, FR and ES", () => {
    for (const l of LOCALES) {
      const c = pricingTableCopy[l];
      expect(c.whatsIncluded.length).toBeGreaterThan(0);
      expect(c.hideDetails.length).toBeGreaterThan(0);
      expect(c.seeDemos.length).toBeGreaterThan(0);
      expect(c.orderCtaAiHint.length).toBeGreaterThan(0);
      expect(c.planDetails.basic("$25", 5, 10).length).toBeGreaterThanOrEqual(4);
      expect(c.planDetails.booking(500, 300, 7).length).toBeGreaterThanOrEqual(4);
      expect(c.planDetails.ai(500, 200, 100, 7).length).toBeGreaterThanOrEqual(4);
    }
    expect(pricingTableCopy.en.orderCtaAiHint).toBe("For businesses that already have a website.");
  });

  it("shows regular price struck beside the CHRISTMAS price for each plan", () => {
    const money = pagesCopy.en.price;
    const rows = [
      [PRICING.basicSetupRegular, PRICING.basicMonthlyRegular, "$500", "$200", "$50", "$20"],
      [PRICING.setupRegular, PRICING.monthlyRegular, "$1,000", "$400", "$130", "$52"],
      [AI_TILE.setup, AI_TILE.monthly, "$2,000", "$800", "$450", "$180"],
    ] as const;
    for (const [setup, monthly, setupWas, setupNow, monthWas, monthNow] of rows) {
      expect(money(setup)).toBe(setupWas);
      expect(money(launchPrice(setup))).toBe(setupNow);
      expect(money(monthly)).toBe(monthWas);
      expect(money(launchPrice(monthly))).toBe(monthNow);
    }
  });

  it("keeps packs flat: 100 texts $5, 100 minutes $29, no discount", () => {
    expect(PACKS.texts).toEqual({ size: 100, price: 5 });
    expect(PACKS.minutes).toEqual({ size: 100, price: 29 });
    const en = pricingTableCopy.en;
    expect(en.packTexts(PACKS.texts.size, pagesCopy.en.price(PACKS.texts.price))).toBe("100 extra texts: $5");
    expect(en.packMinutes(PACKS.minutes.size, pagesCopy.en.price(PACKS.minutes.price))).toBe("100 extra AI minutes: $29");
    expect(en.packsNote).toContain("does not apply");
  });

  it("never applies CHRISTMAS to packs in the component source", () => {
    const src = read("components/portal/PricingTable.tsx");
    expect(src).not.toMatch(/launchPrice\(\s*PACKS/);
    const packBlock = src.slice(src.indexOf("packsTitle"), src.indexOf("customTitle"));
    expect(packBlock).not.toContain("launchPrice");
    expect(packBlock).not.toContain("withChristmas");
  });

  it("gives custom requests a contact link and the phone number, no price", () => {
    for (const l of LOCALES) expect(pricingTableCopy[l].customBody).not.toMatch(/\$\s?\d|\d\s?\$/);
    const src = read("components/portal/PricingTable.tsx");
    expect(src).toContain("PRICING.contactPhoneHref");
    expect(src).toContain("PRICING.contactPhoneDisplay");
    expect(PRICING.contactPhoneDisplay).toBe("403-713-1007");
  });

  it("writes the 'calls at once' claim in the pricing table copy only", () => {
    expect(pricingTableCopy.en.calls(AI_RECEPTIONIST.simultaneousCalls)).toBe("5 calls at once");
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
    // The component is the only file that passes the number in.
    const users = ["app", "components", "lib"]
      .flatMap((d) => walk(join(ROOT, d)))
      .filter((f) => readFileSync(f, "utf8").includes("simultaneousCalls"))
      .map(rel)
      .sort();
    expect(users).toEqual(["components/portal/PricingTable.tsx", "lib/pricing.ts"]);
  });

  it("keeps the top-of-page copy free of the retired per-minute and old pack prices", () => {
    const all = JSON.stringify(LOCALES.map((l) => pricingTableCopy[l].packsNote)) + read("lib/i18n/pricing-table.ts");
    expect(all).not.toContain("$149");
    expect(all).not.toContain("500 minutes");
    expect(all).not.toContain("0.35");
  });
});

describe("no prices outside /pricing (WEB-049 step 8)", () => {
  it("Home keeps only 'from $20/mo'", () => {
    const home = pagesCopy.en.home as unknown as Record<string, unknown>;
    // Plain-string copy on Home carries no dollar amounts (the teaser is a function fed one price).
    expect(JSON.stringify(home).match(/\$\s?\d/g) ?? []).toEqual([]);
    expect(pagesCopy.en.home.offer.teaser("$20")).toBe("Websites from $20/mo");
  });
});
