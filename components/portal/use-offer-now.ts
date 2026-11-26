"use client";

import { useSyncExternalStore } from "react";
import { CHRISTMAS_ENDS_MS } from "@/lib/pricing";

/**
 * Clock for the promo banner and the pricing promo line.
 * Prerender and hydration see 0 (cacheComponents rejects Date.now() on the server),
 * which we treat as still inside the offer so the cached HTML matches.
 * The browser then uses the real clock and hides the promo after COUPON_ENDS_MS,
 * including on a page that was cached before the end. An open tab checks every 30 seconds.
 */
const listeners = new Set<() => void>();
let timer: number | undefined;
let snapshot = 0;

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    snapshot = Date.now();
    timer = window.setInterval(() => {
      const next = Date.now();
      if (next !== snapshot) {
        snapshot = next;
        listeners.forEach((fn) => fn());
      }
    }, 30_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
      snapshot = 0;
    }
  };
}

function getSnapshot() {
  if (snapshot === 0) snapshot = Date.now();
  return snapshot;
}

function getServerSnapshot() {
  return 0;
}

/** `override` is for tests. Otherwise this is the shared clock. */
export function useOfferNow(override?: number): number {
  const live = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  if (override !== undefined) return override;
  return live === 0 ? CHRISTMAS_ENDS_MS - 1 : live;
}
