"use client";

/**
 * ParallaxDivider — a full-bleed image strip that sits between the About
 * and Services sections. The background image is fixed relative to the page
 * (CSS parallax) so it appears to stay still while content scrolls past it.
 *
 * Each business kind gets a different image and overlay, so the divider
 * reinforces each site's distinct visual identity.
 *
 * Uses a Framer Motion scroll-linked y transform as a fallback for mobile
 * Safari where background-attachment: fixed doesn't work.
 */

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import type { TenantSite } from "@/lib/site/types";

/* Different secondary image per kind — shows a different angle of the business */
const DIVIDER_PHOTOS: Partial<Record<TenantSite["kind"], string>> = {
  nail_studio:    "https://images.unsplash.com/photo-1604077159574-f97699b43bd9?w=1920&q=80&auto=format&fit=crop",
  barbershop:     "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=1920&q=80&auto=format&fit=crop",
  dental:         "https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=1920&q=80&auto=format&fit=crop",
  auto_detailing: "https://images.unsplash.com/photo-1607860108855-64acf2078ed9?w=1920&q=80&auto=format&fit=crop",
};

const DIVIDER_OVERLAYS: Partial<Record<TenantSite["kind"], string>> = {
  nail_studio:    "rgba(255,240,248,0.72)",
  barbershop:     "rgba(7,13,24,0.70)",
  dental:         "rgba(224,242,254,0.75)",
  auto_detailing: "rgba(9,9,11,0.78)",
};

export function ParallaxDivider({ kind }: { kind: TenantSite["kind"] }) {
  const photo   = DIVIDER_PHOTOS[kind];
  const overlay = DIVIDER_OVERLAYS[kind];
  const reduce  = useReducedMotion();
  const ref     = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["-18%", "18%"]);

  if (!photo) return null;

  return (
    <div
      ref={ref}
      aria-hidden
      className="relative h-52 overflow-hidden md:h-72"
    >
      {/* Parallax image layer */}
      <motion.div
        className="absolute inset-[-20%] bg-cover bg-center"
        style={{
          backgroundImage: `url(${photo})`,
          y: reduce ? 0 : imgY,
        }}
      />
      {/* Colour overlay — preserves theme identity */}
      {overlay && (
        <div className="absolute inset-0" style={{ background: overlay }} />
      )}
      {/* Subtle vignette at top and bottom edges for smooth blending */}
      <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[var(--night)] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--night)] to-transparent" />
    </div>
  );
}
