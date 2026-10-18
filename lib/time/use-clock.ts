"use client";

import { useSyncExternalStore } from "react";
import { localNow, type LocalNow } from "@/lib/time/local";

/**
 * One shared minute-resolution clock for all client components.
 * Server render and the cached page see `null` (no clock on the server), so the page stays
 * static; the browser fills in the live time after hydration.
 */
const listeners = new Set<() => void>();
let timer: number | undefined;
let snapshot = 0;

function minuteNow() {
  return Math.floor(Date.now() / 60_000) * 60_000;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (timer === undefined) {
    timer = window.setInterval(() => {
      const next = minuteNow();
      if (next !== snapshot) {
        snapshot = next;
        listeners.forEach((l) => l());
      }
    }, 15_000);
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && timer !== undefined) {
      window.clearInterval(timer);
      timer = undefined;
    }
  };
}

function getSnapshot() {
  if (snapshot === 0) snapshot = minuteNow();
  return snapshot;
}

function getServerSnapshot() {
  return 0;
}

/** Current wall-clock time in a timezone, or null during server render. */
export function useLocalNow(timeZone: string): LocalNow | null {
  const ms = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return ms === 0 ? null : localNow(timeZone, new Date(ms));
}
