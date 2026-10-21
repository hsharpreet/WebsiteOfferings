"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Northline Barber. Shears, a comb, clippers and a razor start outside the
 * frame and meet around the chair as you scroll. Scroll back and they leave
 * again. Dark glass and the barber-pole red are the shop's own tokens.
 */

type Shift = MotionValue<string> | string;
type Turn = MotionValue<number> | number;

export function BarberAssemblyScene() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const shearsX = useTransform(scrollYProgress, [0.02, 0.62], ["-70%", "10%"]);
  const shearsY = useTransform(scrollYProgress, [0.02, 0.62], ["-8%", "14%"]);
  const shearsR = useTransform(scrollYProgress, [0.02, 0.62], [-42, -12]);

  const combX = useTransform(scrollYProgress, [0.08, 0.68], ["108%", "64%"]);
  const combY = useTransform(scrollYProgress, [0.08, 0.68], ["-28%", "10%"]);
  const combR = useTransform(scrollYProgress, [0.08, 0.68], [36, 6]);

  const clipX = useTransform(scrollYProgress, [0.14, 0.76], ["120%", "74%"]);
  const clipY = useTransform(scrollYProgress, [0.14, 0.76], ["110%", "58%"]);
  const clipR = useTransform(scrollYProgress, [0.14, 0.76], [18, 0]);

  const razorX = useTransform(scrollYProgress, [0.06, 0.7], ["-80%", "2%"]);
  const razorY = useTransform(scrollYProgress, [0.06, 0.7], ["120%", "66%"]);
  const razorR = useTransform(scrollYProgress, [0.06, 0.7], [-28, -4]);

  const chairOpacity = useTransform(scrollYProgress, [0, 0.28], [0.25, 1]);
  const chairScale = useTransform(scrollYProgress, [0, 0.4], [0.9, 1]);
  const arrive = useTransform(scrollYProgress, [0, 0.15, 0.55, 0.75], [1, 1, 0, 0]);
  const settled = useTransform(scrollYProgress, [0.45, 0.7], [0, 1]);

  const tools = reduce
    ? {
        shearsX: "10%",
        shearsY: "14%",
        shearsR: -12,
        combX: "64%",
        combY: "10%",
        combR: 6,
        clipX: "74%",
        clipY: "58%",
        clipR: 0,
        razorX: "2%",
        razorY: "66%",
        razorR: -4,
      }
    : { shearsX, shearsY, shearsR, combX, combY, combR, clipX, clipY, clipR, razorX, razorY, razorR };

  return (
    <section
      ref={ref}
      className={reduce ? "relative border-y border-white/10" : "relative h-[210vh]"}
      aria-labelledby="northline-setup-title"
    >
      <div
        className={
          reduce
            ? "relative flex min-h-[88svh] flex-col overflow-hidden bg-night"
            : "sticky top-0 flex h-[100svh] flex-col overflow-hidden border-y border-white/10 bg-night"
        }
      >
        <div aria-hidden className="pointer-events-none absolute inset-y-8 left-3 w-2.5 overflow-hidden rounded-full sm:left-5">
          <div className={reduce ? "pole-stripes absolute inset-0 opacity-80" : "pole-stripes pole-anim absolute inset-0 opacity-80 [animation:pole-spin_3.5s_linear_infinite]"} />
        </div>

        <div className="relative z-10 pl-12 pr-5 pt-24 sm:pl-16 sm:pr-8 sm:pt-28">
          <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-pole-red">
            The setup
          </p>
          <h2
            id="northline-setup-title"
            className="m-0 mt-2 max-w-xl font-[family-name:var(--font-display)] text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-[0.95]"
          >
            In from every edge.
          </h2>
          <div className="relative mt-3 h-6 max-w-md">
            <motion.p className="absolute m-0 text-sm text-chrome" style={{ opacity: reduce ? 0 : arrive }}>
              Shears, comb, clippers and razor start off the screen.
            </motion.p>
            <motion.p className="absolute m-0 text-sm text-chrome" style={{ opacity: reduce ? 1 : settled }}>
              They meet at the chair.
            </motion.p>
          </div>
        </div>

        <div className="relative mx-auto min-h-0 w-full max-w-3xl flex-1">
          <motion.div
            className="absolute left-1/2 top-[46%] w-[min(38%,190px)]"
            style={
              reduce
                ? { x: "-50%", y: "-50%", opacity: 1, scale: 1 }
                : { x: "-50%", y: "-50%", opacity: chairOpacity, scale: chairScale }
            }
          >
            <Chair />
          </motion.div>

          <Tool x={tools.shearsX} y={tools.shearsY} rotate={tools.shearsR} className="w-[30%] max-w-[150px]">
            <Shears />
          </Tool>
          <Tool x={tools.combX} y={tools.combY} rotate={tools.combR} className="w-[34%] max-w-[200px]">
            <Comb />
          </Tool>
          <Tool x={tools.clipX} y={tools.clipY} rotate={tools.clipR} className="w-[15%] max-w-[72px]">
            <Clippers />
          </Tool>
          <Tool x={tools.razorX} y={tools.razorY} rotate={tools.razorR} className="w-[36%] max-w-[190px]">
            <Razor />
          </Tool>
        </div>
        <div className="h-24 sm:h-10" />
      </div>
    </section>
  );
}

