"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";

/**
 * Brentwood Dental. A close smile on the clinic's pale blue, a light that
 * wipes across the teeth as you scroll, then a star that keeps twinkling on
 * the right. Quiet on purpose — a different pace from the shop scenes.
 */

export function DentalSparkleScene() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const photoScale = useTransform(scrollYProgress, [0, 0.6], [0.9, 1]);
  const photoOpacity = useTransform(scrollYProgress, [0, 0.22], [0.35, 1]);
  const shineX = useTransform(scrollYProgress, [0.2, 0.72], ["-40%", "380%"]);
  const starOpacity = useTransform(scrollYProgress, [0.42, 0.62], [0, 1]);
  const caption = useTransform(scrollYProgress, [0.5, 0.7], [0, 1]);

  return (
    <section
      ref={ref}
      className={reduce ? "relative" : "relative h-[165vh]"}
      aria-labelledby="brentwood-smile-title"
    >
      <div
        className={
          reduce
            ? "relative overflow-hidden bg-night"
            : "sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden bg-night"
        }
      >
        <div
          aria-hidden
          className="pointer-events-none absolute right-[8%] top-[18%] h-56 w-56 rounded-full opacity-70 blur-[80px]"
          style={{ background: "radial-gradient(circle, var(--lamp) 0%, transparent 70%)" }}
        />

        <div className="relative mx-auto grid w-full max-w-5xl items-center gap-8 px-5 pb-28 pt-24 sm:px-8 md:grid-cols-[1fr_minmax(0,420px)] md:pb-16 md:pt-28">
          <div>
            <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-pole-red">
              The result
            </p>
            <h2
              id="brentwood-smile-title"
              className="m-0 mt-2 font-[family-name:var(--font-display)] text-[clamp(2rem,5vw,3.5rem)] font-extrabold leading-[0.95] text-ice"
            >
              Smile, then sparkle.
            </h2>
            <p className="m-0 mt-3 max-w-sm text-sm text-chrome">
              Scroll and a light crosses the teeth. The star on the right stays lit.
            </p>
          </div>

          <motion.div
            className="relative mx-auto w-[min(72vw,420px)]"
            style={reduce ? undefined : { scale: photoScale, opacity: photoOpacity }}
          >
            <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-white/70 shadow-[0_20px_60px_rgba(12,74,110,0.12)]">
              <div
                role="img"
                aria-label="A close, even smile in soft daylight"
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: "url(/demo/smile.jpg)" }}
              />
              {!reduce && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 w-1/4"
                  style={{
                    x: shineX,
                    background:
                      "linear-gradient(100deg, transparent, rgba(255,255,255,0.72), transparent)",
                  }}
                />
              )}
            </div>

            <motion.div
              className="absolute right-[8%] top-[30%]"
              style={{ opacity: reduce ? 1 : starOpacity }}
            >
              <Sparkle still={!!reduce} className="h-12 w-12" />
            </motion.div>
            <motion.div
              className="absolute right-[18%] top-[18%]"
              style={{ opacity: reduce ? 1 : starOpacity }}
            >
              <Sparkle still={!!reduce} className="h-6 w-6" delay={0.35} />
            </motion.div>

            <motion.p
              className="m-0 mt-4 text-center font-[family-name:var(--font-display)] text-sm font-semibold tracking-wide text-pole-red"
              style={{ opacity: reduce ? 1 : caption }}
            >
              Bright where it counts.
            </motion.p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Sparkle({
  className,
  still,
  delay = 0,
}: {
  className: string;
  still: boolean;
  delay?: number;
}) {
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden
      className={className}
      style={{ filter: "drop-shadow(0 0 8px var(--lamp))" }}
      animate={
        still
          ? undefined
          : { scale: [0.82, 1.18, 0.82], rotate: [0, 16, 0], opacity: [0.65, 1, 0.65] }
      }
      transition={still ? undefined : { duration: 1.7, delay, repeat: Infinity, ease: "easeInOut" }}
    >
      <path
        d="M12 0 L14.4 9 L24 12 L14.4 15 L12 24 L9.6 15 L0 12 L9.6 9 Z"
        fill="#fff"
      />
    </motion.svg>
  );
}
