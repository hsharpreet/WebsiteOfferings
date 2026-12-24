import { describe, expect, it } from "vitest";
import { intakeCopy } from "@/lib/i18n/intake";
import { legalCopy } from "@/lib/i18n/legal";
import { onboardingCopy } from "@/lib/i18n/onboarding";
import { pagesCopy } from "@/lib/i18n/pages";
import { portalCopy } from "@/lib/i18n/portal";
import { supportCopy } from "@/lib/i18n/support";
import { whatYouGetCopy } from "@/lib/i18n/what-you-get";
import { AI_BOOKING, computeQuote, PREPAID_YEAR, PROMO_CODES, type Plan } from "@/lib/pricing";

/** Every key path in an object (functions count as leaves), so the three languages can be compared. */
function keyPaths(value: unknown, prefix = ""): string[] {
  if (value === null || typeof value !== "object" || Array.isArray(value)) return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) => keyPaths(v, prefix ? `${prefix}.${k}` : k)).sort();
}

/** All plain strings in a copy object (function copy is checked through its callers). */
function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (value && typeof value === "object") return Object.values(value).flatMap(strings);
  return [];
}

const NOW = Date.UTC(2026, 10, 19, 18); // 19 Nov 2026, while CHRISTMAS runs

/** What a tile adds to today's CHRISTMAS charge: the same difference the sign-up form shows. */
function addedWithCode(plan: Plan, base: string[], extra: string[], teamMembers = 0): number {
  const q = (addons: string[], team: number) => computeQuote({ plan, addons, delivery: "standard", teamMembers: team, code: "CHRISTMAS", now: NOW }).todayPayable;
  return Math.round((q([...base, ...extra], teamMembers) - q(base, 0)) * 100) / 100;
}

