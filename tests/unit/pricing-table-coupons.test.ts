// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PricingTable } from "@/components/portal/PricingTable";
import { LocaleProvider } from "@/lib/i18n/context";
import { PROMO_CODES } from "@/lib/pricing";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/link", () => ({
  default: ({ href, className, children }: { href: string; className?: string; children: ReactNode }) =>
    createElement("a", { href, className }, children),
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => {
    root.unmount();
  });
  container.remove();
  localStorage.clear();
});

async function renderPricing(locale: "en" | "fr" | "es") {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(
      createElement(
        LocaleProvider,
        null,
        createElement(PricingTable, { locale, now: Date.parse("2026-12-02T12:00:00Z") }),
      ),
    );
  });
}

describe("PricingTable two-line coupon layout (r96)", () => {
  it.each(["en", "fr", "es"] as const)(
    "renders CHRISTMAS50 and CHRISTMAS60 on separate lines in the banner and plan cards (%s)",
    async (locale) => {
      await renderPricing(locale);

      const promoLines = [...container.querySelectorAll(".pt-promo-list > .pt-promo-item")];
      expect(promoLines).toHaveLength(2);
      expect(promoLines[0].textContent).toContain(PROMO_CODES.monthly);
      expect(promoLines[0].textContent).not.toContain(PROMO_CODES.prepaid);
      expect(promoLines[1].textContent).toContain(PROMO_CODES.prepaid);
      expect(promoLines[1].textContent).not.toContain(PROMO_CODES.monthly);

      const stacks = [...container.querySelectorAll(".pt-col .pt-price-stack")];
      // (3 plans + the Website + Booking example card) x 2 price rows (setup + monthly) = 8 stacked price blocks
      expect(stacks).toHaveLength(8);
      for (const stack of stacks) {
        const rows = [...stack.querySelectorAll("p.pt-price")];
        expect(rows).toHaveLength(2);
        expect(rows[0].getAttribute("data-promo-code")).toBe(PROMO_CODES.monthly);
        expect(rows[1].getAttribute("data-promo-code")).toBe(PROMO_CODES.prepaid);
      }
    },
  );
});
