"use client";

import { motion, useMotionTemplate, useScroll, useTransform } from "motion/react";
import { BookButton } from "@/components/booking/BookingContext";
import type { TenantSite } from "@/lib/site/types";

const LINKS = [
  { href: "#services", label: "Services" },
  { href: "#team", label: "Team" },
  { href: "#visit", label: "Hours" },
];

/** Floating glass bar. It frosts over as you leave the hero and clears when you return to the top. */
export function SiteHeader({ site }: { site: TenantSite }) {
  const { scrollY } = useScroll();
  const bg = useTransform(scrollY, [0, 220], [0.0, 0.62]);
  const edge = useTransform(scrollY, [0, 220], [0.0, 0.14]);
  const blur = useTransform(scrollY, [0, 220], [0, 22]);
  const saturate = useTransform(scrollY, [0, 220], [100, 150]);
  const background = useMotionTemplate`rgba(14, 22, 38, ${bg})`;
  const borderColor = useMotionTemplate`rgba(255, 255, 255, ${edge})`;
  const backdrop = useMotionTemplate`blur(${blur}px) saturate(${saturate}%)`;
  const wordmarkOpacity = useTransform(scrollY, [120, 320], [0, 1]);

  return (
    <header className="fixed inset-x-0 top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:pr-12">
      <motion.nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-5xl items-center gap-2 rounded-full border pl-5 pr-2"
        style={{ background, borderColor, backdropFilter: backdrop, WebkitBackdropFilter: backdrop }}
      >
        <motion.a
          href="#top"
          className="mr-auto font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-ice no-underline"
          style={{ opacity: wordmarkOpacity }}
        >
          {site.wordmark}
        </motion.a>
        <ul className="m-0 hidden list-none items-center gap-1 p-0 sm:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className="rounded-full px-3 py-2 text-sm text-chrome no-underline transition-colors hover:bg-white/8 hover:text-ice"
              >
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <BookButton className="btn btn-primary h-10 min-h-0 px-4 text-sm">Book</BookButton>
      </motion.nav>
    </header>
  );
}
