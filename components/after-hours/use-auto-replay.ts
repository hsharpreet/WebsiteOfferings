"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createReplay, type ReplayController } from "@/lib/motion/replay";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

/**
 * Drives a written replay (sample call, sample texts): starts by itself once the element scrolls
 * into view, pauses when it leaves, loops with a pause after the last line, and offers
 * Pause / Replay. With `prefers-reduced-motion` everything is shown at once and nothing plays.
 * Until it first scrolls into view (and without JS) every line is visible.
 */
export function useAutoReplay(count: number, opts: { stepMs?: number; pauseMs?: number } = {}) {
  const { stepMs = 1600, pauseMs = 5000 } = opts;
  const ref = useRef<HTMLElement | null>(null);
  const ctl = useRef<ReplayController | null>(null);
  const userPaused = useRef(false);
  const [shown, setShown] = useState(count);
  const [armed, setArmed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );

  useEffect(() => {
    if (reduced) return;
    const c = createReplay({ count, stepMs, pauseMs, onShown: setShown });
    ctl.current = c;
    let started = false;

    const begin = () => {
      if (userPaused.current) return;
      setArmed(true);
      if (started) c.start();
      else {
        started = true;
        c.restart(); // clears to line 0, then plays
      }
      setPlaying(true);
    };
    const stop = () => {
      c.pause();
      setPlaying(false);
    };

    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      queueMicrotask(begin);
      return () => c.pause();
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) begin();
        else if (started) stop();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      c.pause();
    };
  }, [count, stepMs, pauseMs, reduced]);

  /** Pause when playing; otherwise play again from the first line. */
  const toggle = useCallback(() => {
    const c = ctl.current;
    if (!c) return;
    if (c.isRunning()) {
      userPaused.current = true;
      c.pause();
      setPlaying(false);
    } else {
      userPaused.current = false;
      setArmed(true);
      c.restart();
      setPlaying(true);
    }
  }, []);

  return { ref, shown: reduced ? count : shown, armed: armed && !reduced, playing, reduced, toggle };
}
