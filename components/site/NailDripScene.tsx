"use client";

import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef } from "react";

/**
 * Velvet Nail Studio. A full-bleed close-up, with lacquer that drips on a loop
 * even when the page is still. Scroll only eases the photo and spreads three
 * colour beads. Rose and cream come from the nail theme variables.
 */

const DRIP = {
  background:
    "radial-gradient(circle at 32% 28%, #fff 0%, #f3c2d2 22%, var(--pole-red) 62%, var(--pole-red-strong) 100%)",
  boxShadow: "0 10px 16px rgba(201, 79, 122, 0.35)",
};

export function NailDripScene() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const photoScale = useTransform(scrollYProgress, [0, 1], [1.14, 1.04]);
  const roseX = useTransform(scrollYProgress, [0.15, 0.75], [0, -78]);
  const nudeX = useTransform(scrollYProgress, [0.15, 0.75], [0, 78]);
  const beadOpacity = useTransform(scrollYProgress, [0.1, 0.28], [0, 1]);

  return (
    <section
      ref={ref}
      className={reduce ? "relative" : "relative h-[150vh]"}
      aria-labelledby="velvet-gloss-title"
    >
      <div className={reduce ? "relative h-[100svh] overflow-hidden" : "sticky top-0 h-[100svh] overflow-hidden"}>
        <motion.div
          role="img"
          aria-label="A close view of glossy rose lacquer being laid onto a nail"
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: "url(/demo/nail-gloss.jpg)",
            scale: reduce ? 1 : photoScale,
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-b from-white/40 via-transparent to-white/65"
        />

        <Drip left="46%" top="40%" delay={0} still={!!reduce} />
        <Drip left="54%" top="36%" delay={0.9} still={!!reduce} />

        <div className="relative flex h-full flex-col justify-between px-5 pb-28 pt-24 sm:px-8 sm:pb-14 sm:pt-28">
          <div className="max-w-md rounded-[1.35rem] border border-white/90 bg-white/92 px-5 py-4 shadow-[0_12px_40px_rgba(74,5,32,0.14)]">
            <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-[#9f1239]">
              Close colour
            </p>
            <h2
              id="velvet-gloss-title"
              className="m-0 mt-2 font-[family-name:var(--font-display)] text-[clamp(2rem,6vw,3.6rem)] font-extrabold leading-[0.95] text-[#3b0618]"
            >
              Gloss, still wet.
            </h2>
            <p className="m-0 mt-3 max-w-xs text-sm text-[#6b1834]">
              Lacquer falls on a loop. Scroll and the shades move apart.
            </p>
          </div>

          <motion.ul
            className="m-0 flex list-none items-end justify-center gap-8 p-0"
            style={reduce ? undefined : { opacity: beadOpacity }}
          >
            <Bead name="Rose" color="var(--pole-red)" x={reduce ? -78 : roseX} />
            <Bead name="Gold" color="#c9892d" x={0} />
            <Bead name="Nude" color="#e4b8ae" x={reduce ? 78 : nudeX} />
          </motion.ul>
        </div>
      </div>
    </section>
  );
}

function Drip({
  left,
  top,
  delay,
  still,
}: {
  left: string;
  top: string;
  delay: number;
  still: boolean;
}) {
  return (
    <motion.span
      aria-hidden
      className="pointer-events-none absolute z-10 h-5 w-3.5 rounded-full"
      style={{ left, top, ...DRIP }}
      initial={false}
      animate={
        still
          ? { y: 18, opacity: 1, scaleX: 0.9, scaleY: 1.2 }
          : { y: [0, 12, 128], scaleY: [0.45, 1.35, 0.4], scaleX: [1, 0.72, 0.4], opacity: [0, 1, 0] }
      }
      transition={
        still
          ? { duration: 0 }
          : { duration: 2.5, delay, repeat: Infinity, ease: [0.45, 0, 0.85, 0.4], times: [0, 0.22, 1] }
      }
    />
  );
}

function Bead({
  name,
  color,
  x,
}: {
  name: string;
  color: string;
  x: number | MotionValue<number>;
}) {
  return (
    <motion.li className="flex flex-col items-center gap-2" style={{ x }}>
      <span
        className="block h-9 w-9 rounded-full border border-white/80 shadow-md"
        style={{
          background: `radial-gradient(circle at 32% 30%, #fff 0%, ${color} 46%)`,
        }}
      />
      <span className="rounded-full bg-white/92 px-2.5 py-1 font-[family-name:var(--font-display)] text-[0.68rem] font-bold uppercase tracking-[0.16em] text-[#3b0618] shadow-sm">
        {name}
      </span>
    </motion.li>
  );
}
