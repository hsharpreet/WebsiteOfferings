import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { royalFades } from "@/lib/clients/royal-fades";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { pagesCopy } from "@/lib/i18n/pages";
import { AI_TILE, PRICING, SMS_ALLOWANCE } from "@/lib/pricing";

const ROOT = path.resolve(__dirname, "..");
const read = (...p: string[]) => fs.readFileSync(path.join(ROOT, ...p), "utf8");

describe("P12 owner review round 2", () => {
  it("step 1: brand has no underline, the from-line is a pill, CHRISTMAS60 tile is back", () => {
    const base = read("app", "styles", "after-hours", "base.css");
    expect(base).toMatch(/\.ah a\.ah-brand,\s*\.ah a\.ah-brand:hover\s*\{\s*text-decoration: none;/);
    expect(base).toContain(".ah a.ah-brand:focus-visible");
    expect(base).toContain(".ah-guarantee-box");
    const home = read("components", "portal", "HomeView.tsx");
    expect(home).toContain("ah-from-pill");
    expect(home).toContain("data-promo-tile={PROMO_CODES.prepaid}");
    expect(home).toContain("ah-guarantee-box");
    for (const l of ["en", "fr", "es"] as const) {
      expect(pagesCopy[l].home.offer.prepaidToday("$1", "$2")).toContain("$2");
    }
    expect(read("components", "portal", "PricingTable.tsx")).toContain("pt-lock ah-guarantee-box");
  });

  it("step 2: hero phone mockup is hidden under 720 px and respects reduced motion", () => {
    const css = read("app", "styles", "after-hours", "home.css");
    expect(css).toMatch(/\.ah-phone-mock\s*\{\s*display: none;/);
    expect(css).toContain("@media (min-width: 720px)");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(read("components", "portal", "PhoneBookingDemo.tsx")).toContain('data-testid="hero-phone"');
  });

  it("step 3: three short keyword ticks per plan in every language, matching the allowances", () => {
    for (const l of ["en", "fr", "es"] as const) {
      const k = pricingTableCopy[l].keywords;
      for (const key of ["basic", "booking", "ai"] as const) expect(k[key]).toHaveLength(3);
    }
    expect(SMS_ALLOWANCE.included).toBe(500);
    expect(AI_TILE.texts).toBe(500);
    expect(pricingTableCopy.en.keywords.booking[2]).toContain("500");
    expect(pricingTableCopy.en.keywords.ai[2]).toContain("500");
    expect(read("components", "portal", "PricingTable.tsx")).toContain("c.keywords[plan.key]");
  });

  it("step 3: What you get has no stale prices", () => {
    const src = read("lib", "i18n", "what-you-get.ts");
    expect(src).not.toMatch(/\$1,000|\$130|10% lower/);
    expect(PRICING.contactPhoneDisplay).toBe("403-713-1007");
  });

  it("step 4: Royal Fades is a demo with Bookfront's number and no real personal phone", () => {
    expect(royalFades.isDemo).toBe(true);
    expect(royalFades.content.contact.phone).toBe("(403) 713-1007");
    expect(read("lib", "clients", "royal-fades.ts")).not.toContain("524-0786");
    const demos = read("components", "portal", "DemosView.tsx");
    expect(demos).toContain('href: "/book/royal-fades"'); // P17: the booking-system tile opens the booking page
    expect(demos).toContain("/portal/book-royal-fades.svg");
    expect(demos).not.toContain("northside-fades");
    expect(fs.existsSync(path.join(ROOT, "lib", "demo", "northside-fades.ts"))).toBe(true);
  });

  it("step 5: the code box lives in the Your plan summary, not under the tiles", () => {
    const form = read("components", "intake", "IntakeForm.tsx");
    expect(form).toContain("<SummaryCodeBox");
    expect(form.match(/className=\{`cfg-code-box/g)).toHaveLength(1);
    expect(form.indexOf("function SummaryCodeBox")).toBeLessThan(form.indexOf("function StepPlan"));
    expect(form).toContain("cfg-code-apply");
  });

  it("step 6: the full menu shows from 1100 px (P21: moved up from 900 px so items never wrap)", () => {
    const base = read("app", "styles", "after-hours", "base.css");
    expect(base).toMatch(/@media \(min-width: 1100px\)\s*\{\s*\.ah-nav\s*\{\s*display: flex;/);
    expect(base).toContain("@media (max-width: 1099px)");
    expect(base).toMatch(/\.ah-nav-link\s*\{[^}]*white-space:\s*nowrap/);
    expect(read("components", "portal", "PortalNav.tsx")).toContain("(min-width: 1100px)");
  });
});
