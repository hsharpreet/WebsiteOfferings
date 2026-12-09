"use client";

import { useEffect, useState } from "react";
import { createSignFlipper } from "@/lib/motion/shop-sign";

const REDUCED = "(prefers-reduced-motion: reduce)";

/** The shop sign hanging over the hero window. Decorative, so hidden from screen readers. */
export function HeroSign({ closed, open }: { closed: string; open: string }) {
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(REDUCED);
    let flipper: ReturnType<typeof createSignFlipper> | undefined;
    const run = () => {
      flipper?.stop();
      flipper = createSignFlipper({ reducedMotion: mq.matches, onChange: setOpen });
      flipper.start();
    };
    const onPreference = () => {
      setOpen(false);
      run();
    };
    run();
    mq.addEventListener("change", onPreference);
    return () => {
      mq.removeEventListener("change", onPreference);
      flipper?.stop();
    };
  }, []);

  return (
    <p className="ah-sign" aria-hidden="true">
      <span className="ah-sign-card" data-open={isOpen}>
        <span className="ah-sign-face">{closed}</span>
        <span className="ah-sign-face ah-sign-back">{open}</span>
      </span>
    </p>
  );
}
