import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MailingAddress } from "@/components/legal/MailingAddress";
import { appendEmailFooter, sendEmail } from "@/lib/email";
import { intakeCopy, payRenewalLine } from "@/lib/i18n/intake";
import { legalCopy, privacyWhoWeAre } from "@/lib/i18n/legal";
import { pagesCopy } from "@/lib/i18n/pages";
import { computeQuote, MAILING_ADDRESS } from "@/lib/pricing";

const SAMPLE_ADDRESS = "100 Main St SW, Suite 200, Calgary, AB T2P 1A1";
/** Owner-confirmed registered address (run 54). The apostrophe must survive HTML and plain text. */
const CONFIRMED_ADDRESS = "10 Rue D'Edimbourg, Laval, QC H7M 1M9";
const NOW = Date.UTC(2026, 10, 27, 18); // 27 Nov 2026, while CHRISTMAS runs

/** React escapes `'` to `&#x27;` in HTML text. Browsers show that as an apostrophe. */
function decodeHtmlApostrophe(html: string): string {
  return html.replace(/&#x27;|&#39;|&apos;/g, "'");
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Run 53 legal gaps: MAILING_ADDRESS constant and wiring", () => {
  it("exports the owner-confirmed registered mailing address, apostrophe included", () => {
    expect(MAILING_ADDRESS).toBe(CONFIRMED_ADDRESS);
    expect(MAILING_ADDRESS).toContain("D'Edimbourg");
  });

  it("shows the confirmed address in the footer, messaging, privacy (EN/FR/ES) and plain-text email", () => {
    const footerHtml = renderToStaticMarkup(createElement(MailingAddress));
    expect(footerHtml).toContain("D&#x27;Edimbourg");
    expect(footerHtml).not.toContain("&amp;#");
    expect(decodeHtmlApostrophe(footerHtml)).toBe(`<p>${CONFIRMED_ADDRESS}</p>`);

    const messagingHtml = renderToStaticMarkup(
      createElement(MailingAddress, { prefix: "Mailing address: ", className: "mt-3" }),
    );
    expect(decodeHtmlApostrophe(messagingHtml)).toBe(`<p class="mt-3">Mailing address: ${CONFIRMED_ADDRESS}</p>`);

    expect(privacyWhoWeAre("en")).toContain(`Mailing address: ${CONFIRMED_ADDRESS}.`);
    expect(privacyWhoWeAre("fr")).toContain(`Adresse postale : ${CONFIRMED_ADDRESS}.`);
    expect(privacyWhoWeAre("es")).toContain(`Dirección postal: ${CONFIRMED_ADDRESS}.`);
    expect(legalCopy.en.privacy[0].p).toContain(CONFIRMED_ADDRESS);
    expect(legalCopy.fr.privacy[0].p).toContain(CONFIRMED_ADDRESS);
    expect(legalCopy.es.privacy[0].p).toContain(CONFIRMED_ADDRESS);

    const email = appendEmailFooter("Hi Jordan.");
    expect(email).toBe(
      "Hi Jordan.\n\n--\nBookfront (Tru Agentic AI Inc.) · Contact details: https://bookfront.ca/about#contact",
    );
    expect(email).not.toContain("Edimbourg");
    expect(email).not.toContain(CONFIRMED_ADDRESS);
  });

  it("MailingAddress renders nothing when empty and renders the address when set", () => {
    expect(renderToStaticMarkup(createElement(MailingAddress, { address: "" }))).toBe("");
    expect(renderToStaticMarkup(createElement(MailingAddress, { address: "   " }))).toBe("");
    expect(renderToStaticMarkup(createElement(MailingAddress, { address: "", prefix: "Mailing address: " }))).toBe("");

    const footerHtml = renderToStaticMarkup(createElement(MailingAddress, { address: SAMPLE_ADDRESS, className: "text-sm" }));
    expect(footerHtml).toBe(`<p class="text-sm">${SAMPLE_ADDRESS}</p>`);

    const messagingHtml = renderToStaticMarkup(
      createElement(MailingAddress, { address: SAMPLE_ADDRESS, prefix: "Mailing address: ", className: "mt-3" }),
    );
    expect(messagingHtml).toBe(`<p class="mt-3">Mailing address: ${SAMPLE_ADDRESS}</p>`);
  });

  it("shows the address only on /about#contact and /messaging, not in the shared footer (R1)", () => {
    const footerSrc = readFileSync(join(process.cwd(), "components/portal/PortalFooter.tsx"), "utf8");
    const aboutSrc = readFileSync(join(process.cwd(), "components/portal/AboutView.tsx"), "utf8");
    const messagingSrc = readFileSync(join(process.cwd(), "app/messaging/page.tsx"), "utf8");
    expect(footerSrc).not.toContain("MailingAddress");
    expect(aboutSrc).toContain("<MailingAddress");
    expect(aboutSrc.indexOf('id="contact"')).toBeLessThan(aboutSrc.indexOf("<MailingAddress"));
    expect(messagingSrc).toContain("<MailingAddress");
    expect(pagesCopy.en.about.addressLabel).toBe("Mailing address");
    expect(pagesCopy.fr.about.addressLabel).toBe("Adresse postale");
  });

  it("appendEmailFooter links to the contact details and never prints the street address", () => {
    const body = "Hi Jordan,\n\nThanks for your order.";
    const withFooter = appendEmailFooter(body);
    expect(withFooter).toBe(
      `${body}\n\n--\nBookfront (Tru Agentic AI Inc.) · Contact details: https://bookfront.ca/about#contact`,
    );
    expect(appendEmailFooter(`${body}\n\n`)).toBe(withFooter);
    expect(withFooter).not.toContain(MAILING_ADDRESS);
  });

  it("sendEmail uses appendEmailFooter on every outgoing email", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test_key");
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ id: "em_1" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const ok = await sendEmail({ to: ["a@example.com"], subject: "Hello", text: "Body text" });
    expect(ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const payload = JSON.parse(String((fetchMock.mock.calls[0]?.[1] as RequestInit).body)) as { text: string };
    expect(payload.text).toBe(appendEmailFooter("Body text"));
    expect(payload.text).toContain("https://bookfront.ca/about#contact");
    expect(payload.text).not.toContain("Edimbourg");
  });
});

