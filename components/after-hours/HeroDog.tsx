"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

/* Coat colours come from the shop art (public/portal/paws-pantry.svg): shelf wood and treats. */
const COAT = "#c98a5a";
const DARK = "#a86b40";
const INK = "#3b2418";
const CREAM = "#fff7ef";
const COLLAR = "#2f7d6d";

/* Same breakpoint as home.css: the picture behind is right-aligned on phones. */
const PHONE = "(max-width: 639px)";
const subscribePhone = (cb: () => void) => {
  const mq = window.matchMedia(PHONE);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

function Leg({ x, className, far }: { x: number; className: string; far?: boolean }) {
  return (
    <g transform={`translate(${x} -36)`}>
      <g className={className}>
        <rect x="-6" y="0" width="12" height="36" rx="6" fill={far ? DARK : COAT} />
        <rect x="-9" y="28" width="15" height="8" rx="4" fill={CREAM} />
      </g>
    </g>
  );
}

/** Head facing left, drawn around the neck joint at 0,0 so it can bob. */
function Head() {
  return (
    <g>
      <ellipse cx="-16" cy="-14" rx="23" ry="21" fill={COAT} />
      <ellipse cx="-37" cy="-7" rx="17" ry="11" fill={CREAM} />
      <ellipse cx="-52" cy="-10" rx="6" ry="5" fill={INK} />
      <circle cx="-25" cy="-20" r="3.5" fill={INK} />
      <path d="M-6 -30 q22 -2 15 28 q-3 10 -13 3 q-8 -14 -2 -31 z" fill={DARK} />
    </g>
  );
}

/**
 * The shop dog (r115b): walks in from the right, eats at the DOG bowl, wags, walks off left.
 * Shares the art's 800×520 viewBox so it lines up with the background picture. The motion is
 * CSS transforms only (home.css); it pauses off-screen, and with reduced motion a sitting dog
 * waits by the bowl instead.
 */
export function HeroDog() {
  const ref = useRef<SVGSVGElement>(null);
  const [visible, setVisible] = useState(true);
  const phone = useSyncExternalStore(
    subscribePhone,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => setVisible(entries.some((e) => e.isIntersecting)));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <svg
      ref={ref}
      className="ah-dog"
      data-paused={!visible}
      viewBox="0 0 800 520"
      preserveAspectRatio={phone ? "xMaxYMid slice" : "xMidYMid slice"}
      aria-hidden="true"
      focusable="false"
    >
      {/* The eating spot: moved left on wide screens (home.css) so the hero phone does not cover it. */}
      <g className="ah-dog-spot">
      {/* Extra kibble heaped on the bowl; it disappears while the dog eats. */}
      <g fill={DARK}>
        <circle className="ah-kibble-1" cx="601" cy="401" r="7.5" />
        <circle className="ah-kibble-2" cx="584" cy="396" r="7.5" />
        <circle className="ah-kibble-3" cx="567" cy="399" r="7" />
      </g>

      {/* Walking dog: origin is on the floor under its belly. */}
      <g transform="translate(690 468)">
        <g className="ah-dog-walker">
          <ellipse cx="0" cy="2" rx="62" ry="8" fill="#000" opacity="0.08" />
          <Leg x={-22} className="ah-dog-leg-b" far />
          <Leg x={38} className="ah-dog-leg-a" far />
          <g transform="translate(40 -60)">
            <g className="ah-dog-tail">
              <path d="M0 0 q24 -6 22 -34" stroke={COAT} strokeWidth="12" fill="none" strokeLinecap="round" />
            </g>
          </g>
          <ellipse cx="6" cy="-48" rx="46" ry="25" fill={COAT} />
          <Leg x={-30} className="ah-dog-leg-a" />
          <Leg x={30} className="ah-dog-leg-b" />
          <g transform="translate(-30 -62)">
            <g className="ah-dog-head">
              <Head />
              <path d="M-14 4 q14 8 24 -4" stroke={COLLAR} strokeWidth="7" fill="none" strokeLinecap="round" />
            </g>
          </g>
        </g>
      </g>

      {/* Reduced motion: sitting beside the bowl. */}
      <g className="ah-dog-sitting" transform="translate(690 468)">
        <ellipse cx="6" cy="2" rx="54" ry="8" fill="#000" opacity="0.08" />
        <path d="M28 -8 q34 6 38 -14" stroke={COAT} strokeWidth="12" fill="none" strokeLinecap="round" />
        <path d="M-26 -68 q40 4 58 42 q10 26 -14 26 L-22 0 Z" fill={COAT} />
        <ellipse cx="18" cy="-18" rx="24" ry="18" fill={DARK} />
        <rect x="-28" y="-48" width="13" height="48" rx="6" fill={COAT} />
        <rect x="-33" y="-8" width="19" height="8" rx="4" fill={CREAM} />
        <rect x="8" y="-8" width="26" height="8" rx="4" fill={CREAM} />
        <g transform="translate(-10 -74)">
          <Head />
          <path d="M-18 6 q14 8 28 -2" stroke={COLLAR} strokeWidth="7" fill="none" strokeLinecap="round" />
        </g>
      </g>
      </g>
    </svg>
  );
}
