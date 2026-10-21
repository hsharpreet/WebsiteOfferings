"use client";

/**
 * SignatureReveal — a full-viewport sticky scroll animation unique to each business kind.
 * Each vertical gets a thematic object that assembles itself as you scroll through the section.
 *
 *  auto_detailing  → car parts fly in from outside the screen, wheels spin, car assembles
 *  barbershop      → scissors halves slice in from opposite corners, comb slides from right
 *  dental          → tooth outline draws itself stroke by stroke as you scroll
 *  nail_studio     → six petals bloom outward from centre to form a mandala
 */

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import type { TenantSite } from "@/lib/site/types";

export function SignatureReveal({ site }: { site: TenantSite }) {
  switch (site.kind) {
    case "auto_detailing": return <CarAssembly />;
    case "barbershop":     return <ScissorsReveal />;
    case "dental":         return <ToothDraw />;
    case "nail_studio":    return <MandalaBloom />;
    default:               return null;
  }
}

/* ── Shared sticky scaffold ─────────────────────────────────────────────── */

function StickyStage({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <div className="relative h-[200vh]" aria-hidden>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden gap-8">
        <p className="text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40">{label}</p>
        {children}
      </div>
    </div>
  );
}

/* ── AUTO DETAILING — car assembly ──────────────────────────────────────── */

function CarAssembly() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  /* Each part animates from scattered → assembled as p 0→1 */
  const chassisY     = useTransform(p, [0.05, 0.42], [140, 0]);
  const bodyY        = useTransform(p, [0.08, 0.45], [-170, 0]);
  const leftX        = useTransform(p, [0.12, 0.50], [-300, 0]);
  const rightX       = useTransform(p, [0.12, 0.50], [300, 0]);
  const wheelSpin    = useTransform(p, [0.12, 0.50], [-720, 0]);   // two full rotations
  const windY        = useTransform(p, [0.18, 0.52], [-220, 0]);
  const windX        = useTransform(p, [0.18, 0.52], [80, 0]);
  const lightOp      = useTransform(p, [0.50, 0.70], [0, 1]);
  const speedOp      = useTransform(p, [0.55, 0.80], [0, 1]);
  const speedX1      = useTransform(p, [0.55, 0.80], [-30, 0]);
  const glowOp       = useTransform(p, [0.52, 0.75], [0, 0.7]);
  const tagOp        = useTransform(p, [0.62, 0.85], [0, 1]);
  const tagY         = useTransform(p, [0.62, 0.85], [18, 0]);

  if (reduce) return null;

  return (
    <div ref={ref} className="relative h-[200vh]" aria-hidden>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <p className="mb-6 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40">
          Assembled on demand
        </p>

        <div className="relative w-full max-w-[520px] px-6">
          {/* Orange glow once assembled */}
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
            style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 65%)", opacity: glowOp }}
          />

          <svg viewBox="0 0 280 130" className="w-full" fill="none" aria-label="Car assembling as you scroll">

            {/* ── Chassis base ── */}
            <motion.g style={{ y: chassisY }}>
              <rect x="14" y="96" width="252" height="18" rx="5"
                stroke="currentColor" strokeWidth="2" className="text-ice/20" />
              <path d="M40,96 Q40,75 60,75 Q80,75 80,96"
                stroke="currentColor" strokeWidth="2" className="text-ice/20" />
              <path d="M200,96 Q200,75 220,75 Q240,75 240,96"
                stroke="currentColor" strokeWidth="2" className="text-ice/20" />
            </motion.g>

            {/* ── Left wheel ── */}
            <motion.g
              className="[transform-box:fill-box] [transform-origin:center]"
              style={{ x: leftX, rotate: wheelSpin }}
            >
              <circle cx="60" cy="104" r="20" stroke="currentColor" strokeWidth="2.5" className="text-ice/30" />
              <circle cx="60" cy="104" r="10"  stroke="var(--pole-red)" strokeWidth="2" />
              <circle cx="60" cy="104" r="3.5" fill="var(--pole-red)" />
              <line x1="60" y1="84"  x2="60" y2="124" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
              <line x1="40" y1="104" x2="80" y2="104" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
              <line x1="46" y1="90"  x2="74" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
              <line x1="74" y1="90"  x2="46" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
            </motion.g>

            {/* ── Right wheel ── */}
            <motion.g
              className="[transform-box:fill-box] [transform-origin:center]"
              style={{ x: rightX, rotate: wheelSpin }}
            >
              <circle cx="220" cy="104" r="20" stroke="currentColor" strokeWidth="2.5" className="text-ice/30" />
              <circle cx="220" cy="104" r="10"  stroke="var(--pole-red)" strokeWidth="2" />
              <circle cx="220" cy="104" r="3.5" fill="var(--pole-red)" />
              <line x1="220" y1="84"  x2="220" y2="124" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
              <line x1="200" y1="104" x2="240" y2="104" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
              <line x1="206" y1="90"  x2="234" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
              <line x1="234" y1="90"  x2="206" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
            </motion.g>

            {/* ── Car body ── */}
            <motion.g style={{ y: bodyY }}>
              <path
                d="M25,96 L25,70 Q27,54 50,47 L85,36 Q97,28 115,27 L165,27 Q183,28 195,36 L230,47 Q253,54 255,70 L255,96"
                stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" className="text-ice/50"
              />
              {/* Door seam */}
              <line x1="140" y1="96" x2="140" y2="47" stroke="currentColor" strokeWidth="1" opacity="0.15" className="text-ice" />
              {/* Door handle */}
              <rect x="150" y="64" width="14" height="4.5" rx="2.25"
                fill="currentColor" className="text-chrome" opacity="0.5" />
            </motion.g>

            {/* ── Windshield ── */}
            <motion.g style={{ y: windY, x: windX }}>
              <path d="M85,36 L93,13 L187,13 L195,36"
                stroke="var(--pole-blue)" strokeWidth="2" strokeLinejoin="round" opacity="0.65" />
              <path d="M85,36 L93,13 L187,13 L195,36 Z"
                fill="var(--pole-blue)" opacity="0.07" />
            </motion.g>

            {/* ── Headlights ── */}
            <motion.g style={{ opacity: lightOp }}>
              <ellipse cx="250" cy="72" rx="7" ry="5.5" fill="var(--pole-red)" opacity="0.75" />
              <ellipse cx="250" cy="72" rx="13" ry="10" fill="var(--pole-red)" opacity="0.18" />
              <ellipse cx="30"  cy="72" rx="7" ry="5.5" fill="var(--lamp)" opacity="0.55" />
              <ellipse cx="30"  cy="72" rx="13" ry="10" fill="var(--lamp)" opacity="0.12" />
            </motion.g>

            {/* ── Speed lines (after assembly) ── */}
            <motion.g style={{ opacity: speedOp, x: speedX1 }}>
              <line x1="-10" y1="68" x2="18" y2="68" stroke="var(--pole-red)" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
              <line x1="-10" y1="78" x2="12" y2="78" stroke="var(--pole-red)" strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
              <line x1="-10" y1="88" x2="20" y2="88" stroke="var(--pole-red)" strokeWidth="1" strokeLinecap="round" opacity="0.25" />
            </motion.g>

          </svg>
        </div>

        <motion.p
          className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.18em] text-pole-red"
          style={{ opacity: tagOp, y: tagY }}
        >
          Book a detail. Drop off. Done.
        </motion.p>
      </div>
    </div>
  );
}

