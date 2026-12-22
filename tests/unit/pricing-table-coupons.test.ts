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

async function renderPricing(locale: "en" | "fr" | "es", now = "2026-12-02T12:00:00Z") {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(
      createElement(LocaleProvider, null, createElement(PricingTable, { locale, now: Date.parse(now) })),
    );
  });
}

describe("PricingTable shows CHRISTMAS50 prices only (P9)", () => {
  it.each(["en", "fr", "es"] as const)("has one CHRISTMAS50 line, no 60% anywhere, a green code price per row (%s)", async (locale) => {
    await renderPricing(locale);

    const promoLines = [...container.querySelectorAll(".pt-promo-list > .pt-promo-item")];
    expect(promoLines).toHaveLength(1);
    expect(promoLines[0].textContent).toContain(PROMO_CODES.monthly);
    expect(container.textContent).not.toContain(PROMO_CODES.prepaid);
    expect(container.textContent).not.toMatch(/60\s?%/);

    const prices = [...container.querySelectorAll(".pt-col p.pt-price")];
    // (3 plans + the Website + Booking card) x (setup + monthly) = 8 price rows
    expect(prices).toHaveLength(8);
    for (const p of prices) {
      expect(p.getAttribute("data-promo-code")).toBe(PROMO_CODES.monthly);
      expect(p.querySelector("s.pt-was")).not.toBeNull();
      expect(p.querySelector(".pt-now")).not.toBeNull();
      expect(p.querySelector(".pt-tag-code")?.textContent).toContain(PROMO_CODES.monthly);
    }
  });

  it("shows the Website + Booking build with the 10% bundle (setup and monthly)", async () => {
    await renderPricing("en");
    const setup = container.querySelector('[data-bundle-build="setup"]')?.textContent ?? "";
    const monthly = container.querySelector('[data-bundle-build="monthly"]')?.textContent ?? "";
    expect(setup).toBe("Website $200 + Booking $200 − 10% bundle = $360");
    expect(monthly).toBe("Website $20 + Booking $25 − 10% bundle = $40.50/mo");
  });

  it("switches back to regular prices after the promo ends", async () => {
    await renderPricing("en", "2027-02-05T12:00:00Z");
    expect(container.querySelector(".pt-promo")).toBeNull();
    expect(container.querySelector("[data-promo-code]")).toBeNull();
    expect(container.querySelector(".pt-tag-code")).toBeNull();
    expect(container.querySelector('[data-bundle-build="setup"]')?.textContent).toBe(
      "Website $400 + Booking $400 − 10% bundle = $720",
    );
  });
});
