import { describe, expect, it } from "vitest";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { portalCopy } from "@/lib/i18n/portal";
import { supportCopy } from "@/lib/i18n/support";
import { whatYouGetCopy } from "@/lib/i18n/what-you-get";
import { PRICING } from "@/lib/pricing";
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