/* ── BARBERSHOP — scissors + comb ───────────────────────────────────────── */

function ScissorsReveal() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  /* Upper blade flies from upper-left */
  const upX      = useTransform(p, [0.05, 0.50], [-320, 0]);
  const upY      = useTransform(p, [0.05, 0.50], [-240, 0]);
  const upRot    = useTransform(p, [0.05, 0.50], [25, 0]);

  /* Lower blade flies from lower-left */
  const downX    = useTransform(p, [0.10, 0.50], [-320, 0]);
  const downY    = useTransform(p, [0.10, 0.50], [240, 0]);
  const downRot  = useTransform(p, [0.10, 0.50], [-25, 0]);

  /* Comb slides from right */
  const combX    = useTransform(p, [0.30, 0.65], [320, 0]);
  const combOp   = useTransform(p, [0.30, 0.55], [0, 1]);

  /* Glow + tag */
  const glowOp   = useTransform(p, [0.50, 0.75], [0, 0.65]);
  const tagOp    = useTransform(p, [0.60, 0.85], [0, 1]);
  const tagY     = useTransform(p, [0.60, 0.85], [16, 0]);

  if (reduce) return null;

  return (
    <div ref={ref} className="relative h-[200vh]" aria-hidden>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <p className="mb-6 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40">
          Precision in every cut
        </p>

        <div className="relative w-full max-w-[420px] px-6">
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
            style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)", opacity: glowOp }}
          />

          <svg viewBox="0 0 240 220" className="w-full" fill="none">

            {/* ── Upper blade (from upper-left) ── */}
            <motion.g
              className="[transform-box:fill-box] [transform-origin:center]"
              style={{ x: upX, y: upY, rotate: upRot }}
            >
              {/* Blade */}
              <path d="M30,55 L145,108 L150,100 L40,42 Z"
                fill="currentColor" className="text-ice/35" />
              {/* Cutting edge bevel */}
              <line x1="35" y1="50" x2="148" y2="104"
                stroke="var(--pole-red)" strokeWidth="1" opacity="0.6" />
              {/* Handle ring */}
              <circle cx="22" cy="45" r="22" stroke="currentColor" strokeWidth="2.5" className="text-ice/40" />
              <circle cx="22" cy="45" r="14" stroke="currentColor" strokeWidth="1.5" className="text-ice/20" />
              <circle cx="22" cy="45" r="4"  fill="var(--pole-red)" opacity="0.7" />
            </motion.g>

            {/* ── Lower blade (from lower-left) ── */}
            <motion.g
              className="[transform-box:fill-box] [transform-origin:center]"
              style={{ x: downX, y: downY, rotate: downRot }}
            >
              <path d="M30,165 L145,112 L150,120 L40,178 Z"
                fill="currentColor" className="text-ice/35" />
              <line x1="35" y1="170" x2="148" y2="116"
                stroke="var(--pole-red)" strokeWidth="1" opacity="0.6" />
              <circle cx="22" cy="175" r="22" stroke="currentColor" strokeWidth="2.5" className="text-ice/40" />
              <circle cx="22" cy="175" r="14" stroke="currentColor" strokeWidth="1.5" className="text-ice/20" />
              <circle cx="22" cy="175" r="4"  fill="var(--pole-red)" opacity="0.7" />
            </motion.g>

            {/* ── Pivot screw ── */}
            <motion.g style={{ opacity: useTransform(p, [0.45, 0.60], [0, 1]) as MotionValue<number> }}>
              <circle cx="147" cy="110" r="6" fill="var(--night)" stroke="var(--pole-red)" strokeWidth="1.5" />
            </motion.g>

            {/* ── Comb (from right) ── */}
            <motion.g style={{ x: combX, opacity: combOp }}>
              {/* Spine */}
              <rect x="170" y="68" width="52" height="84" rx="5"
                stroke="currentColor" strokeWidth="2" className="text-chrome/50" />
              {/* Teeth */}
              {[80, 90, 100, 110, 120, 130, 140].map(y => (
                <line key={y} x1="222" y1={y} x2="240" y2={y}
                  stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-chrome/40" />
              ))}
            </motion.g>

          </svg>
        </div>

        <motion.p
          className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.18em] text-pole-red"
          style={{ opacity: tagOp, y: tagY }}
        >
          Book your chair. We'll be ready.
        </motion.p>
      </div>
    </div>
  );
}

