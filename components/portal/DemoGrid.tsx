"use client";

/**
 * DemoGrid — the four demo cards fly in from the four corners of the screen
 * as the grid enters the viewport. Each card is a different diagonal direction.
 */

import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";
import { usePortalCopy } from "@/lib/i18n/context";
import type { PortalCopy } from "@/lib/i18n/portal";

type Card = PortalCopy["demos"][number];

/* Each card flies in from a different corner */
const ORIGINS = [
  { x: -36, y: 28 },
  { x: -12, y: 28 },
  { x: 12, y: 28 },
  { x: 36, y: 28 },
  { x: 0, y: 40 },
];

export function DemoGrid() {
  const t = usePortalCopy();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.4"],
  });

  return (
    <div ref={ref} className="portal-demo-grid">
      {t.demos.map((card, i) => (
        <DemoCard key={card.href} card={card} index={i} progress={scrollYProgress} still={!!reduce} explore={t.explore} />
      ))}
    </div>
  );
}

function DemoCard({
  card,
  index,
  progress,
  still,
  explore,
}: {
  card: Card;
  index: number;
  progress: MotionValue<number>;
  still: boolean;
  explore: string;
}) {
  const start = index * 0.08;
  const x = useTransform(progress, [start, 1], [ORIGINS[index].x, 0]);
  const y = useTransform(progress, [start, 1], [ORIGINS[index].y, 0]);
  const opacity = useTransform(progress, [start, Math.min(start + 0.35, 1)], [0, 1]);
  const scale = useTransform(progress, [start, 1], [0.9, 1]);
  const link = (
    <Link href={card.href} className="pane portal-demo-card">
      <div className={card.badgeClass}>{card.badge}</div>
      <h3 className="portal-demo-name">{card.name}</h3>
      <p className="portal-demo-location">{card.location}</p>
      <p className="portal-demo-desc">{card.desc}</p>
      <span className="portal-demo-link">{explore}</span>
    </Link>
  );

  if (still) return link;
  return <motion.div style={{ x, y, opacity, scale }}>{link}</motion.div>;
}
