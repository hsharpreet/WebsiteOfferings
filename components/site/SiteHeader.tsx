"use client";

import { useEffect } from "react";
import { motion, useMotionTemplate, useMotionValue, useScroll, useTransform } from "motion/react";
import { BookButton } from "@/components/booking/BookingContext";
import { useSiteChrome } from "@/lib/i18n/context";
import { useDemoTopHeight } from "@/components/site/DemoPortalTop";
import { resolveSiteActions } from "@/lib/site/booking-action";
import type { TenantSite } from "@/lib/site/types";

/** Header background RGB, derived per-kind so light themes get a matching frosted bar. */
function headerRgb(kind: TenantSite["kind"]) {
  if (kind === "dental") return "220, 242, 255";
  if (kind === "nail_studio") return "255, 240, 247";
  if (kind === "real_estate") return "20, 16, 12";
  return "14, 22, 38";
}

function headerBorderRgb(kind: TenantSite["kind"]) {
  if (kind === "dental") return "2, 132, 199";
  if (kind === "nail_studio") return "201, 79, 122";
  if (kind === "real_estate") return "196, 162, 101";
  return "255, 255, 255";
}

/** Floating glass bar. It frosts over as you leave the hero and clears when you return to the top. */
export function SiteHeader({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const actions = resolveSiteActions(site, chrome);
  const links = [
    { href: "#services", label: chrome.services },
    { href: "#team", label: chrome.team },
    { href: "#visit", label: chrome.hours },
  ];
  const { scrollY } = useScroll();
  const bg = useTransform(scrollY, [0, 220], [0.0, 0.72]);
  const edge = useTransform(scrollY, [0, 220], [0.0, 0.2]);
  const blur = useTransform(scrollY, [0, 220], [0, 22]);
  const saturate = useTransform(scrollY, [0, 220], [100, 150]);
  const rgb = headerRgb(site.kind);
  const borderRgb = headerBorderRgb(site.kind);
  const background = useMotionTemplate`rgba(${rgb}, ${bg})`;
  const borderColor = useMotionTemplate`rgba(${borderRgb}, ${edge})`;
  const backdrop = useMotionTemplate`blur(${blur}px) saturate(${saturate}%)`;
  const wordmarkOpacity = useTransform(scrollY, [120, 320], [0, 1]);
  // Demo sites: sit just below the Bookfront menu, then pin to the top once it scrolls away.
  const demoTop = useDemoTopHeight();
  const demoTopMv = useMotionValue(0);
  useEffect(() => demoTopMv.set(demoTop), [demoTop, demoTopMv]);
  const top = useTransform([scrollY, demoTopMv], ([y, h]: number[]) => Math.max(0, h - y));

  return (
    <motion.header style={{ top }} className="fixed inset-x-0 top-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:pr-12">
      <motion.nav
        aria-label="Main"
        className="mx-auto flex h-14 max-w-5xl items-center gap-2 rounded-full border pl-5 pr-2"
        style={{ background, borderColor, backdropFilter: backdrop, WebkitBackdropFilter: backdrop }}
      >
        <motion.a
          href="#top"
          className="mr-auto min-w-0 truncate font-[family-name:var(--font-display)] text-base font-bold tracking-tight text-ice no-underline"
          style={{ opacity: wordmarkOpacity }}
        >
          {site.wordmark}
        </motion.a>
        <ul className="m-0 hidden list-none items-center gap-1 p-0 sm:flex">
          {links.map((l) => (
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
        {actions.mode === "booking_url" ? (
          <a
            href={actions.header.href}
            target="_blank"
            rel="noopener"
            className="btn btn-primary h-11 min-h-0 shrink-0 px-4 text-sm"
          >
            {actions.header.label}
          </a>
        ) : actions.mode === "demo_sheet" ? (
          <BookButton className="btn btn-primary h-11 min-h-0 shrink-0 px-4 text-sm">
            {actions.headerLabel}
          </BookButton>
        ) : actions.header ? (
          <a
            href={actions.header.href}
            {...(actions.header.newTab ? { target: "_blank", rel: "noopener" } : {})}
            className="btn btn-primary h-11 min-h-0 shrink-0 px-4 text-sm"
          >
            {actions.header.label}
          </a>
        ) : null}
      </motion.nav>
    </motion.header>
  );
}
