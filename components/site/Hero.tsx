"use client";

import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { BookButton } from "@/components/booking/BookingContext";
import { OpenStatusPill } from "@/components/site/OpenStatus";
import type { TenantSite } from "@/lib/site/types";

function callLabel(kind: TenantSite["kind"]) {
  if (kind === "dental") return "Call the clinic";
  if (kind === "auto_detailing") return "Get a quote";
  return "Call us";
}

/**
 * Window lettering over a glowing backdrop. On scroll the lettering lifts, shrinks and
 * blurs away; scrolling back up reverses it. Barbershops get the animated pole;
 * all other kinds get a soft radial glow using the theme's accent colours.
 */
export function Hero({ site }: { site: TenantSite }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const letterY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const letterScale = useTransform(scrollYProgress, [0, 1], [1, 0.82]);
  const letterOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const letterBlur = useTransform(scrollYProgress, [0, 0.75], [0, 10]);
  const letterFilter = useMotionTemplate`blur(${letterBlur}px)`;
  const poleY = useTransform(scrollYProgress, [0, 1], [0, 160]);
  const poleRotate = useTransform(scrollYProgress, [0, 1], [-8, 4]);
  const paneY = useTransform(scrollYProgress, [0, 1], [0, -40]);

  const still = !!reduce;
  const rest = site.name.replace(site.wordmark, "").trim();

  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-28 text-center">
      {/* Backdrop: animated pole for barbershops, soft accent glow for all other kinds */}
      <motion.div
        aria-hidden
        className="absolute left-1/2 top-[8%] -z-10 h-[78%] w-[clamp(5rem,16vw,9rem)] -translate-x-1/2"
        style={still ? undefined : { y: poleY, rotate: poleRotate }}
      >
        {site.kind === "barbershop" ? (
          <>
            <div className="pole-stripes pole-anim absolute inset-0 rounded-full opacity-90 blur-[14px] [animation:pole-spin_3.5s_linear_infinite]" />
            <div className="pole-stripes pole-anim absolute inset-[18%] rounded-full opacity-70 blur-[34px] [animation:pole-spin_3.5s_linear_infinite]" />
          </>
        ) : (
          <>
            <div className="absolute inset-0 rounded-full opacity-80 blur-[40px]" style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 65%)" }} />
            <div className="absolute inset-[15%] rounded-full opacity-55 blur-[60px]" style={{ background: "radial-gradient(ellipse, var(--pole-blue) 0%, transparent 70%)" }} />
          </>
        )}
      </motion.div>

      <motion.div
        className="relative"
        style={still ? undefined : { y: letterY, scale: letterScale, opacity: letterOpacity, filter: letterFilter }}
      >
        <h1 className="hero-in display m-0 text-[clamp(3rem,15.5vw,10rem)] font-extrabold leading-[0.9] [text-shadow:0_0_42px_rgba(255,77,94,0.35),0_0_2px_rgba(255,255,255,0.6)]">
          {site.wordmark}
        </h1>
        {rest && (
          <p className="m-0 mt-3 font-[family-name:var(--font-display)] text-[clamp(0.95rem,2.6vw,1.35rem)] font-medium tracking-[0.18em] text-ice/85">
            {rest}
          </p>
        )}
      </motion.div>

      <motion.div
        className="pane pane-hero mt-10 w-full max-w-[34rem] p-5 text-left sm:p-7"
        style={still ? undefined : { y: paneY }}
      >
        <OpenStatusPill site={site} />
        <p className="m-0 mt-4 font-[family-name:var(--font-display)] text-[clamp(1.35rem,1rem+2vw,2rem)] font-semibold leading-tight">
          {site.content.hero.headline}
        </p>
        <p className="m-0 mt-2 text-chrome">{site.content.hero.subheadline}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <BookButton className="btn btn-primary flex-1 sm:flex-none">{site.content.hero.ctaLabel}</BookButton>
          <a className="btn btn-glass flex-1 sm:flex-none" href={`tel:${site.content.contact.phone.replace(/\D/g, "")}`}>
            {callLabel(site.kind)}
          </a>
        </div>
      </motion.div>

      <a
        href="#services"
        className="absolute bottom-6 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full text-chrome transition-colors hover:text-ice"
        aria-label="See services and prices"
      >
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="motion-safe:animate-bounce">
          <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}
