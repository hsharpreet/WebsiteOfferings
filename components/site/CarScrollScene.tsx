"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useRef } from "react";

/**
 * Apex Auto only. A pinned scene: scroll position drives the car, the wheels,
 * and a gloss sweep through wash → correction → ceramic. Scroll back up and it
 * reverses. The one-shot version it replaces is in SignatureReveal_backup.tsx.
 *
 * Only transform and opacity animate. prefers-reduced-motion gets the finished
 * frame in a normal-height section, with no pinned scroll.
 */

const STAGES = [
  { n: "01", title: "Hand wash", body: "Foam, wheels, and a clean panel." },
  { n: "02", title: "Correction", body: "Swirls and scratches polished out." },
  { n: "03", title: "Ceramic coat", body: "A hard gloss that sheets water for years." },
] as const;

export function CarScrollScene() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const carX = useTransform(scrollYProgress, [0, 0.38, 1], ["-58%", "0%", "3%"]);
  const wheelRotate = useTransform(scrollYProgress, [0, 0.42, 1], [0, -640, -760]);
  const glossX = useTransform(scrollYProgress, [0.4, 0.9], ["-20%", "430%"]);
  const glossOpacity = useTransform(scrollYProgress, [0.34, 0.46, 0.9, 1], [0, 1, 1, 0.85]);
  const coatOffset = useTransform(scrollYProgress, [0.52, 0.92], [1, 0]);
  const ghostX = useTransform(scrollYProgress, [0, 1], ["8%", "-18%"]);
  const hintOpacity = useTransform(scrollYProgress, [0, 0.14], [1, 0]);
  const roadX = useTransform(scrollYProgress, [0, 1], ["0%", "-46%"]);

  const washOpacity = useTransform(scrollYProgress, [0, 0.08, 0.3, 0.4], [0.45, 1, 1, 0.38]);
  const correctOpacity = useTransform(scrollYProgress, [0.3, 0.4, 0.6, 0.7], [0.38, 1, 1, 0.38]);
  const ceramicOpacity = useTransform(scrollYProgress, [0.6, 0.74, 1], [0.38, 1, 1]);
  const washBar = useTransform(scrollYProgress, [0, 0.08, 0.3, 0.4], [0.25, 1, 1, 0.25]);
  const correctBar = useTransform(scrollYProgress, [0.3, 0.4, 0.6, 0.7], [0.25, 1, 1, 0.25]);
  const ceramicBar = useTransform(scrollYProgress, [0.6, 0.74, 1], [0.25, 1, 1]);

  if (reduce) {
    return (
      <section className="relative border-y border-white/10 bg-night px-5 py-16 sm:px-8" aria-labelledby="apex-finish-title">
        <SceneCopy />
        <div className="relative mx-auto mt-8 w-full max-w-3xl">
          <CarArt wheelRotate={0} coatOffset={0} />
          <GlossParked />
        </div>
        <StageRow
          opacities={[1, 1, 1]}
          bars={[1, 1, 1]}
        />
      </section>
    );
  }

  return (
    <section ref={ref} className="relative h-[210vh]" aria-labelledby="apex-finish-title">
      <div className="sticky top-0 h-[100svh] overflow-hidden border-y border-white/10 bg-night">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div
            className="absolute -left-[10%] top-[18%] h-[50%] w-[55%] rounded-full opacity-50 blur-[80px]"
            style={{ background: "radial-gradient(ellipse, var(--pole-red) 0%, transparent 68%)" }}
          />
          <motion.span
            className="absolute left-1/2 top-[38%] -translate-x-1/2 -translate-y-1/2 select-none font-[family-name:var(--font-display)] font-black leading-none text-ice/[0.045] [font-size:clamp(5.5rem,24vw,15rem)]"
            style={{ x: ghostX }}
          >
            APEX
          </motion.span>
        </div>

        <div className="relative flex h-full flex-col px-5 pb-28 pt-24 sm:px-8 sm:pb-12 sm:pt-28">
          <SceneCopy />
          <motion.p
            className="m-0 mt-3 text-xs font-bold uppercase tracking-[0.22em] text-pole-red"
            style={{ opacity: hintOpacity }}
          >
            Scroll to drive it through
          </motion.p>

          <div className="relative flex min-h-0 flex-1 flex-col justify-end">
            <motion.div style={{ x: carX }} className="relative z-10 mx-auto w-full max-w-3xl">
              <div className="relative overflow-hidden">
                <CarArt wheelRotate={wheelRotate} coatOffset={coatOffset} />
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute top-[22%] h-[42%] w-[24%] -skew-x-12"
                  style={{
                    x: glossX,
                    opacity: glossOpacity,
                    background:
                      "linear-gradient(90deg, transparent, rgba(255,255,255,0.72), transparent)",
                  }}
                />
              </div>
            </motion.div>
            <Road roadX={roadX} />
          </div>

          <StageRow
            opacities={[washOpacity, correctOpacity, ceramicOpacity]}
            bars={[washBar, correctBar, ceramicBar]}
          />
        </div>
      </div>
    </section>
  );
}

