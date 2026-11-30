import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BookingProvider } from "@/components/booking/BookingContext";
import {
  BARBER_TURNTABLE_CENTER_INDEX,
  BARBER_TURNTABLE_DESKTOP_PATTERN,
  BARBER_TURNTABLE_FRAME_COUNT,
  BARBER_TURNTABLE_PHONE_PATTERN,
  BarberFilmScene,
} from "@/components/site/BarberFilmScene";
import { FollowsYou } from "@/components/site/FollowsYou";
import { northlineFilm } from "@/lib/demo/northline-film";
import {
  FOLLOWS_YOU_DEFAULT_DAMPING,
  buildFollowsYouPreloadOrder,
  dragDeltaToProgress,
  idleSwayProgress,
  pointerClientXToProgress,
  progressToAngleDeg,
  progressToFrameIndex,
  scrollPositionToProgress,
  shouldUseStillFallback,
  stepDampedProgress,
} from "@/lib/site/follows-you";

describe("FollowsYou pointer -> frame mapping", () => {
  it("maps pointer clientX across a bounding rect into [0..1] and 49 turntable frames", () => {
    const left = 100;
    const width = 800;

    // Left edge -> progress 0 -> frame 0 (-60 deg)
    const pLeft = pointerClientXToProgress(100, left, width);
    expect(pLeft).toBe(0);
    expect(progressToFrameIndex(pLeft, 49)).toBe(0);
    expect(progressToAngleDeg(pLeft, 60)).toBe(-60);

    // Dead centre -> progress 0.5 -> frame 24 (0 deg)
    const pCenter = pointerClientXToProgress(500, left, width);
    expect(pCenter).toBe(0.5);
    expect(progressToFrameIndex(pCenter, 49)).toBe(24);
    expect(progressToAngleDeg(pCenter, 60)).toBe(0);

    // Right edge -> progress 1 -> frame 48 (+60 deg)
    const pRight = pointerClientXToProgress(900, left, width);
    expect(pRight).toBe(1);
    expect(progressToFrameIndex(pRight, 49)).toBe(48);
    expect(progressToAngleDeg(pRight, 60)).toBe(60);

    // Out-of-bounds clamps cleanly
    expect(pointerClientXToProgress(-50, left, width)).toBe(0);
    expect(pointerClientXToProgress(2500, left, width)).toBe(1);

    // Invert option flips direction
    expect(pointerClientXToProgress(100, left, width, true)).toBe(1);
    expect(pointerClientXToProgress(900, left, width, true)).toBe(0);

    // Non-finite or non-positive width safely returns dead centre 0.5
    expect(pointerClientXToProgress(300, left, 0)).toBe(0.5);
    expect(pointerClientXToProgress(300, left, -200)).toBe(0.5);
    expect(pointerClientXToProgress(Number.NaN, left, width)).toBe(0.5);
  });

  it("maps horizontal touch/pointer drag deltas into clamped progress", () => {
    expect(dragDeltaToProgress(0.5, 100, 400, 1)).toBeCloseTo(0.75, 5);
    expect(dragDeltaToProgress(0.5, -100, 400, 1)).toBeCloseTo(0.25, 5);
    expect(dragDeltaToProgress(0.5, 800, 400, 1.15)).toBe(1);
    expect(dragDeltaToProgress(0.5, -800, 400, 1.15)).toBe(0);
    expect(dragDeltaToProgress(0.4, 50, 0)).toBe(0.4);
    expect(dragDeltaToProgress(0.4, Number.NaN, 400)).toBe(0.4);
  });

  it("maps viewport scroll position to [0..1] with dead centre at 0.5", () => {
    // Element vertically centred in an 800 px viewport (height 400, top 200) -> 0.5
    expect(scrollPositionToProgress(200, 400, 800)).toBeCloseTo(0.5, 5);
    // Just entering bottom edge -> 0
    expect(scrollPositionToProgress(800, 400, 800)).toBe(0);
    // Just exiting top edge -> 1
    expect(scrollPositionToProgress(-400, 400, 800)).toBe(1);
    // Invalid dimensions -> 0.5
    expect(scrollPositionToProgress(100, 0, 800)).toBe(0.5);
    expect(scrollPositionToProgress(100, 400, 0)).toBe(0.5);
  });
});

