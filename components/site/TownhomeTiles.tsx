"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * Rowan Court (real estate). A signature scroll scene to match the other trades:
 * three townhomes rise from the street one after another as you scroll, their
 * windows glowing a warm brass, under a big outlined number like a launch page.
 * A sample price settles in at the end. prefers-reduced-motion stands them still.
 * Brass echoes the townhome-collection look; everything else is the shop's tokens.
 */

const BRASS = "#d8b678";

const PLANS = [
  { k: "01", label: "Front lane", sqft: "1,600 sq ft", height: 150 },
  { k: "02", label: "Rear lane", sqft: "1,800 sq ft", height: 176 },
  { k: "03", label: "Corner home", sqft: "2,000 sq ft", height: 202 },
] as const;

export function TownhomeTiles() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // One staggered rise per home (fixed count keeps hook order stable).
  const rise1 = useTransform(scrollYProgress, [0.08, 0.4], ["115%", "0%"]);
  const rise2 = useTransform(scrollYProgress, [0.2, 0.54], ["115%", "0%"]);
  const rise3 = useTransform(scrollYProgress, [0.32, 0.68], ["115%", "0%"]);
  const fade1 = useTransform(scrollYProgress, [0.08, 0.28], [0, 1]);
  const fade2 = useTransform(scrollYProgress, [0.2, 0.42], [0, 1]);
  const fade3 = useTransform(scrollYProgress, [0.32, 0.56], [0, 1]);
  const rises = [rise1, rise2, rise3];
  const fades = [fade1, fade2, fade3];

  const markY = useTransform(scrollYProgress, [0, 1], [40, -70]);
  const priceOpacity = useTransform(scrollYProgress, [0.72, 0.9], [0, 1]);
  const priceScale = useTransform(scrollYProgress, [0.72, 0.9], [0.82, 1]);

  return (
    <section
      ref={ref}
      className={reduce ? "relative border-y border-white/10" : "relative h-[210vh]"}
      aria-labelledby="rowan-rise-title"
    >
      <div
        className={
          reduce
            ? "relative flex min-h-[90svh] flex-col overflow-hidden bg-night"
            : "sticky top-0 flex h-[100svh] flex-col overflow-hidden border-y border-white/10 bg-night"
        }
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 top-[12%] h-72 w-72 rounded-full opacity-40 blur-[90px]"
          style={{ background: `radial-gradient(circle, ${BRASS} 0%, transparent 70%)` }}
        />
        <motion.span
          aria-hidden
          className="pointer-events-none absolute right-3 top-[6%] select-none font-[family-name:var(--font-display)] text-[34vw] font-extrabold leading-none sm:text-[22vw]"
          style={{
            y: reduce ? 0 : markY,
            color: "transparent",
            WebkitTextStroke: `1.5px ${BRASS}`,
            opacity: 0.14,
          }}
        >
          3
        </motion.span>

        <div className="relative z-10 px-5 pt-24 sm:px-8 sm:pt-28">
          <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em]" style={{ color: BRASS }}>
            The collection
          </p>
          <h2
            id="rowan-rise-title"
            className="m-0 mt-2 max-w-xl font-[family-name:var(--font-display)] text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-[0.95] text-ice"
          >
            Three towns rise.
          </h2>
          <p className="m-0 mt-3 max-w-sm text-sm text-chrome">
            Scroll and the row builds itself. The plans and the price are samples.
          </p>
        </div>

        <div className="relative z-10 mt-auto w-full">
          <div className="mx-auto flex max-w-3xl items-end justify-center gap-3 px-5 sm:gap-6 sm:px-8">
            {PLANS.map((plan, i) => (
              <div key={plan.k} className="flex min-w-0 flex-1 flex-col items-center">
                <motion.div
                  className="w-full origin-bottom"
                  style={reduce ? undefined : { y: rises[i], opacity: fades[i] }}
                >
                  <House height={plan.height} still={!!reduce} delay={i * 0.4} />
                </motion.div>
                <motion.div className="mt-3 text-center" style={reduce ? undefined : { opacity: fades[i] }}>
                  <p
                    className="m-0 font-[family-name:var(--font-display)] text-[0.62rem] font-bold tracking-[0.18em]"
                    style={{ color: BRASS }}
                  >
                    {plan.k}
                  </p>
                  <p className="m-0 text-xs font-semibold text-ice sm:text-sm">{plan.label}</p>
                  <p className="m-0 text-[0.68rem] text-chrome">{plan.sqft}</p>
                </motion.div>
              </div>
            ))}
          </div>
          <div
            aria-hidden
            className="mx-auto mt-4 h-px w-full max-w-4xl"
            style={{ background: `linear-gradient(90deg, transparent, ${BRASS}66, transparent)` }}
          />
          <div className="flex justify-center pb-10 pt-5 sm:pb-14">
            <motion.p
              className="m-0 rounded-full border px-4 py-2 text-center font-[family-name:var(--font-display)] text-sm font-semibold"
              style={{
                borderColor: `${BRASS}66`,
                color: BRASS,
                opacity: reduce ? 1 : priceOpacity,
                scale: reduce ? 1 : priceScale,
              }}
            >
              From $489,000 · a sample price
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}

/** One townhouse silhouette: gable roof, body, door, and gently glowing brass windows. */
function House({ height, still, delay }: { height: number; still: boolean; delay: number }) {
  const top = 210 - height;
  const roof = top - 24;
  const rows = Math.max(1, Math.round((210 - top - 34) / 30));
  const windows: { x: number; y: number }[] = [];
  for (let r = 0; r < rows; r++) {
    const y = top + 12 + r * 30;
    if (y < 180) windows.push({ x: 26, y }, { x: 58, y });
  }

  return (
    <svg viewBox="0 0 100 220" className="mx-auto w-full max-w-[128px]" aria-hidden>
      <ellipse cx="50" cy="213" rx="38" ry="5" fill="#000" opacity="0.4" />
      <path d={`M8 ${top + 2} L50 ${roof} L92 ${top + 2} Z`} fill="var(--ice)" opacity="0.92" />
      <rect
        x="15"
        y={top}
        width="70"
        height={210 - top}
        rx="2.5"
        fill="var(--ice)"
        opacity="0.12"
        stroke="var(--ice)"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <rect x="43" y="188" width="14" height="22" rx="1.5" fill={BRASS} opacity="0.92" />
      {windows.map((w, i) => (
        <motion.rect
          key={i}
          x={w.x}
          y={w.y}
          width="16"
          height="16"
          rx="1.5"
          fill={BRASS}
          initial={false}
          animate={still ? { opacity: 0.85 } : { opacity: [0.35, 0.95, 0.35] }}
          transition={
            still ? undefined : { duration: 3, delay: delay + i * 0.2, repeat: Infinity, ease: "easeInOut" }
          }
        />
      ))}
    </svg>
  );
}
