// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, createElement, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DemosView } from "@/components/portal/DemosView";
import { LocaleProvider } from "@/lib/i18n/context";
import { demosP10Copy } from "@/lib/i18n/demos-p10";
import { portalCopy } from "@/lib/i18n/portal";
import { PROMO_CODES } from "@/lib/pricing";
import { getSite } from "@/lib/site/get-site";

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
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
    onchange: null,
  })) as unknown as typeof window.matchMedia;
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

// 2026-12-13: the CHRISTMAS50 promo is live.
const NOW = Date.UTC(2026, 11, 13, 18, 0, 0);

async function renderDemos(locale: "en" | "fr" | "es" = "en") {
  localStorage.setItem("bookfront_locale", locale);
  await act(async () => {
    root.render(createElement(LocaleProvider, null, createElement(DemosView, { now: NOW })));
  });
}

describe("DemosView product layout (P10)", () => {
  it("shows three equal product tiles, then the combo, then the design add-on", async () => {
    await renderDemos("en");
    const trio = [...container.querySelectorAll(".demo-trio > .demo-product")].map((el) => el.id);
    expect(trio).toEqual(["website", "booking", "ai"]);
    const all = [...container.querySelectorAll(".demo-board .demo-product")].map((el) => el.id);
    expect(all).toEqual(["website", "booking", "ai", "combo", "animated"]);

    const website = container.querySelector("#website") as HTMLElement;
    const booking = container.querySelector("#booking") as HTMLElement;
    const ai = container.querySelector("#ai") as HTMLElement;
    const combo = container.querySelector("#combo") as HTMLElement;
    const animated = container.querySelector("#animated") as HTMLElement;

    expect(website.querySelector('a.portal-demo-tile[href="/s/paws-pantry"]')).toBeTruthy();
    expect(website.querySelector('a[href="/s/paws-pantry-fr"]')).toBeTruthy();
    expect(booking.querySelector('a.portal-demo-tile[href="/book/royal-fades"]')).toBeTruthy();
    expect(container.querySelector('a[href*="northside-fades"]')).toBeNull();
    expect(combo.querySelector('a.portal-demo-tile[href="/s/stillwater"]')).toBeTruthy();
    expect(animated.querySelectorAll("a.portal-demo-tile").length).toBe(portalCopy.en.demos.length);
    expect(ai.querySelector('a[href="/ai-receptionist"]')).toBeTruthy();
    expect(ai.querySelector('a[href="/pricing#plan-ai"]')).toBeTruthy();
    expect(website.querySelector('a[href="/pricing#plan-basic"]')).toBeTruthy();
    expect(booking.querySelector('a[href="/pricing#plan-booking"]')).toBeTruthy();
    // The AI tile plays the sample call.
    expect(ai.querySelector("#sample-call")).toBeTruthy();
  });

  it("P12: the booking example is Royal Fades as a demo with no real phone number", async () => {
    await renderDemos("en");
    expect(container.querySelector('a[href="/book/royal-fades"]')).toBeTruthy();
    expect(container.innerHTML).not.toContain("524-0786");
    const site = await getSite("royal-fades");
    expect(site?.isDemo).toBe(true);
    expect(JSON.stringify(site)).not.toContain("524");
    // The Northside Fades site file stays, only the /demos link is gone.
    expect((await getSite("northside-fades"))?.isDemo).toBe(true);
  });

  it("shows the CHRISTMAS50 price with the regular price struck through, and the combo build", async () => {
    await renderDemos("en");
    for (const id of ["website", "booking", "ai"]) {
      const price = container.querySelector(`#${id} [data-demo-price]`) as HTMLElement;
      expect(price.querySelector("s.portal-price-was")).toBeTruthy();
      expect(price.querySelector(".deal-now")).toBeTruthy();
      expect(price.textContent).toContain(PROMO_CODES.monthly);
    }
    const build = container.querySelector("#combo [data-combo-build]") as HTMLElement;
    expect(build.textContent).toContain("10%");
    expect(build.querySelectorAll("s.portal-price-was").length).toBe(2);
  });

  it("the design add-on has no price and says it is quoted on request", async () => {
    await renderDemos("en");
    const animated = container.querySelector("#animated") as HTMLElement;
    expect(animated.textContent).toContain(demosP10Copy.en.design.quoted);
    expect(animated.querySelector("s.portal-price-was")).toBeNull();
    expect(animated.textContent).not.toMatch(/\$\d/);
  });

  it.each(["en", "fr", "es"] as const)("renders localized product names in %s", async (locale) => {
    await renderDemos(locale);
    const x = demosP10Copy[locale];
    expect(container.querySelector("#website .demo-group-title")?.textContent).toBe(x.products.website.name);
    expect(container.querySelector("#booking .demo-group-title")?.textContent).toBe(x.products.booking.name);
    expect(container.querySelector("#ai .demo-group-title")?.textContent).toBe(x.products.ai.name);
    expect(container.querySelector("#combo .demo-group-title")?.textContent).toBe(x.combo.name);
  });

  it("Home shows the CHRISTMAS60 tile again (P12), and the order summary has a separate bundle line", () => {
    const home = readFileSync(join(process.cwd(), "components/portal/HomeView.tsx"), "utf8");
    expect(home).toContain("offer.prepaidBody");
    expect(home).toContain("PROMO_CODES.prepaid");
    const form = readFileSync(join(process.cwd(), "components/intake/IntakeForm.tsx"), "utf8");
    expect(form).toContain("data-bundle-line");
  });

  it("CSS: equal tiles, no underlines inside tiles except 'Open this example', visible focus, wide desktop container", () => {
    const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
    const demoCss = css.slice(css.indexOf(".bookfront-portal .portal-section.demo-page"), css.indexOf("#custom-requests"));
    expect(demoCss).toContain(".demo-trio { grid-template-columns: repeat(3, minmax(0, 1fr)); }");
    expect(demoCss).toContain("a.portal-demo-tile * { text-decoration: none; }");
    expect(demoCss).toContain(".portal-demo-link { text-decoration: underline;");
    expect(demoCss).toContain("a.portal-demo-tile:focus-visible");
    expect(demoCss).not.toMatch(/\border\s*:/);
    const widthMatch = demoCss.match(/\.bookfront-portal\s+\.portal-section\.demo-page\s*\{[^}]*max-width:\s*(\d+)px/);
    expect(Number(widthMatch?.[1])).toBeGreaterThanOrEqual(1440);
    expect(demoCss).toContain("repeat(4, minmax(0, 1fr))");
  });
});
