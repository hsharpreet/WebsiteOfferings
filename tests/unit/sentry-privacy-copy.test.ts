import { describe, expect, it } from "vitest";
import { legalCopy } from "@/lib/i18n/legal";

/** WEB-130: the privacy page "Where your information is stored" names Sentry (US) in EN, FR and ES. */
describe.each([
  ["en", "Where your information is stored", "United States", ["error reports", "email addresses", "phone numbers", "form contents"]],
  ["fr", "Où vos renseignements sont conservés", "États-Unis", ["rapports d'erreur", "adresses courriel", "numéros de téléphone", "formulaires"]],
  ["es", "Dónde se guarda su información", "Estados Unidos", ["informes de errores", "direcciones de correo", "números de teléfono", "formularios"]],
] as const)("privacy copy (%s)", (lang, heading, country, phrases) => {
  const copy = legalCopy[lang];
  const sections = Object.values(copy)
    .filter(Array.isArray)
    .flat() as { h?: string; p?: string }[];
  const section = sections.find((s) => s.h === heading);

  it("names Sentry as a United States service and says what is removed", () => {
    expect(section?.p).toContain("Sentry");
    const sentence = section!.p!.slice(section!.p!.indexOf("Sentry"));
    expect(sentence).toContain(country);
    for (const phrase of phrases) expect(sentence).toContain(phrase);
  });

  it("shows the 5 December 2026 update date", () => {
    expect(copy.updated).toMatch(/5 (December|décembre|de diciembre de) 2026/);
  });
});
