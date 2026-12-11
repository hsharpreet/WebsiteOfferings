import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

// Regression (Q1, 2026-12-11): with reduced motion the first client render differed from the
// server HTML and React threw #418 on the home page.

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

/** Renders the home page with fresh modules, so libraries re-check whether there is a `window`. */
async function renderHome() {
  vi.resetModules();
  const { HomeView } = await import("@/components/portal/HomeView");
  return renderToString(createElement(HomeView));
}

afterEach(() => vi.unstubAllGlobals());

describe("home page hydration", () => {
  it("first render with reduced motion matches the server HTML", async () => {
    // The browser-like render goes first: `motion` checks for `window` once, when first imported.
    vi.stubGlobal("window", {
      matchMedia: (query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        addEventListener: () => {},
        removeEventListener: () => {},
        addListener: () => {},
        removeListener: () => {},
      }),
      addEventListener: () => {},
      removeEventListener: () => {},
    });
    const client = await renderHome();

    vi.unstubAllGlobals();
    const server = await renderHome();

    // The star canvas is in the server HTML, so the first client render must have it too.
    expect(client).toContain("portal-stars");
    expect(client).toBe(server);
  }, 30_000);
});
