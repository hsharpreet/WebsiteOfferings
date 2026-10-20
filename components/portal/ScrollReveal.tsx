"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
  /** Extra seconds before the entrance starts — use for staggered siblings. */
  delay?: number;
  /** y offset to travel from; defaults to 36. */
  distance?: number;
}

/**
 * Wraps any content so it fades, rises and scales into view once it enters
 * the viewport. Plays once; does not reverse on scroll-up (unlike FrostIn).
 * Disables itself under prefers-reduced-motion.
 */
export function ScrollReveal({ children, className, delay = 0, distance = 36 }: Props) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-56px" }}
      transition={{
        duration: 0.7,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}

/** Staggered grid: each child reveals delay * index seconds after the first. */
export function StaggerGrid({
  children,
  className,
  stagger = 0.08,
}: {
  children: ReactNode[];
  className?: string;
  stagger?: number;
}) {
  return (
    <div className={className}>
      {children.map((child, i) => (
        <ScrollReveal key={i} delay={i * stagger}>
          {child}
        </ScrollReveal>
      ))}
    </div>
  );
}