describe("price copy (WEB-034, ADR 0021)", () => {
  it("has the same keys in English, French and Spanish", () => {
    for (const copy of [pagesCopy, intakeCopy, onboardingCopy, supportCopy, whatYouGetCopy]) {
      expect(keyPaths(copy.fr)).toEqual(keyPaths(copy.en));
      expect(keyPaths(copy.es)).toEqual(keyPaths(copy.en));
    }
    expect(legalCopy.fr.privacy.length).toBe(legalCopy.en.privacy.length);
    expect(legalCopy.es.privacy.length).toBe(legalCopy.en.privacy.length);
    expect(legalCopy.fr.terms.length).toBe(legalCopy.en.terms.length);
    expect(legalCopy.es.terms.length).toBe(legalCopy.en.terms.length);
    expect(legalCopy.fr.refund.length).toBe(legalCopy.en.refund.length);
    expect(legalCopy.es.refund.length).toBe(legalCopy.en.refund.length);
    expect(legalCopy.fr.offer.length).toBe(legalCopy.en.offer.length);
    expect(legalCopy.es.offer.length).toBe(legalCopy.en.offer.length);
    expect(whatYouGetCopy.fr.plans.length).toBe(whatYouGetCopy.en.plans.length);
    expect(whatYouGetCopy.es.plans.length).toBe(whatYouGetCopy.en.plans.length);
    expect(whatYouGetCopy.fr.steps.length).toBe(whatYouGetCopy.en.steps.length);
    expect(whatYouGetCopy.es.steps.length).toBe(whatYouGetCopy.en.steps.length);
  });

  it("prints French amounts with a space between thousands", () => {
    expect(pagesCopy.fr.price(1023.6)).toBe("1 023,60 $");
    expect(pagesCopy.fr.price(20)).toBe("20 $");
    expect(intakeCopy.fr.$(1500)).toBe("1 500 $");
    expect(intakeCopy.fr.$(0.35)).toBe("0,35 $");
    expect(pagesCopy.en.price(2519.6)).toBe("$2,519.60");
  });

  it("shows the cheat-sheet prices for a prepaid year", () => {
    expect(PREPAID_YEAR.basic).toBe(352);
    expect(PREPAID_YEAR.booking).toBe(676.8);
    expect(PREPAID_YEAR.aiAlone).toBe(2960);
    expect(pagesCopy.en.pricing.codeNote(12)).toBe(
      `${PROMO_CODES.monthly} is 50% off monthly for 12 months (cancel anytime); ${PROMO_CODES.prepaid} is 60% off when you pay 12 months up front.`,
    );
    expect(pagesCopy.en.pricing.fromMonth(30, "$91")).toBe("Year 2: 30% off when you renew the year ($91/mo).");
    // The order summary: "That works out to $85.30 a month for your first year" ($1,024 / 12).
    expect(intakeCopy.en.sum.perMonthYear("$85.30")).toBe("That works out to $85.30 a month for your first year");
    expect(intakeCopy.en.aiFor("Fade & Co")).toBe("Custom AI Receptionist for Fade & Co");
    for (const l of ["en", "fr", "es"] as const) {
      // The business name replaces the plain product name at the start of each AI line label.
      expect(intakeCopy[l].lines.aiSetup.startsWith(intakeCopy[l].planNames.ai)).toBe(true);
      expect(intakeCopy[l].lines.aiBundle.startsWith(intakeCopy[l].planNames.ai)).toBe(true);
      expect(intakeCopy[l].lines.aiAlone.startsWith(intakeCopy[l].planNames.ai)).toBe(true);
      expect(intakeCopy[l].linesCode.aiBundle.startsWith(intakeCopy[l].planNames.ai)).toBe(true);
      expect(intakeCopy[l].linesCode.aiAlone.startsWith(intakeCopy[l].planNames.ai)).toBe(true);
      expect(intakeCopy[l].lines.aiAlone).toContain("200");
      expect(intakeCopy[l].lines.aiAlone).not.toContain("100");
      expect(intakeCopy[l].linesCode.aiAlone).toContain("200 + 100");
    }
  });

  it("leads each plan with its own discounted setup and monthly price (Harry, 2026-11-19)", () => {
    // Website + Booking: $800 -> $288 setup (60% off, then 10% bundle), $90 -> $32.40/mo, $676.80 today.
    const q = computeQuote({ plan: "website", addons: [], delivery: "standard", code: "CHRISTMAS", now: NOW });
    const setupRegular = q.allDueNowLines.reduce((s, l) => s + l.regular, 0);
    const setupPayable = q.allDueNowLines.reduce((s, l) => s + l.payable, 0);
    const monthlyRegular = q.allMonthlyLines.reduce((s, l) => s + l.regular, 0);
    const monthlyPayable = q.allMonthlyLines.reduce((s, l) => s + l.payable, 0);
    expect(setupRegular).toBe(800);
    expect(Math.round(setupPayable * 100) / 100).toBe(288);
    expect(monthlyRegular).toBe(90);
    expect(Math.round(monthlyPayable * 100) / 100).toBe(32.4);
    expect(q.todayPayable).toBe(676.8);
    expect(q.yearSavings).toBe(1203.2);
    // The summary's "Code CHRISTMAS applied" line is today's regular total minus today's charge.
    expect(Math.round((q.todayRegular - q.todayPayable) * 100) / 100).toBe(1203.2);
  });

  it("gives each step-2 tile its own price, whatever else is ticked", () => {
    // The AI tile adds the same amount with or without two extra team members ticked.
    const ai = addedWithCode("website", [], ["ai_receptionist"]);
    const aiWithTeam = Math.round((computeQuote({ plan: "website", addons: ["ai_receptionist"], delivery: "standard", teamMembers: 2, code: "CHRISTMAS", now: NOW }).todayPayable
      - computeQuote({ plan: "website", addons: [], delivery: "standard", teamMembers: 2, code: "CHRISTMAS", now: NOW }).todayPayable) * 100) / 100;
    expect(aiWithTeam).toBe(ai);
  });

  it("says the new website, delivery and AI receptionist wording in all three languages", () => {
    expect(pagesCopy.en.pricing.websiteCustom).toBe("A modern, custom-designed website with high-quality graphics — built for you, not a WordPress or drag-and-drop template.");
    expect(pagesCopy.en.pricing.carrierShort).toBe("Phone line and texts: ready within 4 weeks, once the phone carriers approve your business.");
    expect(pagesCopy.en.pricing.deliveryWebsite(5, 10)).toContain("Website live in 5 to 10 business days");
    expect(intakeCopy.en.planNames.ai).toBe("Custom AI Receptionist");
    expect(pagesCopy.fr.pricing.aiTitle).toBe("Réceptionniste IA personnalisée");
    expect(pagesCopy.es.pricing.aiTitle).toBe("Recepcionista IA personalizada");
    for (const copy of [pagesCopy, intakeCopy, portalCopy]) {
      const all = [copy.en, copy.fr, copy.es].flatMap(strings).join("\n");
      expect(all).not.toContain("Not WordPress");
      expect(all).not.toContain("Pas WordPress");
    }
  });

  it("adds what the cheat sheet says for each step-2 tile with CHRISTMAS", () => {
    // P5: the AI part is $1,300 + $360/mo + $500/$50 phone bookings, 60% off, never bundled:
    // Website + AI receptionist $2,600 today; Website + Booking + AI $2,924.80 (the AI adds the same $2,248).
    expect(PREPAID_YEAR.basic + addedWithCode("website_basic", [], ["ai_receptionist"])).toBeCloseTo(2600, 2);
    expect(PREPAID_YEAR.booking + addedWithCode("website", [], ["ai_receptionist"])).toBeCloseTo(2924.8, 2);
    // Extra team member (setup $50 + 12 x $10 at list, 60% off, 10% bundle on Website + Booking).
    expect(addedWithCode("website", [], [], 1)).toBeCloseTo(((50 + 12 * 10) * 0.4) * 0.9, 2);
    // On the AI tile Phone bookings are always included (D-002), so the add-on adds nothing more.
    expect(addedWithCode("ai_only", [], [AI_BOOKING.key])).toBe(0);
    // Animated design has no price (2026-11-24): the add-on is ignored and adds nothing.
    expect(addedWithCode("website_basic", [], ["animated"])).toBe(0);
  });

  it("no longer talks about a first-month fee or the old allowances", () => {
    const all = [pagesCopy, intakeCopy, legalCopy, portalCopy].flatMap((copy) => [copy.en, copy.fr, copy.es]).flatMap(strings).join("\n");
    for (const old of ["first-month fee", "frais du premier mois", "pago del primer mes", "500 minutes of calls", "500 minutes d'appels", "500 minutos de llamadas", "$0.25", "0,25 $", "per 1,000", "Setup included", "$99.60", "99,60 $", "$249", "500 minutes included", "$119.60", "119,60 $", "$39.60", "39,60 $"]) {
      expect(all).not.toContain(old);
    }
  });

  it("states the refund, overage, text and consent rules in the Terms and Refund policy", () => {
    const en = [...legalCopy.en.terms, ...legalCopy.en.refund].map((s) => s.p).join("\n");
    expect(en).toContain("setup included");
    expect(en).not.toContain("$0.35");
    expect(en).toContain("beyond 100 AI call minutes");
    expect(en).toContain("$5 per 100");
    expect(en).toContain("pack of 100 minutes for $29");
    expect(en).toContain("refund the unused part of anything you prepaid, including a year paid with a prepaid-year code");
    expect(en).toContain("the setup fee is kept");
    expect(en).not.toContain("runs to its end");
    expect(en).not.toContain("runs to the end of the prepaid year");
    expect(en).toContain("calls your Custom AI Receptionist and books agrees that your business may text them");
    expect(en).toContain("replying STOP");
    const fr = legalCopy.fr.terms.map((s) => s.p).join("\n");
    expect(fr).not.toContain("0,35 $");
    expect(fr).toContain("5 $ par 100");
    const es = legalCopy.es.terms.map((s) => s.p).join("\n");
    expect(es).not.toContain("$0.35");
    expect(es).toContain("respondiendo STOP");
  });

  it("tells the team-member and text rules on step 2", () => {
    expect(intakeCopy.en.s2.textsNote(500, 300, "$5", 100, 160)).toBe(
      "500 texts a month for your business, plus 300 for each extra team member. More texts: $5 per 100, added to your next bill. A text is up to 160 characters; all our messages fit in one.",
    );
    expect(intakeCopy.en.s2.teamBody("$50", "$20", 300, 20)).toContain("+$50 setup and $20/mo");
    expect(onboardingCopy.en.teamPlanNote(3, 1, 2)).toBe(
      "Your plan includes 3 team members (1 included + 2 extra you chose at checkout).",
    );
    expect(onboardingCopy.en.teamOverWarning(4, 3)).toBe(
      "You added 4 team members; your plan covers 3. Extra members are $50 setup and $10/month each. We'll confirm with you before we charge anything.",
    );
    expect(onboardingCopy.fr.teamOverWarning(4, 3)).toContain("50 $");
    expect(onboardingCopy.fr.teamOverWarning(4, 3)).toContain("10 $/mois");
    expect(onboardingCopy.es.teamOverWarning(4, 3)).toContain("$50");
    expect(onboardingCopy.es.teamOverWarning(4, 3)).toContain("$10/mes");
  });

  it("WEB-071: includes office hours on Contact/Support, demo-shop privacy in EN/FR/ES, and removes unused Premium intake strings", () => {
    for (const l of ["en", "fr", "es"] as const) {
      expect(pagesCopy[l].about.hoursLabel.length).toBeGreaterThan(0);
      expect(pagesCopy[l].about.hoursValue).toMatch(/Alberta/i);
      expect(supportCopy[l].hours.length).toBeGreaterThan(0);
      expect(supportCopy[l].hoursValue).toMatch(/Alberta/i);
      // Privacy Texts section mentions bookfront.ca/demo-shop in all three languages.
      const privacyAll = legalCopy[l].privacy.map((s) => s.p).join("\n");
      expect(privacyAll).toContain("bookfront.ca/demo-shop");
      // Support cancel wording matches prorated refund (never old "runs to the end of the month").
      expect(supportCopy[l].cancel2).not.toMatch(/runs to the end|fin du mois|final del mes/i);
      // Unused Premium intake strings removed.
      expect("addPremium" in intakeCopy[l].s2).toBe(false);
      expect("premiumUp" in intakeCopy[l].s4).toBe(false);
      expect("s4ai" in intakeCopy[l]).toBe(false);
    }
  });

  it("Run 46 (D-012, D-013, D-014): cap 100 everywhere, Jan 1 price rise in OfferBar, 1 small edit on Custom Website in EN/FR/ES", () => {
    for (const l of ["en", "fr", "es"] as const) {
      // D-013: cap is 100, never 1,000 / 1 000 businesses.
      const offerText = legalCopy[l].offer.map((s) => s.p).join("\n");
      const termsText = legalCopy[l].terms.map((s) => s.p).join("\n");
      const offerFull = intakeCopy[l].s5.offerFull;
      const offerSmall = pagesCopy[l].pricing.offerSmall("$500", "$50", "$1,000", "$130", 12, "31 December 2026");
      const faqText = pagesCopy[l].pricing.faq.map((f) => `${f.q} ${f.a}`).join("\n");
      for (const txt of [offerText, termsText, offerFull, offerSmall, faqText]) {
        expect(txt).toContain("100");
        expect(txt).not.toMatch(/1[,\u00a0 ]000\s+(business|entreprise|commerc|negocio|premi[eè]r|primer)/i);
        expect(txt).not.toMatch(/premi[eè]res?\s+1[,\u00a0 ]000|first\s+1[,\u00a0 ]000|primeros\s+1[,\u00a0 ]000|mille/i);
      }
      // D-012: offer bar has the prices rise Jan 1 line.
      expect(portalCopy[l].offerPricesRise).toContain("2027");
      // D-014: 1 small edit a month on Custom Website in /what-you-get, /request, Terms, FAQ, /support.
      expect(whatYouGetCopy[l].plans[0].items.join("\n")).toMatch(/1 small edit|1 petite modification|1 cambio pequeño/i);
      expect(intakeCopy[l].s2.basicPoints.join("\n")).toMatch(/1 small edit|1 petite modification|1 cambio pequeño/i);
      expect(intakeCopy[l].info.basic.items.join("\n")).toMatch(/1 small edit|1 petite modification|1 cambio pequeño/i);
      expect(termsText).toMatch(/15 minutes|15 minutos/);
      expect(termsText).toMatch(/\$25|25\u00a0?\$|25 \$/);
      expect(faqText).toMatch(/1 small edit|1 petite modification|1 cambio pequeño/i);
      expect(supportCopy[l].changeBody).toMatch(/1 small edit|1 petite modification|1 cambio pequeño/i);
    }
  });

  it("WEB-114: no copy in EN/FR/ES claims there is no discount for monthly payers", () => {
    const all = [pagesCopy, intakeCopy, legalCopy, portalCopy, supportCopy, whatYouGetCopy]
      .flatMap((copy) => [copy.en, copy.fr, copy.es])
      .flatMap(strings)
      .join("\n");
    expect(all).not.toMatch(/no discount for (paying )?monthly|aucun rabais pour le paiement mensuel|no hay descuento para el pago mensual/i);
  });
});