describe("FollowsYou smoothing, idle sway, and centre-out preloading", () => {
  it("smooths pointer jumps with RAF damping and settles cleanly", () => {
    let cur = 0.5;
    let settled = false;
    let steps = 0;

    while (!settled && steps < 80) {
      const res = stepDampedProgress(cur, 1, FOLLOWS_YOU_DEFAULT_DAMPING);
      expect(res.next).toBeGreaterThanOrEqual(cur);
      expect(res.next).toBeLessThanOrEqual(1);
      cur = res.next;
      settled = res.settled;
      steps++;
    }

    expect(settled).toBe(true);
    expect(cur).toBe(1);
    expect(steps).toBeGreaterThan(5);
    expect(steps).toBeLessThan(80);
  });

  it("computes gentle sinusoidal idle sway around centre when untouched", () => {
    const period = 4000;
    const amp = 0.16;
    expect(idleSwayProgress(0, 0.5, amp, period)).toBeCloseTo(0.5, 5);
    expect(idleSwayProgress(1000, 0.5, amp, period)).toBeCloseTo(0.66, 5);
    expect(idleSwayProgress(2000, 0.5, amp, period)).toBeCloseTo(0.5, 5);
    expect(idleSwayProgress(3000, 0.5, amp, period)).toBeCloseTo(0.34, 5);
    // Zero amplitude or invalid period stays centred
    expect(idleSwayProgress(1000, 0.5, 0, period)).toBe(0.5);
    expect(idleSwayProgress(1000, 0.5, amp, 0)).toBe(0.5);
  });

  it("builds a centre-first, coarse-then-fine preload order covering every frame once", () => {
    const order = buildFollowsYouPreloadOrder(49, 24, 4);
    expect(order).toHaveLength(49);
    expect(new Set(order).size).toBe(49);
    // Poster frame 24 loads first, then coarse sweep (0, 4, 8, ..., 48) before intermediate frames
    expect(order[0]).toBe(24);
    expect(order[1]).toBe(0);
    expect(order[2]).toBe(4);
    expect(order.indexOf(48)).toBeLessThan(order.indexOf(1));
  });
});

