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
import { COUPON_ENDS_MS } from "@/lib/pricing";

/** 2026-12-31 23:59:59 and 2027-01-01 00:00:00 America/Edmonton. */
const lastSecond = COUPON_ENDS_MS - 1000;
const jan1 = COUPON_ENDS_MS;

describe("WEB-030 promo hides after the end", () => {
  it("hides the offer banner after 31 Dec 2026 23:59:59 Edmonton and shows it on that second", () => {
    const open = renderToStaticMarkup(createElement(OfferBar, { now: lastSecond }));
    const shut = renderToStaticMarkup(createElement(OfferBar, { now: jan1 }));
    expect(open).toContain("CHRISTMAS");
    expect(open).toContain("portal-offer");
    expect(shut).toBe("");
  });

  it("hides the pricing promo line after the end and keeps it until then", () => {
    const open = renderToStaticMarkup(createElement(PricingTable, { now: lastSecond }));
    const shut = renderToStaticMarkup(createElement(PricingTable, { now: jan1 }));
    expect(open).toContain("pt-promo");
    expect(open).toContain("CHRISTMAS");
    expect(shut).not.toContain("pt-promo");
    expect(shut).not.toContain("CHRISTMAS");
  });
});

describe("checkout copy when the code has ended", () => {
  it("uses the same message in English, French and Spanish", () => {
    expect(intakeCopy.en.s5.codeEnded).toBe("This code has ended.");
    expect(intakeCopy.fr.s5.codeEnded).toBe("Ce code est terminé.");
    expect(intakeCopy.es.s5.codeEnded).toBe("Este código ha terminado.");
  });
});
