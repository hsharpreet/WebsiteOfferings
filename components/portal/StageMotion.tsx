"use client";

import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePortalCopy } from "@/lib/i18n/context";

/**
 * Homepage motion, one idea per section. All of it is the Motion library
 * already in the project (scroll progress → transform), plus two CSS loops
 * for the trade marquee and the receptionist equalizer.
 * prefers-reduced-motion renders the finished, still version.
 */

/**
 * A full-width row of equal cards, centred like the example shops.
 * The first time the row reaches the reader the cards do a single 360° spin
 * together, then sit still so a flip inside a card is not fighting a transform.
 */
export function SettleRow({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    if (reduce) return;
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setSpin(true);
        observer.disconnect();
      },
      { threshold: 0.45 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [reduce]);

  return (
    <div ref={ref} className={`portal-hrow${spin ? " is-spinning" : ""}`}>
      <div className="portal-hrow-track">{children}</div>
    </div>
  );
}

export function HeroDrift({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0.25, 1], [0, -48]);
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [1, 1, 0.4]);
  const scale = useTransform(scrollYProgress, [0.25, 1], [1, 0.97]);

  if (reduce) return <div>{children}</div>;
  return (
    <motion.div ref={ref} style={{ y, opacity, scale }}>
      {children}
    </motion.div>
  );
}

function MarqueeRow({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  return (
    <div className="portal-marquee" aria-hidden>
      <div className={`portal-marquee-track${reverse ? " is-reverse" : ""}`}>
        {[0, 1].map((copy) => (
          <span key={copy} className="portal-marquee-row">
            {items.map((name) => (
              <span key={`${copy}-${name}`} className="portal-marquee-item">
                {name}
                <span className={`portal-marquee-dot${reverse ? " is-blue" : ""}`} />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

export function TradeMarquee() {
  const reduce = useReducedMotion();
  const t = usePortalCopy();

  if (reduce) {
    return (
      <div className="text-center text-sm text-ice">
        <p className="m-0">{t.trades.join(" · ")}</p>
        <p className="m-0 mt-2">{t.offers.join(" · ")}</p>
      </div>
    );
  }

  return (
    <>
      <p className="sr-only">
        {t.trades.join(", ")}. {t.offers.join(", ")}.
      </p>
      <div className="portal-marquee-stack">
        <MarqueeRow items={t.trades} />
        <MarqueeRow items={t.offers} reverse />
      </div>
    </>
  );
}

export function StatValue({ value, prefix = "" }: { value: number; prefix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const motionVal = useMotionValue(reduce ? value : 0);
  const text = useTransform(motionVal, (v) => `${prefix}${Math.round(v)}`);

  useEffect(() => {
    if (reduce) {
      motionVal.set(value);
      return;
    }
    if (!inView) return;
    const controls = animate(motionVal, value, {
      duration: 1.15,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [inView, motionVal, reduce, value]);

  return (
    <motion.span ref={ref} className="portal-stat-value">
      {text}
    </motion.span>
  );
}

export function SideIn({
  children,
  from,
  className,
}: {
  children: ReactNode;
  from: "left" | "right";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.75"],
  });
  const x = useTransform(scrollYProgress, [0, 1], [from === "left" ? -56 : 56, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.4, 1], [0, 0.5, 1]);

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} className={className} style={{ x, opacity }}>
      {children}
    </motion.div>
  );
}

export function RiseIn({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.7"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);

  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div ref={ref} className={className} style={{ y, scale, opacity }}>
      {children}
    </motion.div>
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
