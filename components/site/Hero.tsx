"use client";

import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { BookButton } from "@/components/booking/BookingContext";
import { OpenStatusPill } from "@/components/site/OpenStatus";
import { useSiteChrome } from "@/lib/i18n/context";
import type { SiteChrome } from "@/lib/i18n/chrome";
import type { TenantSite } from "@/lib/site/types";

function callLabel(kind: TenantSite["kind"], chrome: SiteChrome) {
  if (kind === "dental") return chrome.callClinic;
  if (kind === "auto_detailing") return chrome.getQuote;
  if (kind === "real_estate") return chrome.bookShowing;
  return chrome.callUs;
}

const SCROLL_ARROW = (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden className="motion-safe:animate-bounce">
    <path d="M5 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Unsplash CDN photos — one per business kind. Replace with licensed photos before going live. */
const HERO_PHOTOS: Partial<Record<TenantSite["kind"], string>> = {
  nail_studio:    "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=1920&q=85&auto=format&fit=crop",
  barbershop:     "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1920&q=85&auto=format&fit=crop",
  dental:         "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=1920&q=85&auto=format&fit=crop",
  auto_detailing: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1920&q=85&auto=format&fit=crop",
};

/** Gradient overlay applied over the photo — tuned per theme (dark vs light). */
const HERO_OVERLAYS: Partial<Record<TenantSite["kind"], string>> = {
  nail_studio:    "linear-gradient(to bottom, rgba(255,245,247,0.82) 0%, rgba(255,225,235,0.55) 45%, rgba(255,245,247,0.80) 100%)",
  barbershop:     "linear-gradient(to bottom, rgba(7,13,24,0.82) 0%, rgba(7,13,24,0.58) 45%, rgba(7,13,24,0.80) 100%)",
  dental:         "linear-gradient(to bottom, rgba(240,249,255,0.85) 0%, rgba(224,242,254,0.58) 45%, rgba(240,249,255,0.83) 100%)",
  auto_detailing: "linear-gradient(to bottom, rgba(9,9,11,0.90) 0%, rgba(9,9,11,0.68) 45%, rgba(9,9,11,0.88) 100%)",
};

/**
 * Parallax photo background layer. Image moves at 28% of the scroll speed
 * so it appears to float behind the content. Works on all devices.
 */
function HeroPhoto({ kind, scrollYProgress }: { kind: TenantSite["kind"]; scrollYProgress: ReturnType<typeof useScroll>["scrollYProgress"] }) {
  const reduce = useReducedMotion();
  const photo   = HERO_PHOTOS[kind];
  const overlay = HERO_OVERLAYS[kind];
  const imgY    = useTransform(scrollYProgress, [0, 1], ["0%", "28%"]);

  if (!photo) return null;

  return (
    <div aria-hidden className="absolute inset-0 -z-30 overflow-hidden">
      <motion.div
        className="absolute inset-[-15%] bg-cover bg-center"
        style={{ backgroundImage: `url(${photo})`, y: reduce ? 0 : imgY }}
      />
      {overlay && <div className="absolute inset-0" style={{ background: overlay }} />}
    </div>
  );
}

/**
 * Hero section — four distinct layouts, one per business kind.
 * Every layout includes a parallax photo background.
 */
export function Hero({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const phoneLabel = callLabel(site.kind, chrome);
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });

  const letterY       = useTransform(scrollYProgress, [0, 1],    [0, -120]);
  const letterScale   = useTransform(scrollYProgress, [0, 1],    [1, 0.82]);
  const letterOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const letterBlur    = useTransform(scrollYProgress, [0, 0.75], [0, 10]);
  const letterFilter  = useMotionTemplate`blur(${letterBlur}px)`;
  const poleY         = useTransform(scrollYProgress, [0, 1],    [0, 160]);
  const poleRotate    = useTransform(scrollYProgress, [0, 1],    [-8, 4]);
  const paneY         = useTransform(scrollYProgress, [0, 1],    [0, -40]);

  const still = !!reduce;
  const rest  = site.name.replace(site.wordmark, "").trim();
  const tel   = `tel:${site.content.contact.phone.replace(/\D/g, "")}`;

  /* ── Dental: split two-column layout ─────────────────────────────────── */
  if (site.kind === "dental") {
    return (
      <section
        ref={ref}
        className="relative isolate flex min-h-[100svh] flex-col items-start justify-center gap-8 overflow-hidden px-5 pb-16 pt-28 sm:px-8 md:flex-row md:items-center md:gap-12 md:px-12"
      >
        <HeroPhoto kind={site.kind} scrollYProgress={scrollYProgress} />
        <div aria-hidden className="pointer-events-none absolute left-[30%] top-[20%] -z-10 h-[60%] w-[60%] -translate-x-1/2 -translate-y-1/2">
          <div className="absolute inset-0 rounded-full opacity-35 blur-[100px]" style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 60%)" }} />
        </div>

        <div className="flex-1 max-w-xl">
          <p className="m-0 mb-4 text-xs font-bold uppercase tracking-[0.22em] text-pole-red">
            Dental care · {site.content.contact.address}
          </p>
          <h1 className="hero-in display m-0 text-[clamp(2.6rem,6.5vw,5.5rem)] font-extrabold leading-[0.95]">
            {site.wordmark}
          </h1>
          {rest && (
            <p className="m-0 mt-2 font-[family-name:var(--font-display)] text-[clamp(0.9rem,2vw,1.1rem)] font-medium tracking-[0.18em] text-ice/70">
              {rest}
            </p>
          )}
          <p className="m-0 mt-6 font-[family-name:var(--font-display)] text-[clamp(1.2rem,2.2vw,1.7rem)] font-semibold leading-tight">
            {site.content.hero.headline}
          </p>
          <p className="m-0 mt-3 max-w-prose text-chrome">{site.content.hero.subheadline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <BookButton className="btn btn-primary">{site.content.hero.ctaLabel}</BookButton>
            <a className="btn btn-glass" href={tel}>{phoneLabel}</a>
          </div>
        </div>

        <div className="pane pane-hero w-full p-5 sm:p-6 md:w-80 md:shrink-0">
          <OpenStatusPill site={site} />
          <p className="m-0 mt-4 font-[family-name:var(--font-display)] text-sm font-semibold uppercase tracking-widest text-ice/60">
            Why patients choose us
          </p>
          <ul className="m-0 mt-3 list-none p-0 flex flex-col gap-2.5">
            {["Online booking — under 60 seconds", "Same-day emergency slots", "Direct insurance billing", "No surprise fees — confirmed before treatment"].map(item => (
              <li key={item} className="flex items-start gap-2 text-sm text-chrome">
                <span className="mt-0.5 shrink-0 font-bold text-pole-red">✓</span>
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-4 border-t border-white/10 pt-4 text-sm text-chrome">
            {site.content.contact.phone}
          </div>
        </div>

        <a href="#services" className="absolute bottom-6 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full text-chrome transition-colors hover:text-ice" aria-label="See services">
          {SCROLL_ARROW}
        </a>
      </section>
    );
  }

  /* ── Auto Detailing: bottom-left, ghost wordmark ─────────────────────── */
  if (site.kind === "auto_detailing") {
    return (
      <section
        ref={ref}
        className="relative isolate flex min-h-[100svh] flex-col justify-end overflow-hidden px-5 pb-16 pt-28 sm:px-8"
      >
        <HeroPhoto kind={site.kind} scrollYProgress={scrollYProgress} />
        <div aria-hidden className="pointer-events-none absolute inset-0 flex select-none items-center justify-center overflow-hidden">
          <span className="display whitespace-nowrap font-black leading-none text-ice/[0.03] [font-size:clamp(6rem,22vw,18rem)]">
            {site.wordmark}
          </span>
        </div>
        <motion.div
          aria-hidden
          className="pointer-events-none absolute -z-10 -right-[8%] top-[4%] h-[55%] w-[50%]"
          style={still ? undefined : { y: poleY }}
        >
          <div className="absolute inset-0 rounded-full opacity-55 blur-[70px]" style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 65%)" }} />
        </motion.div>

        <motion.div
          className="relative max-w-2xl"
          style={still ? undefined : { y: letterY, opacity: letterOpacity }}
        >
          <p className="m-0 mb-4 text-xs font-bold uppercase tracking-[0.25em] text-pole-red">
            {site.content.contact.address} · Auto Detailing
          </p>
          <h1 className="hero-in display m-0 text-[clamp(3rem,11vw,8rem)] font-extrabold leading-[0.88]">
            {site.wordmark}
          </h1>
          {rest && (
            <p className="m-0 mt-2 font-[family-name:var(--font-display)] text-lg tracking-wider text-ice/55">{rest}</p>
          )}
          <p className="m-0 mt-5 font-[family-name:var(--font-display)] text-[clamp(1.1rem,2vw,1.5rem)] font-semibold leading-tight">
            {site.content.hero.headline}
          </p>
          <p className="m-0 mt-3 max-w-lg text-chrome">{site.content.hero.subheadline}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <BookButton className="btn btn-primary">{site.content.hero.ctaLabel}</BookButton>
            <a className="btn btn-glass" href={tel}>{phoneLabel}</a>
          </div>
        </motion.div>

        <a href="#services" className="absolute bottom-6 right-6 grid h-11 w-11 place-items-center rounded-full text-chrome transition-colors hover:text-ice" aria-label="See services">
          {SCROLL_ARROW}
        </a>
      </section>
    );
  }

  /* ── Default: centred — barbershop, nail studio, others ──────────────── */
  return (
    <section ref={ref} className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-4 pb-16 pt-28 text-center">
      <HeroPhoto kind={site.kind} scrollYProgress={scrollYProgress} />

      {/* Pole for barbershop, soft glow for nail/others */}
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
          <a className="btn btn-glass flex-1 sm:flex-none" href={tel}>{phoneLabel}</a>
        </div>
      </motion.div>

      <a
        href="#services"
        className="absolute bottom-6 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full text-chrome transition-colors hover:text-ice"
        aria-label="See services and prices"
      >
        {SCROLL_ARROW}
      </a>
    </section>
  );
}
