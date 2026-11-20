"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useEffect, useRef, type ReactNode, type RefObject } from "react";
import { usePortalCopy } from "@/lib/i18n/context";

/**
 * Home page motion (WEB-033): five moments, each played once and never reversed.
 * 1. Hero headline stagger: CSS only (.home-stagger in globals.css), so it runs before hydration.
 * 2. Proof thumbnails rise once (Reveal).
 * 3. Journey connector draws with scroll, the one scroll-linked effect (JourneyTimeline).
 * 4. Price counts down once (PriceCount).
 * 5. Closing call to action fades in once (Reveal).
 * Transform and opacity only. prefers-reduced-motion renders the final state and stops the marquee.
 */

const EASE = [0.22, 1, 0.36, 1] as const;

/** Rises (or only fades, with y = 0) into place the first time it is on screen. Never reverses. */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 20,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** A connector line that draws as the reader scrolls through `target`. */
export function ScrollLine({ target, className }: { target: RefObject<HTMLElement | null>; className?: string }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset: ["start 0.75", "end 0.6"] });
  // Smooths wheel steps a little; the line only ever grows (never reverses).
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const drawn = useMotionValue(0);
  useMotionValueEvent(smooth, "change", (v) => {
    if (v > drawn.get()) drawn.set(Math.min(1, v));
  });
  if (reduce) return <span className={className} aria-hidden />;
  return <motion.span className={className} style={{ scaleY: drawn }} aria-hidden />;
}

/** Counts a price down once, from `from` to `to`, the first time it is on screen. */
export function PriceCount({ from, to, format }: { from: number; to: number; format: (n: number) => string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.8 });
  // The server (and anyone without JavaScript) gets the real price; the count is only an extra.
  const value = useMotionValue(to);
  const text = useTransform(value, (v) => format(v === to || v === from ? v : Math.round(v)));
  const started = useRef(false);

  useEffect(() => {
    if (reduce || started.current) return;
    if (!inView) {
      value.set(from);
      return;
    }
    started.current = true;
    const controls = animate(value, to, { duration: 1.1, ease: EASE });
    return () => controls.stop();
  }, [inView, reduce, from, to, value]);

  return (
    <span ref={ref} className="home-price-count">
      <span className="sr-only">{format(to)}</span>
      <motion.span aria-hidden>{text}</motion.span>
    </span>
  );
}

/** One thin row of trades, sliding slowly. Reduced motion: a still, centred line. */
export function TradeMarquee() {
  const reduce = useReducedMotion();
  const t = usePortalCopy();

  if (reduce) {
    return <p className="home-trust-static">{t.trades.join(" · ")}</p>;
  }

  return (
    <>
      <p className="sr-only">{t.trades.join(", ")}.</p>
      <div className="portal-marquee" aria-hidden>
        <div className="portal-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="portal-marquee-row">
              {t.trades.map((name) => (
                <span key={`${copy}-${name}`} className="portal-marquee-item">
                  {name}
                  <span className="portal-marquee-dot" />
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

export function LiveLine() {
  return (
    <span className="portal-live-line" aria-hidden>
      <span />
      <span />
      <span />
      <span />
      <span />
    </span>
  );
}
