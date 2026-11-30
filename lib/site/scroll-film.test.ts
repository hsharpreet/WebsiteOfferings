import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ScrollFilm } from "@/components/site/ScrollFilm";
import { northlineFilm } from "@/lib/demo/northline-film";
import { demoHasLocale, localizeDemo } from "@/lib/i18n/demo";
import { getSite } from "@/lib/site/get-site";
import {
  SCROLL_FILM_MAX_DPR,
  beatOpacity,
  buildCoarseFineOrder,
  capDevicePixelRatio,
  clampProgress,
  findNearestLoadedFrame,
  formatFrameUrl,
  progressToFrameIndex,
  shouldUseStillFallback,
  stepDampedProgress,
} from "@/lib/site/scroll-film";

describe("ScrollFilm progress -> frame mapping", () => {
  it("clamps progress safely across out-of-range and non-finite inputs", () => {
    expect(clampProgress(-0.5)).toBe(0);
    expect(clampProgress(0)).toBe(0);
    expect(clampProgress(0.42)).toBe(0.42);
    expect(clampProgress(1)).toBe(1);
    expect(clampProgress(1.8)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(Number.POSITIVE_INFINITY)).toBe(0);
  });

  it("maps [0..1] scroll progress to 0-based frame indices", () => {
    expect(progressToFrameIndex(0, 60)).toBe(0);
    expect(progressToFrameIndex(1, 60)).toBe(59);
    expect(progressToFrameIndex(0.5, 60)).toBe(30); // Math.round(0.5 * 59) = 30
    expect(progressToFrameIndex(-0.2, 60)).toBe(0);
    expect(progressToFrameIndex(1.4, 60)).toBe(59);
    expect(progressToFrameIndex(Number.NaN, 60)).toBe(0);
    expect(progressToFrameIndex(0.7, 1)).toBe(0);
    expect(progressToFrameIndex(0.7, 0)).toBe(0);
  });

  it("formats 1-based zero-padded frame URLs", () => {
    expect(formatFrameUrl("/demo/scroll-film/desktop/frame_{n}.webp", 0)).toBe(
      "/demo/scroll-film/desktop/frame_001.webp"
    );
    expect(formatFrameUrl("/demo/scroll-film/phone/frame_{n}.webp", 59)).toBe(
      "/demo/scroll-film/phone/frame_060.webp"
    );
    expect(formatFrameUrl("/f_{n}.webp", 4, 3, false)).toBe("/f_004.webp");
  });
});

describe("ScrollFilm coarse-then-fine preloading & damping", () => {
  it("builds a coarse-then-fine order visiting every frame exactly once", () => {
    const order = buildCoarseFineOrder(60, 4);
    expect(order).toHaveLength(60);
    expect(new Set(order).size).toBe(60);
    // Poster frame 0 first, then every 4th frame, then last frame 59
    expect(order[0]).toBe(0);
    expect(order.slice(1, 6)).toEqual([4, 8, 12, 16, 20]);
    expect(order.indexOf(59)).toBeLessThan(order.indexOf(1));
  });

  it("falls back to the nearest loaded frame while coarse loading", () => {
    const loaded = new Array<boolean>(12).fill(false);
    expect(findNearestLoadedFrame(5, loaded)).toBe(-1);

    loaded[0] = true;
    loaded[4] = true;
    loaded[8] = true;
    expect(findNearestLoadedFrame(4, loaded)).toBe(4);
    expect(findNearestLoadedFrame(5, loaded)).toBe(4);
    expect(findNearestLoadedFrame(7, loaded)).toBe(8);
    // Exact tie (6 is 2 from 4 and 2 from 8) prefers earlier frame 4
    expect(findNearestLoadedFrame(6, loaded)).toBe(4);
  });

  it("damps progress smoothly and settles once within epsilon", () => {
    const s1 = stepDampedProgress(0, 1, 0.2);
    expect(s1.next).toBeCloseTo(0.2, 5);
    expect(s1.settled).toBe(false);

    const s2 = stepDampedProgress(0.9998, 1, 0.2, 0.0005);
    expect(s2.next).toBe(1);
    expect(s2.settled).toBe(true);
  });

  it("caps devicePixelRatio at 2", () => {
    expect(capDevicePixelRatio(undefined)).toBe(1);
    expect(capDevicePixelRatio(0)).toBe(1);
    expect(capDevicePixelRatio(1.5)).toBe(1.5);
    expect(capDevicePixelRatio(3)).toBe(SCROLL_FILM_MAX_DPR);
  });
});

describe("ScrollFilm reduced-motion, saveData, and caption beats", () => {
  it("enables single-still fallback for reduced motion, saveData, or 2G networks", () => {
    expect(shouldUseStillFallback({ prefersReducedMotion: true })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, saveData: true })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, effectiveType: "2g" })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, effectiveType: "slow-2g" })).toBe(true);
    expect(
      shouldUseStillFallback({ prefersReducedMotion: false, saveData: false, effectiveType: "4g" })
    ).toBe(false);
  });

  it("computes smooth beat opacities across scroll points", () => {
    expect(beatOpacity(0, 0, 0.38)).toBe(1);
    expect(beatOpacity(0.5, 0, 0.38)).toBe(0);
    expect(beatOpacity(0.5, 0.32, 0.7)).toBe(1);
    expect(beatOpacity(0.34, 0.32, 0.7, 0.08)).toBeCloseTo(0.25, 2);
    expect(beatOpacity(1, 0.64, 1)).toBe(1);
  });

  it("renders a single still <picture> with no <canvas> and real HTML headline/CTA on the reduced-motion / SSR path", () => {
    const html = renderToStaticMarkup(
      React.createElement(ScrollFilm, {
        eyebrow: "The craft",
        headline: "From cold steel to the chair.",
        cta: React.createElement("button", { type: "button" }, "Book a cut"),
        desktopPattern: "/demo/scroll-film/desktop/frame_{n}.webp",
        phonePattern: "/demo/scroll-film/phone/frame_{n}.webp",
        frameCount: 60,
        posterAlt: "Barber shears and brass clipper on dark stone.",
        beats: [
          { eyebrow: "01", title: "Hand-honed shears", body: "Steel blades.", start: 0, end: 0.5 },
          { eyebrow: "02", title: "Leather chair", body: "Warm light.", start: 0.5, end: 1 },
        ],
      })
    );

    expect(html).toContain('data-scroll-film-mode="still"');
    expect(html).not.toContain("<canvas");
    expect(html).toContain("/demo/scroll-film/phone/frame_001.webp");
    expect(html).toContain("/demo/scroll-film/desktop/frame_001.webp");
    expect(html).toContain('media="(max-width: 767px)"');
    expect(html).toContain("From cold steel to the chair.");
    expect(html).toContain("Book a cut");
    expect(html).toContain("Hand-honed shears");
    expect(html).toContain("Leather chair");
  });

  it("registers /s/northline-film as a barbershop scroll-film demo with French support", async () => {
    const site = await getSite("northline-film");
    expect(site).not.toBeNull();
    expect(site?.signatureScene).toBe("scroll_film");
    expect(site?.isDemo).toBe(true);
    expect(demoHasLocale("northline-film", "fr")).toBe(true);
    const fr = localizeDemo(northlineFilm, "fr");
    expect(fr.content.hero.ctaLabel).toBe("Réserver une coupe");
  });
});