describe("FollowsYou reduced-motion fallback & asset budgets", () => {
  it("gates animation off for prefers-reduced-motion, saveData, or 2G networks", () => {
    expect(shouldUseStillFallback({ prefersReducedMotion: true })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, saveData: true })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, effectiveType: "2g" })).toBe(true);
    expect(shouldUseStillFallback({ prefersReducedMotion: false, effectiveType: "slow-2g" })).toBe(true);
    expect(
      shouldUseStillFallback({ prefersReducedMotion: false, saveData: false, effectiveType: "4g" })
    ).toBe(false);
  });

  it("renders a single centre still <picture> with no <canvas> and real HTML copy on the reduced-motion / SSR path", () => {
    const html = renderToStaticMarkup(
      React.createElement(FollowsYou, {
        eyebrow: "Interactive centrepiece",
        badge: "Follows you · Custom on request",
        headline: "The chair turns to meet you.",
        lead: "Our signature chair. Brass, leather, and twenty minutes that are all yours.",
        points: ["Hot-towel finish", "Classic and modern cuts", "Book online in under a minute"],
        cta: React.createElement("button", { type: "button" }, "Book a cut"),
        desktopPattern: BARBER_TURNTABLE_DESKTOP_PATTERN,
        phonePattern: BARBER_TURNTABLE_PHONE_PATTERN,
        frameCount: BARBER_TURNTABLE_FRAME_COUNT,
        stillFrameIndex: BARBER_TURNTABLE_CENTER_INDEX,
        posterAlt: "Brass and leather barber chair facing forward.",
      })
    );

    expect(html).toContain('data-follows-you-mode="still"');
    expect(html).not.toContain("<canvas");
    expect(html).toContain("/demo/follows-you/phone/frame_025.webp");
    expect(html).toContain("/demo/follows-you/desktop/frame_025.webp");
    expect(html).toContain('media="(max-width: 767px)"');
    expect(html).toContain("The chair turns to meet you.");
    expect(html).toContain("Follows you · Custom on request");
    expect(html).toContain("Our signature chair. Brass, leather, and twenty minutes that are all yours.");
    expect(html).toContain("Hot-towel finish");
    expect(html).toContain("Classic and modern cuts");
    expect(html).toContain("Book online in under a minute");
    expect(html).toContain("Book a cut");
    expect(html).not.toContain("49 studio frames");
    expect(html).not.toContain("0°");
    expect(html).not.toContain("reduced motion");
  });

  it("puts Northline shop copy under the turning chair, in English and French", () => {
    const scene = fs.readFileSync(
      path.join(process.cwd(), "components", "site", "BarberFilmScene.tsx"),
      "utf8"
    );
    // BookingProvider requires children. React 19's createElement types only
    // accept that as a prop, which react/no-children-prop forbids. Same cast
    // as tests/unit/site-booking-buttons.test.ts.
    const Provider = BookingProvider as React.ComponentType<
      Omit<React.ComponentProps<typeof BookingProvider>, "children"> & {
        children?: React.ReactNode;
      }
    >;
    const html = renderToStaticMarkup(
      React.createElement(
        Provider,
        { site: northlineFilm },
        React.createElement(BarberFilmScene, { site: northlineFilm }),
      ),
    );

    expect(html).toContain("The chair turns to meet you.");
    expect(html).toContain("Follows you · Custom on request");
    expect(html).toContain("Our signature chair. Brass, leather, and twenty minutes that are all yours.");
    expect(html).toContain("Hot-towel finish");
    expect(html).toContain("Classic and modern cuts");
    expect(html).toContain("Book online in under a minute");
    expect(html).not.toContain("49 studio frames");
    expect(html).not.toContain("−60°");
    expect(html).not.toContain("0°");

    expect(scene).toContain("Notre fauteuil signature. Laiton, cuir, et vingt minutes rien qu'à vous.");
    expect(scene).toContain("Finition à la serviette chaude");
    expect(scene).toContain("Coupes classiques et modernes");
    expect(scene).toContain("Réservez en ligne en moins d'une minute");
    expect(scene).toContain('headline: "Le fauteuil tourne vers vous."');
    expect(scene).toContain('badge: "Vous suit du regard · Sur demande"');
    expect(scene).not.toContain("49 images studio");
    expect(scene).not.toContain("−60°");
  });

  it("ships 49 WebP turntable frames per set within the 1.2 MB phone and 2.5 MB desktop budgets", () => {
    const root = process.cwd();
    const phoneDir = path.join(root, "public", "demo", "follows-you", "phone");
    const desktopDir = path.join(root, "public", "demo", "follows-you", "desktop");

    const phoneFiles = fs.readdirSync(phoneDir).filter((f) => /^frame_\d{3}\.webp$/.test(f));
    const desktopFiles = fs.readdirSync(desktopDir).filter((f) => /^frame_\d{3}\.webp$/.test(f));

    expect(phoneFiles).toHaveLength(49);
    expect(desktopFiles).toHaveLength(49);

    const phoneTotal = phoneFiles.reduce((sum, f) => sum + fs.statSync(path.join(phoneDir, f)).size, 0);
    const desktopTotal = desktopFiles.reduce(
      (sum, f) => sum + fs.statSync(path.join(desktopDir, f)).size,
      0
    );

    expect(phoneTotal).toBeLessThanOrEqual(Math.floor(1.2 * 1024 * 1024));
    expect(desktopTotal).toBeLessThanOrEqual(Math.floor(2.5 * 1024 * 1024));
  });
});
