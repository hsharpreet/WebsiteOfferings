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
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Homepage motion before the second offer ribbon.
 * Not imported. Swap it back over StageMotion.tsx to restore the shop-only ribbon.
 */

const TRADES = [
  "Barbershops",
  "Hair salons",
  "Nail studios",
  "Dental offices",
  "Auto detailers",
  "Any service business",
];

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

export function TradeMarquee() {
  const reduce = useReducedMotion();
  const line = TRADES.join(" · ");

  if (reduce) {
    return <p className="m-0 text-center text-sm text-chrome">{line}</p>;
  }

  return (
    <>
      <p className="sr-only">{line}</p>
      <div className="portal-marquee" aria-hidden>
        <div className="portal-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} className="portal-marquee-row">
              {TRADES.map((name) => (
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
