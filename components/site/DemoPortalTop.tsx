"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { useSiteChrome } from "@/lib/i18n/context";

export const DEMO_TOP_ID = "bookfront-demo-top";

/**
 * On demo shop sites, the same Bookfront offer bar + menu as every marketing page, plus the
 * "this is a demo" strip. It sits at the top of the page and scrolls away; the shop's own
 * header then pins to the top (see useDemoTopHeight in SiteHeader).
 */
export function DemoPortalTop({ partial }: { partial: boolean }) {
  const chrome = useSiteChrome();
  return (
    <div id={DEMO_TOP_ID} className="bookfront-chrome bookfront-portal relative z-40 ah ah-flow">
      <OfferBar />
      <PortalNav />
      <div className="demo-banner demo-banner-inline">
        <span>
          {chrome.demo}
          {partial ? ` ${chrome.demoPartial}` : ""}
        </span>
        <Link href="/request" className="demo-banner-cta">
          {chrome.want}
        </Link>
      </div>
    </div>
  );
}

/** Height of the Bookfront block above a demo site (0 on real shop sites, where it isn't rendered). */
export function useDemoTopHeight(): number {
  const [h, setH] = useState(0);
  const ro = useRef<ResizeObserver | null>(null);
  useEffect(() => {
    const el = document.getElementById(DEMO_TOP_ID);
    if (!el) return;
    const update = () => setH(el.getBoundingClientRect().height);
    update();
    ro.current = new ResizeObserver(update);
    ro.current.observe(el);
    return () => ro.current?.disconnect();
  }, []);
  return h;
}