function SceneCopy() {
  return (
    <div className="max-w-xl">
      <p className="m-0 text-[0.68rem] font-bold uppercase tracking-[0.28em] text-chrome/70">
        The finish, on scroll
      </p>
      <h2
        id="apex-finish-title"
        className="m-0 mt-2 font-[family-name:var(--font-display)] text-[clamp(1.8rem,5vw,3.4rem)] font-extrabold leading-[0.95] text-ice"
      >
        One car. Three stages.
      </h2>
      <p className="sr-only">
        Scroll-driven demo. The car drives in, then a gloss sweep marks hand wash, paint correction, and ceramic coating.
      </p>
    </div>
  );
}

function Road({ roadX }: { roadX: MotionValue<string> }) {
  return (
    <div aria-hidden className="pointer-events-none relative mt-1 h-10 overflow-hidden">
      <motion.div className="absolute inset-y-0 -left-[20%] w-[180%]" style={{ x: roadX }}>
        <div className="absolute bottom-7 left-0 right-0 h-px bg-white/20" />
        <div
          className="absolute bottom-3 left-0 right-0 h-1"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, var(--pole-red) 0 28px, transparent 28px 64px)",
            opacity: 0.85,
          }}
        />
      </motion.div>
    </div>
  );
}

function GlossParked() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute top-[22%] left-[38%] h-[42%] w-[24%] -skew-x-12"
      style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)" }}
    />
  );
}

function StageRow({
  opacities,
  bars,
}: {
  opacities: Array<MotionValue<number> | number>;
  bars: Array<MotionValue<number> | number>;
}) {
  return (
    <ol className="relative z-10 m-0 grid list-none grid-cols-3 gap-3 p-0">
      {STAGES.map((stage, i) => (
        <motion.li key={stage.n} style={{ opacity: opacities[i] }} className="min-w-0">
          <motion.span
            aria-hidden
            className="mb-2 block h-0.5 w-8 origin-left bg-pole-red"
            style={{ scaleX: bars[i] }}
          />
          <p className="m-0 font-[family-name:var(--font-display)] text-[0.62rem] font-bold tracking-[0.18em] text-pole-red">
            {stage.n}
          </p>
          <p className="m-0 mt-1 font-[family-name:var(--font-display)] text-sm font-semibold leading-tight text-ice sm:text-base">
            {stage.title}
          </p>
          <p className="m-0 mt-1 hidden text-xs leading-snug text-chrome sm:block">{stage.body}</p>
        </motion.li>
      ))}
    </ol>
  );
}

function Wheel({
  cx,
  cy,
  rotate,
}: {
  cx: number;
  cy: number;
  rotate: MotionValue<number> | number;
}) {
  return (
    <motion.g style={{ rotate }} className="[transform-box:fill-box] [transform-origin:50%_50%]">
      <circle cx={cx} cy={cy} r="30" fill="#09090b" stroke="#3f3f46" strokeWidth="7" />
      <circle cx={cx} cy={cy} r="14" fill="none" stroke="var(--pole-red)" strokeWidth="2" />
      <circle cx={cx} cy={cy} r="4.5" fill="var(--pole-red)" />
      <path
        d={`M ${cx} ${cy - 13} V ${cy + 13} M ${cx - 13} ${cy} H ${cx + 13}`}
        stroke="var(--pole-red)"
        strokeWidth="1.4"
        opacity="0.75"
      />
    </motion.g>
  );
}

function CarArt({
  wheelRotate,
  coatOffset,
}: {
  wheelRotate: MotionValue<number> | number;
  coatOffset: MotionValue<number> | number;
}) {
  return (
    <svg viewBox="0 0 760 250" className="block w-full" role="img" aria-label="Side view of a coupe being detailed">
      <ellipse cx="380" cy="214" rx="250" ry="12" fill="#000" opacity="0.45" />
      <path
        fill="#16161a"
        stroke="rgba(244,244,245,0.38)"
        strokeWidth="2"
        fillRule="evenodd"
        d="M48 168
           C78 168 96 146 132 128
           L210 96
           C248 74 300 64 360 64
           H470
           C530 64 575 78 612 108
           L682 156
           C708 172 724 176 742 176
           V190
           H48 Z
           M188 176
           m -36 0
           a 36 36 0 1 0 72 0
           a 36 36 0 1 0 -72 0
           M572 176
           m -36 0
           a 36 36 0 1 0 72 0
           a 36 36 0 1 0 -72 0"
      />
      <path d="M228 104 L292 76 H448 L512 112 L236 120 Z" fill="var(--pole-blue)" opacity="0.28" />
      <path d="M300 78 H438" stroke="rgba(244,244,245,0.45)" strokeWidth="1.5" />
      <path d="M360 74 V188" stroke="rgba(244,244,245,0.14)" strokeWidth="1.5" />
      <motion.path
        d="M140 122 C230 84 500 80 690 148"
        stroke="var(--pole-red)"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={coatOffset}
      />
      <ellipse cx="712" cy="156" rx="10" ry="6" fill="var(--lamp)" />
      <ellipse cx="712" cy="156" rx="18" ry="11" fill="var(--lamp)" opacity="0.28" />
      <rect x="58" y="142" width="16" height="8" rx="2" fill="var(--pole-red)" />
      <Wheel cx={188} cy={176} rotate={wheelRotate} />
      <Wheel cx={572} cy={176} rotate={wheelRotate} />
    </svg>
  );
}