/* ── DENTAL — tooth drawing itself ──────────────────────────────────────── */

const TOOTH_PATH =
  "M50,108 Q44,90 40,70 Q34,44 42,28 Q50,12 68,10 Q84,6 95,14 Q108,6 124,10 Q142,12 148,28 Q156,44 150,70 Q146,90 140,108 Q134,130 128,148 Q120,168 115,160 Q110,152 105,162 Q100,170 95,162 Q90,152 85,162 Q80,172 75,162 Q70,152 62,148 Q56,130 50,108 Z";

const TOOTH_PATH_LENGTH = 560; // approximate

function ToothDraw() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const dashOffset = useTransform(p, [0.05, 0.72], [TOOTH_PATH_LENGTH, 0]);
  const fillOp     = useTransform(p, [0.68, 0.88], [0, 0.12]);
  const glowOp     = useTransform(p, [0.68, 0.88], [0, 0.7]);
  const sparkleOp  = useTransform(p, [0.72, 0.90], [0, 1]);
  const sparkleS   = useTransform(p, [0.72, 0.90], [0.4, 1]);
  const tagOp      = useTransform(p, [0.75, 0.92], [0, 1]);
  const tagY       = useTransform(p, [0.75, 0.92], [16, 0]);

  if (reduce) return null;

  return (
    <div ref={ref} className="relative h-[200vh]" aria-hidden>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <p className="mb-6 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40">
          Clean. Confident. Cared for.
        </p>

        <div className="relative w-full max-w-[280px] px-4">
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
            style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)", opacity: glowOp }}
          />

          <svg viewBox="0 0 190 185" className="w-full" fill="none">
            {/* Fill appears once drawn */}
            <motion.path d={TOOTH_PATH} fill="var(--pole-red)" style={{ opacity: fillOp }} />
            {/* The drawing stroke */}
            <motion.path
              d={TOOTH_PATH}
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-ice"
              style={{
                strokeDasharray: TOOTH_PATH_LENGTH,
                strokeDashoffset: dashOffset,
              }}
            />
            {/* Sparkle cross at top of tooth */}
            <motion.g
              style={{ opacity: sparkleOp, scale: sparkleS }}
              className="[transform-box:fill-box] [transform-origin:center]"
            >
              <line x1="95" y1="0"  x2="95" y2="8"  stroke="var(--pole-blue)" strokeWidth="2" strokeLinecap="round" />
              <line x1="91" y1="4"  x2="99" y2="4"  stroke="var(--pole-blue)" strokeWidth="2" strokeLinecap="round" />
              <line x1="110" y1="4" x2="117" y2="11" stroke="var(--pole-blue)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
              <line x1="73" y1="4"  x2="80" y2="11"  stroke="var(--pole-blue)" strokeWidth="1.5" strokeLinecap="round" opacity="0.7" />
            </motion.g>
          </svg>
        </div>

        <motion.p
          className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.18em] text-pole-red"
          style={{ opacity: tagOp, y: tagY }}
        >
          Book a checkup. No phone tag.
        </motion.p>
      </div>
    </div>
  );
}

