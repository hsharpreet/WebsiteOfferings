"use client";

/**
 * SignatureReveal — each business kind gets a unique scroll-triggered animation
 * that plays once when the section enters the viewport, using spring physics for
 * a natural, premium feel (not mechanical scroll-linked movement).
 *
 * Spring values chosen per element:
 *   stiffness 55–75: slower, more deliberate settle (furniture, not feathers)
 *   damping 12–16: a single gentle overshoot then lock — satisfying snap
 *   delay: staggered so parts arrive in logical assembly order
 *
 * Each kind is visually, structurally, and thematically distinct.
 */

import { motion, useReducedMotion } from "motion/react";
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

/** Shared label above each reveal section */
function RevealLabel({ children }: { children: string }) {
  return (
    <motion.p
      className="text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/40"
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </motion.p>
  );
}

/** Label that appears at the bottom once the animation completes */
function RevealTag({ children }: { children: string }) {
  return (
    <motion.p
      className="font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-[0.18em] text-pole-red"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ type: "spring", stiffness: 80, damping: 18, delay: 0.85 }}
    >
      {children}
    </motion.p>
  );
}

/* ── AUTO DETAILING — car parts snap into place ─────────────────────────── */

function CarAssembly() {
  const reduce = useReducedMotion();

  const spring = (delay: number) => ({
    type: "spring" as const,
    stiffness: 60,
    damping: 14,
    delay,
  });

  if (reduce) return null;

  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16">
      <RevealLabel>Assembled on demand</RevealLabel>

      <div className="relative w-full max-w-[520px]">
        {/* Glow — appears last */}
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
          style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 65%)" }}
          initial={{ opacity: 0, scale: 0.4 }}
          whileInView={{ opacity: 0.65, scale: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 40, damping: 12, delay: 0.9 }}
        />

        <svg viewBox="0 0 280 130" className="w-full" fill="none" aria-label="Car assembling">

          {/* Chassis — rises from below */}
          <motion.g
            initial={{ y: 90, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={spring(0)}
          >
            <rect x="14" y="96" width="252" height="18" rx="5" stroke="currentColor" strokeWidth="2" className="text-ice/20" />
            <path d="M40,96 Q40,75 60,75 Q80,75 80,96" stroke="currentColor" strokeWidth="2" className="text-ice/20" />
            <path d="M200,96 Q200,75 220,75 Q240,75 240,96" stroke="currentColor" strokeWidth="2" className="text-ice/20" />
          </motion.g>

          {/* Left wheel — flies from left, spinning */}
          <motion.g
            className="[transform-box:fill-box] [transform-origin:50%_50%]"
            initial={{ x: -260, rotate: -720, opacity: 0 }}
            whileInView={{ x: 0, rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={spring(0.18)}
          >
            <circle cx="60" cy="104" r="20" stroke="currentColor" strokeWidth="2.5" className="text-ice/30" />
            <circle cx="60" cy="104" r="10" stroke="var(--pole-red)" strokeWidth="2" />
            <circle cx="60" cy="104" r="3.5" fill="var(--pole-red)" />
            <line x1="60" y1="84" x2="60" y2="124" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
            <line x1="40" y1="104" x2="80" y2="104" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
            <line x1="46" y1="90" x2="74" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
            <line x1="74" y1="90" x2="46" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
          </motion.g>

          {/* Right wheel — flies from right, spinning */}
          <motion.g
            className="[transform-box:fill-box] [transform-origin:50%_50%]"
            initial={{ x: 260, rotate: 720, opacity: 0 }}
            whileInView={{ x: 0, rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={spring(0.18)}
          >
            <circle cx="220" cy="104" r="20" stroke="currentColor" strokeWidth="2.5" className="text-ice/30" />
            <circle cx="220" cy="104" r="10" stroke="var(--pole-red)" strokeWidth="2" />
            <circle cx="220" cy="104" r="3.5" fill="var(--pole-red)" />
            <line x1="220" y1="84" x2="220" y2="124" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
            <line x1="200" y1="104" x2="240" y2="104" stroke="var(--pole-red)" strokeWidth="1.5" opacity="0.45" />
            <line x1="206" y1="90" x2="234" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
            <line x1="234" y1="90" x2="206" y2="118" stroke="var(--pole-red)" strokeWidth="1" opacity="0.28" />
          </motion.g>

          {/* Car body — drops from above */}
          <motion.g
            initial={{ y: -130, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={spring(0.36)}
          >
            <path
              d="M25,96 L25,70 Q27,54 50,47 L85,36 Q97,28 115,27 L165,27 Q183,28 195,36 L230,47 Q253,54 255,70 L255,96"
              stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" className="text-ice/50"
            />
            <line x1="140" y1="96" x2="140" y2="47" stroke="currentColor" strokeWidth="1" opacity="0.15" className="text-ice" />
            <rect x="150" y="64" width="14" height="4.5" rx="2.25" fill="currentColor" className="text-chrome" opacity="0.5" />
          </motion.g>

          {/* Windshield — drops and slides in */}
          <motion.g
            initial={{ y: -100, x: 50, opacity: 0 }}
            whileInView={{ y: 0, x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={spring(0.52)}
          >
            <path d="M85,36 L93,13 L187,13 L195,36" stroke="var(--pole-blue)" strokeWidth="2" strokeLinejoin="round" opacity="0.65" />
            <path d="M85,36 L93,13 L187,13 L195,36 Z" fill="var(--pole-blue)" opacity="0.07" />
          </motion.g>

          {/* Headlights — pulse on */}
          <motion.g
            initial={{ opacity: 0, scale: 0.3 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 120, damping: 10, delay: 0.72 }}
            className="[transform-box:fill-box] [transform-origin:50%_50%]"
          >
            <ellipse cx="250" cy="72" rx="7" ry="5.5" fill="var(--pole-red)" opacity="0.8" />
            <ellipse cx="250" cy="72" rx="13" ry="10" fill="var(--pole-red)" opacity="0.2" />
            <ellipse cx="30"  cy="72" rx="7" ry="5.5" fill="var(--lamp)" opacity="0.6" />
            <ellipse cx="30"  cy="72" rx="13" ry="10" fill="var(--lamp)" opacity="0.15" />
          </motion.g>

        </svg>
      </div>

      <RevealTag>Book a detail. Drop off. Done.</RevealTag>
    </section>
  );
}

/* ── BARBERSHOP — scissors slice in from corners ────────────────────────── */

function ScissorsReveal() {
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16">
      <RevealLabel>Precision in every cut</RevealLabel>

      <div className="relative w-full max-w-[380px]">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
          style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)" }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.55 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.85 }}
        />

        <svg viewBox="0 0 240 220" className="w-full" fill="none">

          {/* Upper blade: from upper-left */}
          <motion.g
            initial={{ x: -240, y: -180, rotate: 20, opacity: 0 }}
            whileInView={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 58, damping: 13, delay: 0.05 }}
          >
            <path d="M32,57 L148,108 L152,99 L42,44 Z" fill="currentColor" className="text-ice/35" />
            <line x1="37" y1="52" x2="150" y2="104" stroke="var(--pole-red)" strokeWidth="1.2" opacity="0.6" />
            <circle cx="24" cy="47" r="22" stroke="currentColor" strokeWidth="2.5" className="text-ice/40" />
            <circle cx="24" cy="47" r="13" stroke="currentColor" strokeWidth="1.5" className="text-ice/20" />
            <circle cx="24" cy="47" r="4" fill="var(--pole-red)" opacity="0.7" />
          </motion.g>

          {/* Lower blade: from lower-left */}
          <motion.g
            initial={{ x: -240, y: 180, rotate: -20, opacity: 0 }}
            whileInView={{ x: 0, y: 0, rotate: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 58, damping: 13, delay: 0.12 }}
          >
            <path d="M32,163 L148,112 L152,121 L42,176 Z" fill="currentColor" className="text-ice/35" />
            <line x1="37" y1="168" x2="150" y2="116" stroke="var(--pole-red)" strokeWidth="1.2" opacity="0.6" />
            <circle cx="24" cy="173" r="22" stroke="currentColor" strokeWidth="2.5" className="text-ice/40" />
            <circle cx="24" cy="173" r="13" stroke="currentColor" strokeWidth="1.5" className="text-ice/20" />
            <circle cx="24" cy="173" r="4" fill="var(--pole-red)" opacity="0.7" />
          </motion.g>

          {/* Pivot screw — pops in at centre */}
          <motion.circle
            cx="149" cy="110" r="6"
            fill="var(--night)" stroke="var(--pole-red)" strokeWidth="1.5"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.4 }}
            className="[transform-box:fill-box] [transform-origin:50%_50%]"
          />

          {/* Comb slides from right */}
          <motion.g
            initial={{ x: 200, opacity: 0 }}
            whileInView={{ x: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ type: "spring", stiffness: 55, damping: 14, delay: 0.48 }}
          >
            <rect x="172" y="72" width="50" height="76" rx="5" stroke="currentColor" strokeWidth="2" className="text-chrome/50" />
            {[84, 95, 106, 117, 128, 139].map(y => (
              <line key={y} x1="222" y1={y} x2="238" y2={y} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-chrome/40" />
            ))}
          </motion.g>

        </svg>
      </div>

      <RevealTag>Book your chair. We'll be ready.</RevealTag>
    </section>
  );
}

/* ── DENTAL — tooth outline draws itself on entry ───────────────────────── */

const TOOTH_PATH = "M50,108 Q44,90 40,70 Q34,44 42,28 Q50,12 68,10 Q84,6 95,14 Q108,6 124,10 Q142,12 148,28 Q156,44 150,70 Q146,90 140,108 Q134,130 128,148 Q120,168 115,160 Q110,152 105,162 Q100,170 95,162 Q90,152 85,162 Q80,172 75,162 Q70,152 62,148 Q56,130 50,108 Z";
const TOOTH_LENGTH = 560;

function ToothDraw() {
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16">
      <RevealLabel>Clean. Confident. Cared for.</RevealLabel>

      <div className="relative w-full max-w-[260px]">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
          style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)" }}
          initial={{ opacity: 0, scale: 0.5 }}
          whileInView={{ opacity: 0.6, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.9 }}
        />

        <svg viewBox="0 0 190 185" className="w-full" fill="none">

          {/* Fill — fades in after drawing completes */}
          <motion.path
            d={TOOTH_PATH}
            fill="var(--pole-red)"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 0.12 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 1.1 }}
          />

          {/* Stroke draws itself: strokeDashoffset from full length to 0 */}
          <motion.path
            d={TOOTH_PATH}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="text-ice"
            strokeDasharray={TOOTH_LENGTH}
            initial={{ strokeDashoffset: TOOTH_LENGTH, opacity: 0.9 }}
            whileInView={{ strokeDashoffset: 0, opacity: 1 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          />

          {/* Sparkle — pops on once tooth is complete */}
          <motion.g
            className="[transform-box:fill-box] [transform-origin:50%_50%]"
            initial={{ scale: 0, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 12, delay: 1.25 }}
          >
            <line x1="95" y1="0"  x2="95" y2="9"  stroke="var(--pole-blue)" strokeWidth="2" strokeLinecap="round" />
            <line x1="90" y1="4"  x2="100" y2="4" stroke="var(--pole-blue)" strokeWidth="2" strokeLinecap="round" />
            <line x1="111" y1="2" x2="118" y2="9" stroke="var(--pole-blue)" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
            <line x1="72" y1="2"  x2="79" y2="9"  stroke="var(--pole-blue)" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
          </motion.g>

        </svg>
      </div>

      <RevealTag>Book a checkup. No phone tag.</RevealTag>
    </section>
  );
}

/* ── NAIL STUDIO — mandala petals bloom outward ─────────────────────────── */

const PETAL_PATH = "M0,-44 Q13,-28 0,0 Q-13,-28 0,-44 Z";
const INNER_PETAL = "M0,-24 Q7,-15 0,0 Q-7,-15 0,-24 Z";

function MandalaBloom() {
  const reduce = useReducedMotion();

  if (reduce) return null;

  return (
    <section className="relative mx-auto flex w-full max-w-3xl flex-col items-center gap-6 px-4 py-16">
      <RevealLabel>Every set, a work of art</RevealLabel>

      <div className="relative w-full max-w-[280px]">
        <motion.div
          aria-hidden
          className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full blur-[80px]"
          style={{ background: "radial-gradient(circle, var(--pole-red) 0%, transparent 65%)" }}
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 0.5 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.7 }}
        />

        <svg viewBox="0 0 200 200" className="w-full" fill="none">
          <g transform="translate(100 100)">

            {/* 6 outer petals — bloom one by one */}
            {[0, 60, 120, 180, 240, 300].map((angle, i) => (
              <motion.g
                key={`petal-${angle}`}
                className="[transform-box:fill-box] [transform-origin:50%_50%]"
                style={{ rotate: angle }}
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 0.88 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ type: "spring", stiffness: 65, damping: 12, delay: 0.08 + i * 0.09 }}
              >
                <path d={PETAL_PATH} fill="var(--pole-red)" />
              </motion.g>
            ))}

            {/* 6 inner petals — smaller, different colour, offset 30° */}
            {[30, 90, 150, 210, 270, 330].map((angle, i) => (
              <motion.g
                key={`inner-${angle}`}
                className="[transform-box:fill-box] [transform-origin:50%_50%]"
                style={{ rotate: angle }}
                initial={{ scale: 0, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 0.55 }}
                viewport={{ once: true }}
                transition={{ type: "spring", stiffness: 70, damping: 13, delay: 0.55 + i * 0.07 }}
              >
                <path d={INNER_PETAL} fill="var(--pole-blue)" />
              </motion.g>
            ))}

            {/* Centre nail polish bottle */}
            <motion.g
              className="[transform-box:fill-box] [transform-origin:50%_50%]"
              initial={{ scale: 0, rotate: -30, opacity: 0 }}
              whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.9 }}
            >
              <rect x="-8" y="-14" width="16" height="26" rx="4" fill="var(--pole-red)" opacity="0.95" />
              <rect x="-5" y="-22" width="10" height="10" rx="2" fill="var(--pole-red)" opacity="0.75" />
              <line x1="0" y1="12" x2="0" y2="22" stroke="var(--pole-blue)" strokeWidth="2" strokeLinecap="round" opacity="0.85" />
            </motion.g>

          </g>
        </svg>
      </div>

      <RevealTag>Book your next set online.</RevealTag>
    </section>
  );
}
