// @vitest-environment jsdom
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PricingDetailsView } from "@/components/portal/PricingDetailsView";
import { PricingTable } from "@/components/portal/PricingTable";
import { PricingView } from "@/components/portal/PricingView";
import { LocaleProvider } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { pricingTableCopy } from "@/lib/i18n/pricing-table";
import { PROMO_CODES } from "@/lib/pricing";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/link", () => ({
  default: ({ href, className, children }: { href: string; className?: string; children: ReactNode }) =>
    createElement("a", { href, className }, children),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/pricing",
}));

vi.mock("@/components/portal/PortalShell", () => ({
  PortalShell: ({ children }: { children: ReactNode }) => createElement("div", { "data-shell": "portal" }, children),
  Flow: ({ children }: { children: ReactNode }) => createElement("section", null, children),
  FlowIntro: ({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) =>
    createElement("div", null, createElement("h1", null, title), createElement("p", null, lead), children),
  FlowBlock: ({ title, children }: { title?: string; children?: ReactNode }) =>
    createElement("div", null, title ? createElement("h2", null, title) : null, children),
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

async function renderWithLocale(locale: "en" | "fr" | "es", node: ReactNode) {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(createElement(LocaleProvider, null, node));
  });
}

describe("Simpler /pricing tiles and /pricing/details (WEB-118 / r99)", () => {
  it.each(["en", "fr", "es"] as const)(
    "renders 3-5 key items per tile with an accessible toggle that unfolds the rest inside the same tile (%s)",
    async (locale) => {
      await renderWithLocale(
        locale,
        createElement(PricingTable, { locale, compact: true, now: Date.parse("2026-12-02T12:00:00Z") }),
      );

      const copy = pricingTableCopy[locale];
      // 3 plans + the Website + Booking example card (D-030, no key list or toggle of its own)
      expect(container.querySelectorAll("article.pt-col")).toHaveLength(4);
      const cols = [...container.querySelectorAll('article.pt-col:not([data-plan="bundle"])')];
      expect(cols).toHaveLength(3);

      for (const col of cols) {
        // P9: one CHRISTMAS50 price per row (setup + monthly), no 60% stack
        expect(col.querySelectorAll(".pt-price-stack")).toHaveLength(0);
        expect(col.querySelectorAll(`p.pt-price[data-promo-code="${PROMO_CODES.monthly}"]`)).toHaveLength(2);
        expect(col.textContent).toContain(PROMO_CODES.monthly.slice(0, 0));

        // 3-5 key points visible by default
        const items = col.querySelectorAll(".pt-key-list > .pt-key-item");
        expect(items.length).toBeGreaterThanOrEqual(3);
        expect(items.length).toBeLessThanOrEqual(5);

        // Toggle starts closed with aria-expanded="false" and no panel rendered yet
        const btn = col.querySelector<HTMLButtonElement>(".pt-more-toggle");
        expect(btn).not.toBeNull();
        expect(btn!.getAttribute("aria-expanded")).toBe("false");
        expect(btn!.textContent).toContain(copy.seeEverything);
        expect(col.querySelector(".pt-more-panel")).toBeNull();
      }

      // Click toggle on the AI tile only — expands inside that tile while other tiles stay closed
      const aiCol = container.querySelector('article.pt-col[data-plan="ai"]')!;
      const aiBtn = aiCol.querySelector<HTMLButtonElement>(".pt-more-toggle")!;
      await act(async () => {
        aiBtn.click();
      });

      expect(aiBtn.getAttribute("aria-expanded")).toBe("true");
      expect(aiBtn.textContent).toContain(copy.hideDetails);
      const panel = aiCol.querySelector(".pt-more-panel");
      expect(panel).not.toBeNull();
      // Folded pack details appear inside the same tile
      expect(panel!.textContent).toContain(copy.rows.extraTexts);
      expect(panel!.textContent).toContain(copy.rows.extraMinutes);
      expect(panel!.textContent).toContain("+100");

      // Other tiles remain closed
      expect(container.querySelector('article.pt-col[data-plan="basic"] .pt-more-panel')).toBeNull();
      expect(container.querySelector('article.pt-col[data-plan="booking"] .pt-more-panel')).toBeNull();
    },
  );

  it("keeps non-compact PricingTable (used on /leads and /pricing/details) fully expanded with no toggle", async () => {
    await renderWithLocale(
      "en",
      createElement(PricingTable, { locale: "en", now: Date.parse("2026-12-02T12:00:00Z") }),
    );
    expect(container.querySelectorAll(".pt-more-toggle")).toHaveLength(0);
    // 3 plans x (2 price rows + 6 feature rows) = 24 rows
    expect(container.querySelectorAll('.pt-col:not([data-plan="bundle"]) .pt-row')).toHaveLength(24);
  });

  it.each(["en", "fr", "es"] as const)(
    "/pricing links to /pricing/details and does not inline the optional extras table (%s)",
    async (locale) => {
      await renderWithLocale(locale, createElement(PricingView));
      const p = pagesCopy[locale].pricing;

      const detailsLink = container.querySelector<HTMLAnchorElement>('a[href="/pricing/details"]');
      expect(detailsLink).not.toBeNull();
      expect(detailsLink!.textContent).toContain(p.detailsLink);
      expect(container.querySelector(".portal-extras")).toBeNull();
      expect(container.querySelector("#custom-requests")).not.toBeNull();
    },
  );

  it.each(["en", "fr", "es"] as const)(
    "/pricing/details shows add-on packs, optional extras, full comparison, year-by-year rules, and back link (%s)",
    async (locale) => {
      await renderWithLocale(locale, createElement(PricingDetailsView));
      const p = pagesCopy[locale].pricing;

      expect(container.querySelector("h1")?.textContent).toBe(p.detailsTitle);
      const backLinks = [...container.querySelectorAll<HTMLAnchorElement>('a[href="/pricing"]')];
      expect(backLinks.length).toBeGreaterThanOrEqual(2);
      expect(backLinks[0].textContent).toContain(p.detailsBack);

      const tables = container.querySelectorAll(".portal-extras");
      expect(tables).toHaveLength(2);
      expect(container.textContent).toContain(p.detailsPackTexts);
      expect(container.textContent).toContain(p.detailsPackMinutes);
      expect(container.textContent).toContain(p.yearsTitle);
      expect(container.textContent).toContain(p.guaranteeTitle);
      // Full comparison table is expanded on /pricing/details
      expect(container.querySelectorAll(".pt-more-toggle")).toHaveLength(0);
      expect(container.querySelectorAll(".pt-col")).toHaveLength(4);
    },
  );
});