/* ── NAIL STUDIO — mandala bloom ────────────────────────────────────────── */

const PETAL_D = "M0,-44 Q12,-28 0,0 Q-12,-28 0,-44 Z";

function Petal({ angle, delay, p }: { angle: number; delay: number; p: MotionValue<number> }) {
  const scale   = useTransform(p, [delay, delay + 0.22], [0, 1]);
  const opacity = useTransform(p, [delay, delay + 0.18], [0, 0.9]);
  return (
    <motion.g
      className="[transform-box:fill-box] [transform-origin:center]"
      style={{ rotate: angle, scale, opacity }}
    >
      <path
        d={PETAL_D}
        fill="var(--pole-red)"
        transform="translate(0, 0)"
      />
    </motion.g>
  );
}

function MandalaBloom() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const glowOp   = useTransform(p, [0.50, 0.80], [0, 0.65]);
  const bottleOp = useTransform(p, [0.55, 0.80], [0, 1]);
  const bottleS  = useTransform(p, [0.55, 0.80], [0.3, 1]);
  const tagOp    = useTransform(p, [0.65, 0.88], [0, 1]);
  const tagY     = useTransform(p, [0.65, 0.88], [16, 0]);

  if (reduce) return null;

  const petals = [0, 60, 120, 180, 240, 300];
  const delays = [0.05, 0.12, 0.19, 0.26, 0.33, 0.40];

  return (
    <div ref={ref} className="relative h-[200vh]" aria-hidden>
      <div className="sticky top-0 flex h-screen flex-col items-center justify-center overflow-hidden">
        <p className="mb-6 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40">
          Every set, a work of art
        </p>

        <div className="relative w-full max-w-[300px] px-4">
          <motion.div
            className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
            style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)", opacity: glowOp }}
          />

          <svg viewBox="0 0 200 200" className="w-full" fill="none">
            {/* Petals centred at (100,100) */}
            <g transform="translate(100 100)">
              {petals.map((angle, i) => (
                <Petal key={angle} angle={angle} delay={delays[i]} p={p} />
              ))}

              {/* Outer ring of smaller petals */}
              {petals.map((angle, i) => (
                <motion.g
                  key={`inner-${angle}`}
                  className="[transform-box:fill-box] [transform-origin:center]"
                  style={{
                    rotate: angle + 30,
                    scale: useTransform(p, [delays[i] + 0.2, delays[i] + 0.38], [0, 1]) as MotionValue<number>,
                    opacity: useTransform(p, [delays[i] + 0.2, delays[i] + 0.34], [0, 0.55]) as MotionValue<number>,
                  }}
                >
                  <path
                    d="M0,-24 Q7,-15 0,0 Q-7,-15 0,-24 Z"
                    fill="var(--pole-blue)"
                  />
                </motion.g>
              ))}

              {/* Centre nail polish bottle icon */}
              <motion.g
                style={{
                  opacity: bottleOp,
                  scale: bottleS,
                }}
                className="[transform-box:fill-box] [transform-origin:center]"
              >
                {/* Bottle body */}
                <rect x="-8" y="-14" width="16" height="26" rx="4"
                  fill="var(--pole-red)" opacity="0.9" />
                {/* Cap */}
                <rect x="-5" y="-22" width="10" height="10" rx="2"
                  fill="var(--pole-red)" opacity="0.7" />
                {/* Brush */}
                <line x1="0" y1="12" x2="0" y2="22"
                  stroke="var(--pole-blue)" strokeWidth="1.5" strokeLinecap="round" opacity="0.8" />
              </motion.g>
            </g>
          </svg>
        </div>

        <motion.p
          className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.18em] text-pole-red"
          style={{ opacity: tagOp, y: tagY }}
        >
          Book your next set online.
        </motion.p>
      </div>
    </div>
  );
}
