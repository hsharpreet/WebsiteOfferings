// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemosView } from "@/components/portal/DemosView";
import { LocaleProvider } from "@/lib/i18n/context";
import { pagesCopy } from "@/lib/i18n/pages";
import { portalCopy } from "@/lib/i18n/portal";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

vi.mock("next/link", () => ({
  default: ({ href, className, children, lang }: { href: string; className?: string; children: ReactNode; lang?: string }) =>
    createElement("a", { href, className, lang }, children),
}));

vi.mock("next/navigation", () => ({
  usePathname: () => "/demos",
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

async function renderDemos(locale: "en" | "fr" | "es" = "en") {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(createElement(LocaleProvider, null, createElement(DemosView)));
  });
}

describe("DemosView product layout (WEB-115)", () => {
  it("groups demos into four labelled product sections with matching tile style and pricing links", async () => {
    await renderDemos("en");

    const website = container.querySelector("#website.demo-product-website") as HTMLElement;
    const booking = container.querySelector("#booking.demo-product-booking") as HTMLElement;
    const ai = container.querySelector("#ai.demo-product-ai") as HTMLElement;
    const animated = container.querySelector("#animated.demo-product-anim") as HTMLElement;

    expect(website).toBeTruthy();
    expect(booking).toBeTruthy();
    expect(ai).toBeTruthy();
    expect(animated).toBeTruthy();

    // DOM order puts Row 1 (website, booking) -> AI box -> Row 2 (animated) for mobile stacking.
    expect(website.compareDocumentPosition(booking) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(booking.compareDocumentPosition(ai) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ai.compareDocumentPosition(animated) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Row 1 uses the same .portal-demo-tile format as Row 2's 8 animated tiles.
    expect(website.querySelector('a.portal-demo-tile[href="/s/paws-pantry"]')).toBeTruthy();
    expect(website.querySelector('a[href="/s/paws-pantry-fr"]')).toBeTruthy();
    expect(booking.querySelector('a.portal-demo-tile[href="/s/stillwater"]')).toBeTruthy();
    expect(animated.querySelectorAll("a.portal-demo-tile").length).toBe(portalCopy.en.demos.length);

    // Right AI box keeps both the Custom AI Receptionist and Live Demo CTAs.
    expect(ai.querySelector('a[href="/ai-receptionist"]')).toBeTruthy();
    expect(ai.querySelector('a[href="/demo-shop"]')).toBeTruthy();

    // Every product section links directly to its price on /pricing.
    expect(website.querySelector('a[href="/pricing#plan-basic"]')).toBeTruthy();
    expect(booking.querySelector('a[href="/pricing#plan-booking"]')).toBeTruthy();
    expect(ai.querySelector('a[href="/pricing#plan-ai"]')).toBeTruthy();
    expect(animated.querySelector('a[href="/pricing#custom-requests"]')).toBeTruthy();
  });

  it.each(["en", "fr", "es"] as const)("renders localized product tags and tile labels in %s", async (locale) => {
    await renderDemos(locale);
    const d = pagesCopy[locale].demos;

    expect(container.querySelector("#website .demo-product-tag")?.textContent).toBe(d.productTags.website);
    expect(container.querySelector("#booking .demo-product-tag")?.textContent).toBe(d.productTags.booking);
    expect(container.querySelector("#ai .demo-product-tag")?.textContent).toBe(d.productTags.ai);
    expect(container.querySelector("#animated .demo-product-tag")?.textContent).toBe(d.productTags.animated);
    expect(container.querySelector("#website .portal-demo-badge")?.textContent).toBe(d.coreTiles.website.badge);
    expect(container.querySelector("#booking .portal-demo-badge")?.textContent).toBe(d.coreTiles.booking.badge);
  });

  it("stacks sections on mobile (380 px) in exact sequence: Product 1 -> Product 2 -> Product 3 -> Animated", async () => {
    await renderDemos("en");

    const sections = [...container.querySelectorAll(".demo-board .demo-product")];
    expect(sections.map((el) => el.id)).toEqual(["website", "booking", "ai", "animated"]);
    expect(sections.map((el) => el.querySelector(".demo-group-title")?.textContent)).toEqual([
      pagesCopy.en.demos.rows[0].plan,
      pagesCopy.en.demos.rows[1].plan,
      pagesCopy.en.demos.extrasTitle,
      pagesCopy.en.demos.animTitle,
    ]);
    expect(sections.map((el) => el.querySelector(".demo-product-tag")?.textContent)).toEqual([
      "Product 1 · Website",
      "Product 2 · Website + Booking",
      "Product 3 · Custom AI Receptionist",
      "Custom design add-on",
    ]);

    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const demoCss = css.slice(css.indexOf(".bookfront-portal .portal-section.demo-page"), css.indexOf("#custom-requests"));
    // No CSS order override reorders mobile sections out of DOM sequence.
    expect(demoCss).not.toMatch(/\border\s*:/);
    // Desktop container is widened to 1440-1520 px with 3-4 column animated tiles.
    const widthMatch = demoCss.match(/\.bookfront-portal\s+\.portal-section\.demo-page\s*\{[^}]*max-width:\s*(\d+)px/);
    expect(widthMatch).toBeTruthy();
    const maxWidth = Number(widthMatch?.[1]);
    expect(maxWidth).toBeGreaterThanOrEqual(1440);
    expect(maxWidth).toBeLessThanOrEqual(1520);
    expect(demoCss).toContain("repeat(3, minmax(0, 1fr))");
    expect(demoCss).toContain("repeat(4, minmax(0, 1fr))");
  });
});