function Tool({
  x,
  y,
  rotate,
  className,
  children,
}: {
  x: Shift;
  y: Shift;
  rotate: Turn;
  className: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={`absolute ${className}`}
      style={{ left: x, top: y, rotate }}
    >
      {children}
    </motion.div>
  );
}

function Chair() {
  return (
    <svg viewBox="0 0 200 250" className="w-full" aria-hidden>
      <ellipse cx="100" cy="228" rx="62" ry="10" fill="#000" opacity="0.35" />
      <rect x="78" y="150" width="44" height="48" rx="8" fill="var(--ice)" opacity="0.18" />
      <path d="M46 118 h108 v28 c0 22-24 36-54 36 s-54-14-54-36 z" fill="var(--ice)" opacity="0.88" />
      <path d="M58 36 h84 v78 c0 10-18 16-42 16 s-42-6-42-16 z" fill="var(--chrome)" opacity="0.55" />
      <rect x="92" y="36" width="16" height="70" rx="6" fill="var(--pole-red)" opacity="0.9" />
      <circle cx="100" cy="214" r="22" fill="none" stroke="var(--chrome)" strokeWidth="4" />
    </svg>
  );
}

function Shears() {
  return (
    <svg viewBox="0 0 140 90" className="w-full" aria-label="Barber shears">
      <path d="M18 22 L96 48 L92 56 L16 32 Z" fill="var(--ice)" opacity="0.92" />
      <path d="M18 70 L96 44 L100 52 L20 78 Z" fill="var(--chrome)" />
      <circle cx="16" cy="24" r="12" fill="none" stroke="var(--ice)" strokeWidth="3" />
      <circle cx="16" cy="70" r="12" fill="none" stroke="var(--ice)" strokeWidth="3" />
      <circle cx="16" cy="24" r="3.5" fill="var(--pole-red)" />
      <circle cx="16" cy="70" r="3.5" fill="var(--pole-red)" />
      <circle cx="94" cy="50" r="4" fill="var(--pole-red)" />
    </svg>
  );
}

function Comb() {
  return (
    <svg viewBox="0 0 180 56" className="w-full" aria-label="Comb">
      <rect x="6" y="4" width="168" height="16" rx="5" fill="var(--ice)" />
      {Array.from({ length: 13 }, (_, i) => (
        <rect
          key={i}
          x={14 + i * 12}
          y="20"
          width="3.5"
          height={i % 3 === 0 ? 30 : 20}
          rx="1.2"
          fill="var(--ice)"
          opacity="0.9"
        />
      ))}
    </svg>
  );
}

function Clippers() {
  return (
    <svg viewBox="0 0 70 150" className="w-full" aria-label="Clippers">
      <rect x="16" y="36" width="38" height="96" rx="16" fill="var(--ice)" opacity="0.9" />
      <rect x="10" y="16" width="50" height="28" rx="6" fill="var(--chrome)" />
      <path d="M14 22 h42 M14 30 h42 M14 38 h42" stroke="var(--night)" strokeWidth="1.4" opacity="0.7" />
      <rect x="28" y="70" width="14" height="36" rx="4" fill="var(--pole-red)" opacity="0.85" />
    </svg>
  );
}

function Razor() {
  return (
    <svg viewBox="0 0 170 40" className="w-full" aria-label="Straight razor">
      <path d="M8 20 L108 8 L116 20 L108 32 Z" fill="var(--chrome)" />
      <path d="M8 20 L108 14 L108 26 Z" fill="var(--ice)" opacity="0.35" />
      <rect x="112" y="8" width="46" height="24" rx="5" fill="var(--pole-red)" />
    </svg>
  );
}
