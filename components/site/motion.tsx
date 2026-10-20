"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import { useRef, type ReactNode } from "react";

/**
 * Rise-in: a glass pane rises and settles as it scrolls into view, and lifts away as it
 * scrolls out. Scroll-linked, so it plays in reverse when scrolling back up.
 * Only transform and opacity animate (cheap on phones); the frost itself is static CSS.
 */
export function FrostIn({
  children,
  className,
  as = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "li" | "article";
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  // 0 = top of pane at bottom of viewport, 1 = bottom of pane at top of viewport
  const y = useTransform(scrollYProgress, [0, 0.22, 0.85, 1], [60, 0, 0, -24]);
  const opacity = useTransform(scrollYProgress, [0, 0.18, 0.9, 1], [0, 1, 1, 0.35]);
  const scale = useTransform(scrollYProgress, [0, 0.22], [0.9, 1]);

  const Tag = motion[as];
  if (reduce) {
    return (
      <Tag ref={ref as never} id={id} className={className}>
        {children}
      </Tag>
    );
  }
  return (
    <Tag
      ref={ref as never}
      id={id}
      className={className}
      style={{ y, opacity, scale }}
    >
      {children}
    </Tag>
  );
}

/**
 * Zoom-in: more dramatic than FrostIn — elements scale from 80% and travel further.
 * Use for hero quotes, section intros, and any content that should command attention.
 */
export function ZoomIn({
  children,
  className,
  as = "div",
  id,
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "li" | "article";
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 0.28, 0.85, 1], [90, 0, 0, -28]);
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.9, 1], [0, 1, 1, 0.2]);
  const scale = useTransform(scrollYProgress, [0, 0.28], [0.8, 1]);

  const Tag = motion[as];
  if (reduce) {
    return (
      <Tag ref={ref as never} id={id} className={className}>
        {children}
      </Tag>
    );
  }
  return (
    <Tag
      ref={ref as never}
      id={id}
      className={className}
      style={{ y, opacity, scale }}
    >
      {children}
    </Tag>
  );
}

/**
 * Rows inside a pane slide in one after another as the list enters the viewport,
 * tied to scroll position rather than a timer.
 */
export function StaggerRow({ index, children }: { index: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.75"] });
  const delay = Math.min(index * 0.06, 0.3);
  const x = useTransform(scrollYProgress, [delay, 1], [28, 0], { clamp: true });
  const opacity = useTransform(scrollYProgress, [delay, 1], [0, 1], { clamp: true });
  if (reduce) return <div ref={ref}>{children}</div>;
  return (
    <motion.div ref={ref} style={{ x, opacity }}>
      {children}
    </motion.div>
  );
}

/**
 * The barber pole doubles as a scroll progress bar: it fills as you go down the page and
 * its stripes travel with your scroll. Right edge on wide screens, top edge on phones.
 */
export function BarberPoleProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress, scrollY } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const stripeShift = useTransform(scrollY, (v) => `${reduce ? 0 : -v * 0.35}px`);

  return (
    <div aria-hidden className="pointer-events-none fixed z-40 max-md:inset-x-0 max-md:top-0 max-md:h-[3px] md:bottom-[18vh] md:right-5 md:top-[18vh] md:w-[10px]">
      {/* glass tube */}
      <div className="absolute inset-0 overflow-hidden bg-white/5 md:rounded-full md:border md:border-white/15 md:shadow-[inset_0_1px_0_rgba(255,255,255,0.25)]">
        {/* phones: fill left to right */}
        <motion.div className="absolute inset-0 origin-left md:hidden" style={{ scaleX: progress }}>
          <motion.div className="pole-stripes absolute inset-0" style={{ backgroundPositionX: stripeShift }} />
        </motion.div>
        {/* wide screens: fill top to bottom */}
        <motion.div className="absolute inset-0 hidden origin-top md:block" style={{ scaleY: progress }}>
          <motion.div
            className="pole-stripes absolute inset-0 rounded-full shadow-[0_0_18px_rgba(255,77,94,0.6)]"
            style={{ backgroundPositionY: stripeShift }}
          />
        </motion.div>
      </div>
      {/* chrome caps on the tube */}
      <span className="absolute -top-2 left-1/2 hidden h-2 w-4 -translate-x-1/2 rounded-t-full bg-gradient-to-b from-[#e8edf5] to-[#7d8798] md:block" />
      <span className="absolute -bottom-2 left-1/2 hidden h-2 w-4 -translate-x-1/2 rounded-b-full bg-gradient-to-t from-[#e8edf5] to-[#7d8798] md:block" />
    </div>
  );
}
