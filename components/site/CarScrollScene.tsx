"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

/**
 * Apex Auto only. Full-bleed background, same idea as the hero photo:
 * the frames cover the section and the copy sits on top.
 *
 * The car is an original pearl-white wedge roadster. No badge, and these
 * frames are not a carmaker's footage. The loop rises, rolls inverted,
 * and settles. prefers-reduced-motion holds the first still.
 */

const FRAMES = [
  {
    src: "/demo/apex-white-1.jpg",
    alt: "A pearl-white wedge sports car on wet asphalt at night, with parked vehicles behind it",
  },
  {
    src: "/demo/apex-white-2.jpg",
    alt: "The same white sports car hovering just above the pavement",
  },
  {
    src: "/demo/apex-white-3.jpg",
    alt: "The same white sports car upside down above the lot",
  },
  {
    src: "/demo/apex-white-2.jpg",
    alt: "The white sports car coming back down toward the pavement",
  },
  {
    src: "/demo/apex-white-4.jpg",
    alt: "The white sports car settled on the pavement in a low cloud of vapor",
  },
] as const;

const HOLD_MS = 4800;

const STAGES = [
  { n: "01", title: "Hand wash", body: "Foam, wheels, and a clean panel." },
  { n: "02", title: "Correction", body: "Swirls and scratches polished out." },
  { n: "03", title: "Ceramic coat", body: "A hard gloss that sheets water for years." },
] as const;

export function CarScrollScene() {
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (reduce) return;
    let current = 0;
    const timer = window.setInterval(() => {
      current = (current + 1) % FRAMES.length;
      setFrame(current);
    }, HOLD_MS);
    return () => window.clearInterval(timer);
  }, [reduce]);

  const shown = reduce ? 0 : frame;

  return (
    <section
      className="relative isolate min-h-[100svh] overflow-hidden border-y border-white/10 bg-night"
      aria-labelledby="apex-finish-title"
    >
      <div className="absolute inset-0">
        {FRAMES.map((item, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- 5 preloaded demo frames cross-faded with CSS opacity; next/image lazy-loading would flicker on transition
          <img
            key={`${item.src}-${i}`}
            src={item.src}
            alt={i === shown ? item.alt : ""}
            aria-hidden={i !== shown}
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[3200ms] ease-in-out ${i === shown ? "opacity-100" : "opacity-0"}`}
          />
        ))}
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.62) 34%, rgba(9,9,11,0.28) 62%, rgba(9,9,11,0.72) 100%)",
          }}
        />
      </div>

      <div className="relative z-10 flex min-h-[100svh] flex-col px-5 pb-16 pt-28 sm:px-8">
        <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/70">
          The finish
        </p>
        <h2
          id="apex-finish-title"
          className="m-0 mt-2 max-w-xl font-[family-name:var(--font-display)] text-[clamp(1.8rem,5vw,3.4rem)] font-extrabold leading-[0.95] text-ice"
        >
          One car. Three stages.
        </h2>
        <p className="sr-only">
          A slow loop of an original white wedge sports car rising, rolling upside down, and settling. Not affiliated with any carmaker.
        </p>

        <ol className="m-0 mt-8 grid max-w-3xl list-none grid-cols-3 gap-3 p-0">
          {STAGES.map((stage) => (
            <li key={stage.n} className="min-w-0">
              <span aria-hidden className="mb-2 block h-0.5 w-8 bg-pole-red" />
              <p className="m-0 font-[family-name:var(--font-display)] text-[0.62rem] font-bold tracking-[0.18em] text-pole-red">
                {stage.n}
              </p>
              <p className="m-0 mt-1 font-[family-name:var(--font-display)] text-sm font-semibold leading-tight text-ice sm:text-base">
                {stage.title}
              </p>
              <p className="m-0 mt-1 hidden text-xs leading-snug text-chrome sm:block">{stage.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
