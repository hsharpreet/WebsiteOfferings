"use client";

import type { CSSProperties } from "react";
import { useSyncExternalStore } from "react";
import { currentSeason } from "@/lib/season";

/* Same palette as the shop art and the dog (HeroDog.tsx). */
const GREEN = "#2f7d6d";
const GREEN_DARK = "#256457";
const WOOD = "#a86b40";
const AMBER = "#f0a202";

/* Same breakpoint as HeroDog / home.css: on phones the picture is right-aligned. */
const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const noop = () => () => {};

/** Fixed positions so server and browser agree: [x, start y, size, seconds, delay, drift]. */
const FLAKES: [number, number, number, number, number, number][] = [
  [30, 60, 1.6, 17, 0, 14],
  [75, 190, 1.2, 21, 4, -10],
  [120, 20, 1.8, 19, 9, 12],
  [170, 260, 1.3, 23, 2, -14],
  [215, 110, 1.5, 18, 12, 10],
  [260, 330, 1.2, 22, 6, -8],
  [310, 40, 1.7, 20, 15, 12],
  [355, 220, 1.3, 24, 1, -12],
  [405, 150, 1.5, 18, 10, 9],
  [450, 380, 1.2, 21, 7, -10],
  [500, 70, 1.8, 19, 14, 14],
  [545, 280, 1.3, 23, 3, -9],
  [600, 130, 1.5, 20, 11, 11],
  [650, 350, 1.2, 22, 5, -13],
  [705, 30, 1.7, 18, 16, 10],
  [760, 240, 1.3, 24, 8, -11],
];

/** [x, y, colour, seconds, delay]. */
const LIGHTS: [number, number, string, number, number][] = [
  [132, 311, "#fff7ef", 2.6, 0],
  [112, 372, AMBER, 3.2, 0.7],
  [148, 381, "#ff7a6b", 2.8, 1.4],
  [100, 428, "#fff7ef", 3.6, 2.1],
  [134, 424, AMBER, 2.4, 0.3],
  [160, 440, "#ff7a6b", 3.4, 1.1],
  [88, 448, AMBER, 3, 1.8],
  [172, 449, "#fff7ef", 2.5, 2.6],
];

/**
 * Seasonal scene for the hero shop window (P21): a small Christmas tree with twinkling
 * lights and a few tiny drifting snowflakes, shown 1 Dec to 6 Jan (Alberta date). It shares
 * the 800×520 viewBox with the picture and the dog, sits behind the dog, and is clipped to
 * the window. CSS transform/opacity only; reduced motion shows the tree and a few still flakes.
 * Decided in the browser so a cached page never shows the wrong season.
 */
export function HeroSeason() {
  const christmas = useSyncExternalStore(
    noop,
    () => currentSeason() === "christmas",
    () => false,
  );
  const phone = useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  if (!christmas) return null;

  return (
    <svg
      className="ah-season"
      viewBox="0 0 800 520"
      preserveAspectRatio={phone ? "xMaxYMid slice" : "xMidYMid slice"}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse cx="130" cy="470" rx="52" ry="7" fill="#000" opacity="0.08" />
      <rect x="124" y="452" width="12" height="18" rx="2" fill={WOOD} />
      <path d="M130 372 L184 456 L76 456 Z" fill={GREEN_DARK} />
      <path d="M130 322 L174 408 L86 408 Z" fill={GREEN} />
      <path d="M130 282 L162 352 L98 352 Z" fill={GREEN_DARK} />
      <path d="M130 270 l4 9 h10 l-8 6 3 10 -9 -6 -9 6 3 -10 -8 -6 h10 z" fill={AMBER} />
      <g>
        {LIGHTS.map(([x, y, fill, s, d], i) => (
          <circle
            key={i}
            className="ah-season-light"
            cx={x}
            cy={y}
            r="3.6"
            fill={fill}
            style={{ "--s": `${s}s`, "--d": `${d}s` } as CSSProperties}
          />
        ))}
      </g>
      <g fill="#fff">
        {FLAKES.map(([x, y, r, s, d, drift], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g
              className="ah-flake"
              style={{ "--from": `${-y - 10}px`, "--to": `${540 - y}px`, "--drift": `${drift}px`, "--s": `${s}s`, "--d": `${-d}s` } as CSSProperties}
            >
              <circle className="ah-flake-dot" r={r} style={{ "--sh": `${2 + (i % 3)}s` } as CSSProperties} />
            </g>
          </g>
        ))}
      </g>
    </svg>
  );
}