describe("Run 53 legal gaps: Privacy officer, Privacy address, and Terms (EN/FR/ES)", () => {
  it("Privacy 'who we are' names the privacy officer (no personal name) and toggles mailing address cleanly in EN/FR/ES", () => {
    for (const locale of ["en", "fr", "es"] as const) {
      const empty = privacyWhoWeAre(locale, "");
      const filled = privacyWhoWeAre(locale, SAMPLE_ADDRESS);
      const trailingDot = privacyWhoWeAre(locale, `${SAMPLE_ADDRESS}.`);

      expect(empty).not.toContain("  ");
      expect(empty).not.toMatch(/Mailing address|Adresse postale|Dirección postal/);
      expect(filled).toContain(SAMPLE_ADDRESS);
      expect(trailingDot).not.toContain("..");
      expect(empty).not.toMatch(/Harpreet|Harry/i);
      expect(empty).toContain("Tru Agentic AI Inc.");
      expect(empty).toContain("hello@bookfront.ca");
    }

    expect(legalCopy.en.privacy[0].p).toContain("Privacy officer: the owner of Tru Agentic AI Inc., hello@bookfront.ca");
    expect(legalCopy.fr.privacy[0].p).toContain(
      "Responsable de la protection des renseignements personnels : le propriétaire de Tru Agentic AI Inc., hello@bookfront.ca",
    );
    expect(legalCopy.es.privacy[0].p).toContain(
      "Responsable de privacidad: el propietario de Tru Agentic AI Inc., hello@bookfront.ca",
    );
  });

  it("Terms include 18+/business, copyright notice-and-notice, data processing (60 days), and bumped date in EN/FR/ES", () => {
    expect(legalCopy.en.updated).toBe("Updated 5 December 2026");
    expect(legalCopy.fr.updated).toBe("Mis à jour le 5 décembre 2026");
    expect(legalCopy.es.updated).toBe("Actualizado el 5 de diciembre de 2026");

    const enTerms = legalCopy.en.terms.map((s) => s.p).join("\n");
    expect(enTerms).toContain("You must be 18 or older and order for a business.");
    expect(enTerms).toContain(
      "If you believe content on a site we host infringes your copyright, email hello@bookfront.ca. We forward notices as Canada's Copyright Act requires.",
    );
    expect(enTerms).toContain(
      "For a shop's booking site, we handle its customers' booking details on the shop's behalf, only to run the service, and delete them within 60 days after the shop cancels unless the law requires us to keep them.",
    );

    const frTerms = legalCopy.fr.terms.map((s) => s.p).join("\n");
    expect(frTerms).toContain("18 ans ou plus");
    expect(frTerms).toContain("Loi sur le droit d'auteur du Canada");
    expect(frTerms).toContain("60 jours");

    const esTerms = legalCopy.es.terms.map((s) => s.p).join("\n");
    expect(esTerms).toContain("18 años o más");
    expect(esTerms).toContain("Ley de Derechos de Autor de Canadá");
    expect(esTerms).toContain("60 días");
  });
});

