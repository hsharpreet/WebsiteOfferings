"use client";

/**
 * DemoGrid — the four demo cards fly in from the four corners of the screen
 * as the grid enters the viewport. Each card is a different diagonal direction.
 */

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";

interface Card {
  href: string;
  badge: string;
  badgeClass: string;
  name: string;
  location: string;
  desc: string;
}

const CARDS: Card[] = [
  {
    href: "/s/northline",
    badge: "Barbershop",
    badgeClass: "portal-demo-badge",
    name: "Northline Barber Co.",
    location: "Chestermere, AB",
    desc: "3 barbers · 6 services · live booking",
  },
  {
    href: "/s/brentwood-dental",
    badge: "Dental office",
    badgeClass: "portal-demo-badge portal-demo-badge-teal",
    name: "Brentwood Dental Centre",
    location: "Calgary, AB",
    desc: "2 dentists · 5 services · emergency slots",
  },
  {
    href: "/s/velvet-nails",
    badge: "Nail studio",
    badgeClass: "portal-demo-badge portal-demo-badge-rose",
    name: "Velvet Nail Studio",
    location: "St. Albert, AB",
    desc: "2 nail techs · 6 services · appointment-only",
  },
  {
    href: "/s/apex-auto",
    badge: "Auto detailing",
    badgeClass: "portal-demo-badge portal-demo-badge-orange",
    name: "Apex Auto Detailing",
    location: "Red Deer, AB",
    desc: "2 detailers · 6 services · ceramic coating",
  },
];

/* Each card flies in from a different corner */
const ORIGINS = [
  { x: -80, y: -60 }, // top-left
  { x: 80,  y: -60 }, // top-right
  { x: -80, y: 60  }, // bottom-left
  { x: 80,  y: 60  }, // bottom-right
];

export function DemoGrid() {
  const reduce = useReducedMotion();

  return (
    <div className="portal-demo-grid">
      {CARDS.map((card, i) => (
        <motion.div
          key={card.href}
          initial={reduce ? {} : { opacity: 0, x: ORIGINS[i].x, y: ORIGINS[i].y, scale: 0.88 }}
          whileInView={reduce ? {} : { opacity: 1, x: 0, y: 0, scale: 1 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{
            duration: 0.75,
            delay: i * 0.09,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <Link href={card.href} className="pane portal-demo-card">
            <div className={card.badgeClass}>{card.badge}</div>
            <h3 className="portal-demo-name">{card.name}</h3>
            <p className="portal-demo-location">{card.location}</p>
            <p className="portal-demo-desc">{card.desc}</p>
            <span className="portal-demo-link">Explore demo →</span>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
