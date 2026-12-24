import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children?: ReactNode; href?: string }) =>
    createElement("a", { href }, children),
}));

import { OfferBar } from "@/components/portal/OfferBar";
import { PricingTable } from "@/components/portal/PricingTable";
import { intakeCopy } from "@/lib/i18n/intake";
import { COUPON_ENDS_MS, PROMO_CODES } from "@/lib/pricing";

/** 2027-01-31 23:59:59 and 2027-02-01 00:00:00 America/Edmonton. */
const lastSecond = COUPON_ENDS_MS - 1000;
const feb1 = COUPON_ENDS_MS;

describe("WEB-030 promo hides after the end", () => {
  it("hides the offer banner after 31 Jan 2027 23:59:59 Edmonton and shows the demo-4 wording on that second", () => {
    const open = renderToStaticMarkup(createElement(OfferBar, { now: lastSecond }));
    const shut = renderToStaticMarkup(createElement(OfferBar, { now: feb1 }));
    // P8: the live wording on one line, no two-offer 50%/60% text.
    expect(open).toContain(`${PROMO_CODES.monthly}: 50% off setup and 12 months, to Jan 31 or the first 100 businesses. See codes`);
    expect(open).toContain("New Year: 50% off with a code. See terms");
    expect(open).not.toContain("60%");
    expect(open).toContain("ah-offer");
    expect(shut).toBe("");
  });

  it("hides the pricing promo line after the end and keeps the monthly code (not the prepaid one) until then", () => {
    const open = renderToStaticMarkup(createElement(PricingTable, { now: lastSecond }));
    const shut = renderToStaticMarkup(createElement(PricingTable, { now: feb1 }));
    expect(open).toContain("pt-promo");
    expect(open).toContain(PROMO_CODES.monthly);
    expect(open).not.toContain(PROMO_CODES.prepaid);
    expect(open).not.toContain("CHRISTMAS");
    expect(open).toContain("Launch prices end January 31. Prices go up on February 1, 2027.");
    expect(shut).not.toContain("pt-promo");
    expect(shut).not.toContain("CHRISTMAS");
    expect(shut).not.toContain(PROMO_CODES.monthly);
    expect(shut).not.toContain("February 1, 2027");
  });

  it("shows the 1 small edit a month feature on Custom Website in EN, FR and ES (D-014)", () => {
    const en = renderToStaticMarkup(createElement(PricingTable, { locale: "en", now: lastSecond }));
    const fr = renderToStaticMarkup(createElement(PricingTable, { locale: "fr", now: lastSecond }));
    const es = renderToStaticMarkup(createElement(PricingTable, { locale: "es", now: lastSecond }));
    expect(en).toContain("1 small edit a month included");
    expect(fr).toContain("1 petite modification par mois incluse");
    expect(es).toContain("1 cambio pequeño al mes incluido");
    expect(fr).toContain("Les prix augmentent le 1er février 2027.");
    expect(es).toContain("Los precios suben el 1 de febrero de 2027.");
  });
});

describe("checkout copy when the code has ended", () => {
  it("uses the same message in English, French and Spanish", () => {
    expect(intakeCopy.en.s5.codeEnded).toBe("This code has ended.");
    expect(intakeCopy.fr.s5.codeEnded).toBe("Ce code est terminé.");
    expect(intakeCopy.es.s5.codeEnded).toBe("Este código ha terminado.");
  });
});
