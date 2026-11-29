"use client";

import { motion, useMotionValueEvent, useReducedMotion, useScroll } from "motion/react";
import { useState } from "react";
import { BookButton } from "@/components/booking/BookingContext";
import { OpenStatusPill } from "@/components/site/OpenStatus";
import { useSiteChrome } from "@/lib/i18n/context";
import { resolveSiteActions } from "@/lib/site/booking-action";
import type { TenantSite } from "@/lib/site/types";

/** Thumb-reach booking bar on phones. Appears once the hero's button has scrolled away. */
export function MobileBookBar({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const actions = resolveSiteActions(site, chrome);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  const [shown, setShown] = useState(false);
  useMotionValueEvent(scrollY, "change", (v) => setShown(v > window.innerHeight * 0.75));

  if (actions.mode === "fallback" && actions.mobile.length === 0) return null;

  return (
    <motion.div
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 md:hidden"
      initial={false}
      animate={shown ? { y: 0, opacity: 1 } : { y: reduce ? 0 : 96, opacity: 0 }}
      transition={{ type: "spring", stiffness: 420, damping: 36 }}
      style={{ pointerEvents: shown ? "auto" : "none" }}
      aria-hidden={!shown}
    >
      {actions.mode === "booking_url" ? (
        <div className="pane pane-strong flex items-center gap-3 rounded-full p-2 pl-4">
          <div className="min-w-0 flex-1 truncate">
            <OpenStatusPill site={site} compact />
          </div>
          <a
            href={actions.mobile[0].href}
            target="_blank"
            rel="noopener"
            className="btn btn-primary h-11 min-h-0 shrink-0 px-5 text-sm"
            tabIndex={shown ? 0 : -1}
          >
            {actions.mobile[0].label}
          </a>
        </div>
      ) : actions.mode === "demo_sheet" ? (
        <div className="pane pane-strong flex items-center gap-3 rounded-full p-2 pl-4">
          <div className="min-w-0 flex-1 truncate">
            <OpenStatusPill site={site} compact />
          </div>
          <BookButton className="btn btn-primary h-11 min-h-0 shrink-0 px-5" tabIndex={shown ? 0 : -1}>
            {actions.mobileLabel}
          </BookButton>
        </div>
      ) : (
        <div className="pane pane-strong flex items-center gap-2 rounded-full p-2">
          {actions.mobile.map((item, idx) => (
            <a
              key={item.href}
              href={item.href}
              {...(item.newTab ? { target: "_blank", rel: "noopener" } : {})}
              className={
                idx === actions.mobile.length - 1
                  ? "btn btn-primary h-11 min-h-0 flex-1 px-4 text-sm"
                  : "btn btn-glass h-11 min-h-0 flex-1 px-4 text-sm"
              }
              tabIndex={shown ? 0 : -1}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </motion.div>
  );
}
