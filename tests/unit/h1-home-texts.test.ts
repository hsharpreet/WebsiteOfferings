import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomeView } from "@/components/portal/HomeView";
import { homeTextsLayout, type HomeTextsLayout } from "@/lib/site/home-layout";
import { proxy } from "@/proxy";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }),
  useSearchParams: () => new URLSearchParams(),
}));

const html = (textsLayout?: HomeTextsLayout) => renderToStaticMarkup(createElement(HomeView, { now: 0, textsLayout }));
const rewrite = (path: string) =>
  proxy(new NextRequest(`http://localhost:3000${path}`, { headers: { host: "localhost:3000" } })).headers.get(
    "x-middleware-rewrite",
  );

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("HOME_TEXTS_LAYOUT", () => {
  it("reads below and side; anything else is off", () => {
    expect(homeTextsLayout("below")).toBe("below");
    expect(homeTextsLayout(" Side ")).toBe("side");
    for (const v of ["off", "", "both", undefined]) expect(homeTextsLayout(v)).toBe("off");
  });

  it("off leaves the home page without the texts", () => {
    expect(html("off")).toBe(html());
    expect(html()).not.toContain("home-texts");
    expect(html()).not.toContain("ah-hero-side");
  });

  it("below puts the strip right after the hero", () => {
    const out = html("below");
    expect(out).toContain("What your clients get");
    expect(out).not.toContain("ah-hero-side");
    expect(out.indexOf('id="home-texts"')).toBeGreaterThan(out.indexOf("ah-hero-show"));
    expect(out.indexOf('id="home-texts"')).toBeLessThan(out.indexOf('aria-labelledby="ah-plans-title"'));
  });

  it("side puts the texts inside the hero, after the demo", () => {
    const out = html("side");
    expect(out).toContain("ah-hero-side");
    expect(out.indexOf("ah-hero-texts")).toBeGreaterThan(out.indexOf("ah-hero-show"));
    expect(out.match(/id="home-texts"/g)).toHaveLength(1);
  });

  it.each(["below", "side"])("proxy shows the %s variant at /", (layout) => {
    vi.stubEnv("HOME_TEXTS_LAYOUT", layout);
    expect(rewrite("/")).toContain(`/home-layout/${layout}`);
    expect(rewrite("/pricing")).toBeNull();
  });

  it("proxy leaves / alone by default and hides the variant paths", () => {
    vi.stubEnv("HOME_TEXTS_LAYOUT", "nonsense");
    expect(rewrite("/")).toBeNull();
    expect(rewrite("/home-layout/side")).toContain("/not-found");
  });
});
