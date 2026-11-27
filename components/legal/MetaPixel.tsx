"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { CONSENT_KEY, parseConsent } from "@/lib/consent";
import { isEmbedPath } from "@/lib/embed-path";
import { PIXEL_ID, eventsForPath, flushPixel, installPixel, trackMeta } from "@/lib/meta-pixel";

const EVENT = "bookfront-consent";

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function allowed(): boolean {
  try {
    return parseConsent(localStorage.getItem(CONSENT_KEY))?.marketing === true;
  } catch {
    return false;
  }
}

/**
 * Loads the Meta Pixel after marketing consent and records PageView (and ViewContent on /pricing).
 * Does nothing when the pixel id is empty. The script tag is added in installPixel, not here.
 */
export function MetaPixel() {
  const marketing = useSyncExternalStore(subscribe, allowed, () => false);
  const pathname = usePathname();
  const seen = useRef<string | null>(null);

  useEffect(() => {
    if (!marketing || !PIXEL_ID || isEmbedPath(pathname)) return;
    if (!installPixel(PIXEL_ID)) return;
    if (seen.current !== pathname) {
      seen.current = pathname;
      for (const event of eventsForPath(pathname)) trackMeta(event);
    }
    flushPixel();
  }, [marketing, pathname]);

  return null;
}
