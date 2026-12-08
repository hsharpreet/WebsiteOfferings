"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { pointerEffects } from "@/lib/motion/pointer";
import { revealOnScroll } from "@/lib/motion/reveal";
import { scrollLean } from "@/lib/motion/lean";

/**
 * The page works in full without this. Markup asks for an effect with a data attribute:
 * data-magnetic, data-tilt="<degrees>", data-lamp, data-lean, data-drift, data-reveal, data-peek.
 */
export function Motion() {
  const path = usePathname();

  useEffect(() => pointerEffects(), [path]);
  useEffect(() => scrollLean(), [path]);
  useEffect(() => revealOnScroll(), [path]);

  return null;
}