describe("Run 53 legal gaps: renewal line above the Pay button (EN/FR/ES)", () => {
  it("formats monthly renewal without a code and from month 13 with CHRISTMAS across EN/FR/ES", () => {
    const basic = computeQuote({ plan: "website_basic", addons: [], delivery: "standard", code: "", now: NOW });
    const booking = computeQuote({ plan: "website", addons: [], delivery: "standard", code: "", now: NOW });
    const bookingXmas = computeQuote({ plan: "website", addons: [], delivery: "standard", code: "CHRISTMAS", now: NOW });
    const withExtras = computeQuote({
      plan: "website",
      addons: [],
      delivery: "standard",
      domain: "managed",
      teamMembers: 2,
      code: "CHRISTMAS",
      now: NOW,
    });

    expect(payRenewalLine(intakeCopy.en, basic)).toBe("Renews monthly at $40 + GST. Cancel anytime.");
    expect(payRenewalLine(intakeCopy.en, booking)).toBe("Renews monthly at $81 + GST. Cancel anytime.");
    expect(payRenewalLine(intakeCopy.en, bookingXmas)).toBe("Renews monthly at $81 + GST from month 13. Cancel anytime.");
    expect(payRenewalLine(intakeCopy.en, withExtras)).toMatch(/^Renews monthly at \$\d+(\.\d\d)? \+ GST from month 13\. Cancel anytime\.$/);
    expect(payRenewalLine(intakeCopy.en, withExtras)).not.toContain("$81 ");

    expect(payRenewalLine(intakeCopy.fr, booking)).toBe("Renouvellement mensuel à 81 $ + TPS. Annulez en tout temps.");
    expect(payRenewalLine(intakeCopy.fr, bookingXmas)).toBe(
      "Renouvellement mensuel à 81 $ + TPS à partir du 13e mois. Annulez en tout temps.",
    );

    expect(payRenewalLine(intakeCopy.es, booking)).toBe("Se renueva mensualmente a $81 + GST. Cancele cuando quiera.");
    expect(payRenewalLine(intakeCopy.es, bookingXmas)).toBe(
      "Se renueva mensualmente a $81 + GST desde el mes 13. Cancele cuando quiera.",
    );

    const booking50 = computeQuote({ plan: "website", addons: [], delivery: "standard", code: "CHRISTMAS50", now: NOW });
    expect(payRenewalLine(intakeCopy.en, booking50)).toBe(
      "Renews monthly at $40.50 + GST (months 2–12), then $81 + GST from month 13. Cancel anytime.",
    );
    expect(payRenewalLine(intakeCopy.fr, booking50)).toContain("40,50");
    expect(payRenewalLine(intakeCopy.fr, booking50)).toContain("81");
    expect(payRenewalLine(intakeCopy.es, booking50)).toContain("$40.50");
    expect(payRenewalLine(intakeCopy.es, booking50)).toContain("$81");
  });

  it("renders payRenewalLine directly above the Pay button in IntakeForm", () => {
    const src = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
    const renewalIdx = src.indexOf("payRenewalLine(c, quote)");
    const payBtnIdx = src.indexOf("t.pay($(quote.todayPayable))");
    expect(renewalIdx).toBeGreaterThan(-1);
    expect(payBtnIdx).toBeGreaterThan(renewalIdx);
  });
});
