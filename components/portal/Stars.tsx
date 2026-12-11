"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  if (typeof window.matchMedia !== "function") return () => {};
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const prefersReduced = () => typeof window.matchMedia === "function" && window.matchMedia(REDUCED).matches;

interface Star {
  x: number;
  y: number;
  r: number;
  base: number;   // base opacity
  speed: number;  // twinkle speed
  phase: number;  // phase offset so each star is out of sync
}

export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  // The server snapshot (false) is also used while hydrating, so the first client render matches
  // the server HTML; the real preference applies right after (React #418 otherwise).
  const reduce = useSyncExternalStore(subscribeReduced, prefersReduced, () => false);

  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = (canvas.width  = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    // Density: 1 star per ~7 000 px². Caps at 180 on huge screens.
    const count = Math.min(180, Math.round((w * h) / 7000));

    const stars: Star[] = Array.from({ length: count }, () => {
      const large = Math.random() < 0.12;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: large ? 1.2 + Math.random() * 0.8 : 0.35 + Math.random() * 0.65,
        base:  large ? 0.3 + Math.random() * 0.45 : 0.12 + Math.random() * 0.4,
        speed: 0.2 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      };
    });

    let t = 0;
    let raf: number;

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      t += 0.007;
      for (const s of stars) {
        const o = s.base * (0.6 + 0.4 * Math.sin(t * s.speed + s.phase));
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(238,242,248,${o.toFixed(3)})`;
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };

    draw();

    const onResize = () => {
      w = canvas.width  = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
    };
  }, [reduce]);

  if (reduce) return null;

  return (
    <canvas
      ref={ref}
      className="portal-stars"
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        opacity: 0.7,
      }}
    />
  );
}
