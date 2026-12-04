import { describe, expect, it } from "vitest";
import { intakeCopy } from "@/lib/i18n/intake";
import { legalCopy } from "@/lib/i18n/legal";
import { onboardingCopy } from "@/lib/i18n/onboarding";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { portalCopy } from "@/lib/i18n/portal";
import { supportCopy } from "@/lib/i18n/support";
import { whatYouGetCopy } from "@/lib/i18n/what-you-get";
import { AI_RECEPTIONIST, EXTRAS, PRICING } from "@/lib/pricing";
import { getSite } from "@/lib/site/get-site";
import type { Locale } from "@/lib/i18n/types";

const LOCALES: Locale[] = ["en", "fr", "es"];

/** Every { q, a } pair anywhere in an object. */
function faqs(value: unknown): { q: string; a: string }[] {
  if (Array.isArray(value)) return value.flatMap(faqs);
  if (value && typeof value === "object") {
    const o = value as Record<string, unknown>;
    if (typeof o.q === "string" && typeof o.a === "string") return [{ q: o.q, a: o.a }];
    return Object.values(o).flatMap(faqs);
  }
  return [];
}

describe("AI receptionist FAQ: booking texts follow /messaging (opt-in only)", () => {
  const textsFaq = (l: Locale) => faqs(pagesCopy[l].ai.faq(7, 100, 100)).find((f) => /STOP/.test(f.a) && /messaging/.test(f.a));

  it.each(LOCALES)("%s: texts only with opt-in, optional, empty box, separate number", (l) => {
    const f = textsFaq(l);
    expect(f, "FAQ about texts exists").toBeDefined();
    expect(f!.a).toContain("Bookfront for");
    expect(f!.a).toContain("bookfront.ca/messaging");
    expect(f!.a).toContain("STOP");
  });

  it("en wording matches /messaging", () => {
    const a = textsFaq("en")!.a;
    expect(a).toContain("only if they opt in");
    expect(a).toContain("optional and empty by default");
    expect(a).toContain("booking works without it");
    expect(a).toContain("separate Bookfront booking number");
  });

  it("fr and es say consent is needed and optional", () => {
    expect(textsFaq("fr")!.a).toMatch(/seulement s'il y consent/);
    expect(textsFaq("fr")!.a).toMatch(/facultatif/);
    expect(textsFaq("es")!.a).toMatch(/solo si da su consentimiento/);
    expect(textsFaq("es")!.a).toMatch(/opcional/);
  });

  it.each(LOCALES)("%s: no 'by booking they agree' claim remains", (l) => {
    const all = JSON.stringify(pagesCopy[l]);
    expect(all).not.toMatch(/By booking, they agree|En réservant, il accepte|Al reservar, acepta recibir/);
  });
});

describe("AI receptionist claims stay within the real limits (D-025)", () => {
  const OVERSTATED = /never miss|every call\b|always on\b|24\/7|24x7|unlimited calls|plus jamais un appel|chaque appel\b|tous les appels|toujours en marche|perder una llamada|cada llamada\b|todas las llamadas|siempre activa/i;

  /** All copy, with function entries called with sample arguments so their text is checked too. */
  function text(value: unknown): string[] {
    if (typeof value === "string") return [value];
    if (typeof value === "function") {
      try {
        return text((value as (...args: unknown[]) => unknown)(7, 100, 100, 12, "x", "y"));
      } catch {
        return [];
      }
    }
    if (value && typeof value === "object") return Object.values(value).flatMap(text);
    return [];
  }

  it.each(LOCALES)("%s: no absolute claim in the site copy", (l) => {
    const all = [pagesCopy[l], portalCopy[l], intakeCopy[l], whatYouGetCopy[l]].flatMap(text).join("\n");
    expect(all).not.toMatch(OVERSTATED);
  });

  it.each(LOCALES)("%s: the AI page headline and home line say 2 calls at once", (l) => {
    const two = new RegExp(`${AI_RECEPTIONIST.simultaneousCalls} (calls at once|appels à la fois|llamadas a la vez)`);
    expect(pagesCopy[l].ai.title).toMatch(two);
    expect(portalCopy[l].sub).toMatch(two);
  });
});

describe("home trust line is Proudly Canadian (D-020 B)", () => {
  it("en / fr / es name Canada and no longer say Alberta", () => {
    const en = pagesCopy.en.home.trust(PRICING.standardDaysMin, PRICING.standardDaysMax);
    const fr = pagesCopy.fr.home.trust(PRICING.standardDaysMin, PRICING.standardDaysMax);
    const es = pagesCopy.es.home.trust(PRICING.standardDaysMin, PRICING.standardDaysMax);
    expect(en).toBe("Proudly Canadian · website live in 5 to 10 business days · 7-day full refund");
    expect(fr).toBe("Fièrement canadien · site en ligne en 5 à 10 jours ouvrables · remboursement complet sur 7 jours");
    expect(es).toBe("Orgullosamente canadiense · sitio en línea en 5 a 10 días hábiles · reembolso completo en 7 días");
    for (const line of [en, fr, es]) expect(line).not.toMatch(/Alberta/i);
  });

  it("the offer bar keeps the same phrase, and it is not the trust line", () => {
    expect(portalCopy.en.builtIn).toBe("Proudly Canadian");
    expect(portalCopy.fr.builtIn).toBe("Fièrement canadien");
    expect(portalCopy.es.builtIn).toBe("Orgullosamente canadiense");
    expect(pagesCopy.en.home.trust(5, 10).startsWith(portalCopy.en.builtIn)).toBe(true);
  });
});

describe("two phone numbers are each labelled", () => {
  it("keeps the numbers in lib/pricing.ts", () => {
    expect(PRICING.phoneDisplay).toBe("(855) 772-2650");
    expect(PRICING.contactPhoneDisplay).toBe("403-713-1007");
  });

  it.each(LOCALES)("%s: the 403 number is 'talk to us', the 855 number is the AI receptionist line", (l) => {
    expect(pricingTableCopy[l].callUs).toMatch(/Talk to us|Parlez-nous|Hable con nosotros/);
    expect(pagesCopy[l].about.phoneLabel).toMatch(/Talk to us|Parlez-nous|Hable con nosotros/);
    expect(portalCopy[l].aiLineLabel).toMatch(/AI receptionist|réceptionniste IA|recepcionista IA/);
    expect(whatYouGetCopy[l].reachPhoneLabel).toMatch(/AI receptionist|réceptionniste IA|recepcionista IA/);
    expect(supportCopy[l].phone).toMatch(/AI receptionist|réceptionniste IA|recepcionista IA/);
  });
});

describe("Run 83 (WEB-100): bilingual/multi-language is on request, never a free bonus", () => {
  const CANONICAL: Record<Locale, string> = {
    en: "Bilingual or multi-language website: available on request",
    fr: "Site bilingue ou multilingue : sur demande",
    es: "Sitio bilingüe o multilingüe: a pedido",
  };

  it("sets includedLanguages to 1 in lib/pricing.ts", () => {
    expect(EXTRAS.includedLanguages).toBe(1);
  });

  it.each(LOCALES)("%s: removes free bilingual / bonus badge wording across all copy", (l) => {
    const blobs = [
      JSON.stringify(pagesCopy[l]),
      JSON.stringify(intakeCopy[l]),
      JSON.stringify(onboardingCopy[l]),
      JSON.stringify(whatYouGetCopy[l]),
      JSON.stringify(legalCopy[l]),
      JSON.stringify(portalCopy[l]),
      JSON.stringify(supportCopy[l]),
    ].join("\n");

    expect(blobs).not.toContain("🎁");
    expect(blobs).not.toMatch(/bilingu[^\n"]{0,40}(free|gratuit|gratis)/i);
    expect(blobs).not.toMatch(/(bonus|bono|regalo)[^\n"]{0,30}biling/i);
    expect(blobs).not.toMatch(/two languages|deux langues|dos idiomas|second language|deuxième langue|segundo idioma/i);
    expect(blobs).not.toMatch(/added for free|ajouté gratuitement|agregado gratis|se agrega gratis|included free|inclus gratuitement|incluido gratis|incluidos gratis|incluses gratuitement/i);
  });

  it.each(LOCALES)("%s: uses the consistent on-request line with no price shown", (l) => {
    const line = CANONICAL[l];
    expect(pagesCopy[l].services.website.some((item) => item.body.includes(line))).toBe(true);
    expect(pagesCopy[l].services.notIncluded).toContain(line);
    expect(pagesCopy[l].pricing.extras.languages).toBe(line);
    expect(whatYouGetCopy[l].plans[0].items).toContain(line);
    expect(intakeCopy[l].s2.addLangBody).toContain(line);
    expect(onboardingCopy[l].langBody).toContain(line);
    // No price shown on any of the bilingual/multi-language lines.
    for (const text of [
      pagesCopy[l].pricing.extras.languages,
      pagesCopy[l].pricing.extras.languagesSub,
      intakeCopy[l].s2.addLangBody,
      onboardingCopy[l].langBody,
      onboardingCopy[l].langQuoteNote,
    ]) {
      expect(text).not.toMatch(/\$\d|\d\s?\$/);
    }
  });

  it.each(LOCALES)("%s: /demos lists both /s/northline and /s/northline-film as separate cards", async (l) => {
    const hrefs = portalCopy[l].demos.map((d) => d.href);
    expect(hrefs).toContain("/s/northline");
    expect(hrefs).toContain("/s/northline-film");
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(await getSite("northline")).not.toBeNull();
    expect(await getSite("northline-film")).not.toBeNull();
  });
});
