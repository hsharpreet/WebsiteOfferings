"use client";

import { useReducedMotion, useScroll } from "motion/react";
import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import {
  SCROLL_FILM_DEFAULT_DAMPING,
  SCROLL_FILM_PHONE_MAX_PX,
  beatOpacity,
  buildCoarseFineOrder,
  capDevicePixelRatio,
  clampProgress,
  findNearestLoadedFrame,
  formatFrameUrl,
  progressToFrameIndex,
  shouldUseStillFallback,
  stepDampedProgress,
  type ScrollFilmBeat,
} from "@/lib/site/scroll-film";

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInfoLike;
}

export interface ScrollFilmProps {
  /** Short uppercase kicker above the main heading. */
  eyebrow?: string;
  /** Semantic HTML heading painted over the canvas. */
  headline: string;
  /** Optional short supporting line under the heading. */
  lead?: string;
  /** Real interactive HTML CTA (e.g. BookButton or Link) rendered above the canvas. */
  cta?: ReactNode;
  /** Optional small honesty / demo pill (e.g. "Scroll film · Custom on request"). */
  badge?: string;
  /** Desktop (>= 768 px) frame URL pattern containing `{n}` (1-based, 3-digit padded). */
  desktopPattern: string;
  /** Phone (<= 767 px) frame URL pattern containing `{n}` (1-based, 3-digit padded). */
  phonePattern: string;
  /** Total number of frames in each set. */
  frameCount: number;
  /** 0-based index of the poster / reduced-motion still frame (default 0 = frame_001). */
  stillFrameIndex?: number;
  /** Accessible description for the still frame when reduced-motion / saveData is active. */
  posterAlt: string;
  /** Caption beats that fade in/out across scroll progress [0..1]. */
  beats: ReadonlyArray<ScrollFilmBeat>;
  /** Short cue shown at progress 0 ("Scroll to scrub"). */
  scrollHint?: string;
  /** Accessible label for the progress bar. */
  progressLabel?: string;
  /** Tailwind height class for the scroll runway when animated (default "h-[300vh]"). */
  runwayHeightClass?: string;
  /** RAF damping factor in (0, 1] (default 0.2). */
  damping?: number;
}

const MAX_CONCURRENT_PRELOADS = 6;
const PHONE_QUERY = `(max-width: ${SCROLL_FILM_PHONE_MAX_PX}px)`;
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function readStillFallbackSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  const prefersReducedMotion =
    typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
  const conn = (navigator as NavigatorWithConnection).connection;
  return shouldUseStillFallback({
    prefersReducedMotion,
    saveData: conn?.saveData === true,
    effectiveType: typeof conn?.effectiveType === "string" ? conn.effectiveType : null,
  });
}

function subscribeStillFallback(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = typeof window.matchMedia === "function" ? window.matchMedia(REDUCED_MOTION_QUERY) : null;
  const conn = (navigator as NavigatorWithConnection).connection;
  mq?.addEventListener?.("change", onStoreChange);
  conn?.addEventListener?.("change", onStoreChange);
  return () => {
    mq?.removeEventListener?.("change", onStoreChange);
    conn?.removeEventListener?.("change", onStoreChange);
  };
}

function readIsPhoneSnapshot(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(PHONE_QUERY).matches;
}

function subscribeIsPhone(onStoreChange: () => void): () => void {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return () => {};
  const mq = window.matchMedia(PHONE_QUERY);
  mq.addEventListener?.("change", onStoreChange);
  return () => mq.removeEventListener?.("change", onStoreChange);
}

/**
 * Reusable scroll-scrubbed `<canvas>` frame-sequence showcase (WEB-099 / D-022 A).
 *
 * - Poster frame (`<picture>` choosing phone <= 767 px or desktop >= 768 px) paints immediately for LCP.
 * - `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, or 2G connections collapse to
 *   the single still image with ZERO sequence frame downloads.
 * - Driven by `motion/react`'s `useScroll` + `requestAnimationFrame` damping (pauses when settled).
 * - Coarse-then-fine preloading (frame 0, every 4th frame + last, then backfill) with nearest-loaded fallback.
 * - Canvas is `aria-hidden="true"` with real semantic HTML headline, CTA, and caption beats above it.
 */
export function ScrollFilm({
  eyebrow,
  headline,
  lead,
  cta,
  badge,
  desktopPattern,
  phonePattern,
  frameCount,
  stillFrameIndex = 0,
  posterAlt,
  beats,
  scrollHint = "Scroll to scrub",
  progressLabel = "Film progress",
  runwayHeightClass = "h-[300vh]",
  damping = SCROLL_FILM_DEFAULT_DAMPING,
}: ScrollFilmProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const scrollHintRef = useRef<HTMLParagraphElement>(null);
  const beatElsRef = useRef<Array<HTMLDivElement | null>>([]);

  const motionReduced = useReducedMotion();
  const envStillMode = useSyncExternalStore(
    subscribeStillFallback,
    readStillFallbackSnapshot,
    () => true
  );
  const isPhone = useSyncExternalStore(subscribeIsPhone, readIsPhoneSnapshot, () => false);
  const stillMode = Boolean(motionReduced) || envStillMode;

  const desktopPoster = formatFrameUrl(desktopPattern, stillFrameIndex);
  const phonePoster = formatFrameUrl(phonePattern, stillFrameIndex);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Main sequence preload + RAF damped canvas draw loop (never runs in stillMode!).
  useEffect(() => {
    if (stillMode || frameCount <= 0) return;

    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    canvas.style.opacity = "0";

    const pattern = isPhone ? phonePattern : desktopPattern;
    const images: Array<HTMLImageElement | null> = new Array(frameCount).fill(null);
    const loaded: boolean[] = new Array(frameCount).fill(false);

    let aborted = false;
    let rafId: number | null = null;
    let lastDrawnIndex = -1;
    let hasPaintedCanvas = false;

    const initialProgress = clampProgress(scrollYProgress.get());
    let targetProgress = initialProgress;
    let currentProgress = initialProgress;

    const syncCanvasSize = () => {
      const rect = stage.getBoundingClientRect();
      const dpr = capDevicePixelRatio(window.devicePixelRatio);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawnIndex = -1;
      }
    };

    const drawFrameIndex = (desiredIndex: number) => {
      const resolvedIndex = findNearestLoadedFrame(desiredIndex, loaded);
      if (resolvedIndex < 0) return;
      if (resolvedIndex === lastDrawnIndex) return;
      const img = images[resolvedIndex];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (cw - dw) * 0.5;
      const dy = (ch - dh) * 0.5;

      ctx.drawImage(img, dx, dy, dw, dh);
      lastDrawnIndex = resolvedIndex;
      if (!hasPaintedCanvas) {
        hasPaintedCanvas = true;
        canvas.style.opacity = "1";
      }
      sectionRef.current?.setAttribute("data-scroll-film-frame", String(resolvedIndex + 1));
    };

    const syncOverlays = (progress: number) => {
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (scrollHintRef.current) {
        scrollHintRef.current.style.opacity = progress > 0.05 ? "0" : "1";
      }
      for (let i = 0; i < beats.length; i++) {
        const el = beatElsRef.current[i];
        if (!el) continue;
        const opacity = beatOpacity(progress, beats[i].start, beats[i].end);
        el.style.opacity = opacity.toFixed(3);
        const shiftPx = (1 - opacity) * 10;
        el.style.transform = `translate3d(0, ${shiftPx.toFixed(1)}px, 0)`;
      }
    };

    const tick = () => {
      rafId = null;
      if (aborted) return;

      const step = stepDampedProgress(currentProgress, targetProgress, damping);
      currentProgress = step.next;

      const desiredIndex = progressToFrameIndex(currentProgress, frameCount);
      drawFrameIndex(desiredIndex);
      syncOverlays(currentProgress);

      if (!step.settled) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (aborted || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    syncCanvasSize();
    syncOverlays(currentProgress);

    const unsubscribeScroll = scrollYProgress.on("change", (latest) => {
      targetProgress = clampProgress(latest);
      scheduleTick();
    });

    const handleResize = () => {
      syncCanvasSize();
      drawFrameIndex(progressToFrameIndex(currentProgress, frameCount));
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // Coarse-then-fine preloader with bounded concurrency so every 4th frame finishes first.
    const order = buildCoarseFineOrder(frameCount, 4);
    let cursor = 0;
    let inFlight = 0;

    const pumpQueue = () => {
      while (!aborted && inFlight < MAX_CONCURRENT_PRELOADS && cursor < order.length) {
        const idx = order[cursor++];
        inFlight++;
        const img = new Image();
        img.decoding = "async";
        images[idx] = img;

        const finish = (ok: boolean) => {
          inFlight--;
          if (aborted) return;
          if (ok && img.naturalWidth > 0) {
            loaded[idx] = true;
            const desired = progressToFrameIndex(currentProgress, frameCount);
            if (idx === desired || lastDrawnIndex < 0) {
              drawFrameIndex(desired);
            }
          }
          pumpQueue();
        };

        img.onload = () => finish(true);
        img.onerror = () => finish(false);
        img.src = formatFrameUrl(pattern, idx);
      }
    };

    pumpQueue();

    return () => {
      aborted = true;
      unsubscribeScroll();
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [stillMode, isPhone, desktopPattern, phonePattern, frameCount, damping, scrollYProgress, beats]);

  return (
    <section
      ref={sectionRef}
      data-scroll-film=""
      data-scroll-film-mode={stillMode ? "still" : "animated"}
      data-scroll-film-set={isPhone ? "phone" : "desktop"}
      data-scroll-film-frame={String(stillFrameIndex + 1)}
      aria-labelledby={headingId}
      className={
        stillMode
          ? "relative border-y border-white/10 bg-[#14110E]"
          : `relative ${runwayHeightClass} border-y border-white/10 bg-[#14110E]`
      }
    >
      <div
        ref={stageRef}
        className={
          stillMode
            ? "relative flex min-h-[88svh] w-full flex-col justify-between gap-8 overflow-hidden bg-[#14110E]"
            : "sticky top-0 flex h-[100svh] w-full flex-col justify-between overflow-hidden bg-[#14110E]"
        }
      >
        {/* Instant LCP poster + reduced-motion/saveData single still image */}
        <picture className="pointer-events-none absolute inset-0 block h-full w-full">
          <source media={PHONE_QUERY} srcSet={phonePoster} />
          <img
            src={desktopPoster}
            alt={stillMode ? posterAlt : ""}
            aria-hidden={!stillMode}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </picture>

        {/* Scroll-scrubbed canvas (mounted only when motion & network allow frame playback) */}
        {!stillMode && (
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            style={{ opacity: 0 }}
            className="pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-200"
          />
        )}

        {/* Ink gradient scrims keep top headline/CTA and bottom captions crisp without hiding the center stage */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to bottom, rgba(20,17,14,0.78) 0%, rgba(20,17,14,0.28) 28%, rgba(20,17,14,0.10) 54%, rgba(20,17,14,0.78) 100%)",
          }}
        />

        {/* Real semantic HTML headline & CTA above the canvas */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-24 sm:px-10 sm:pt-28">
          <div className="max-w-xl">
            <div className="flex flex-wrap items-center gap-2.5">
              {eyebrow && (
                <p className="m-0 text-[0.7rem] font-bold uppercase tracking-[0.26em] text-[#C4A265]">
                  {eyebrow}
                </p>
              )}
              {badge && (
                <span className="inline-flex items-center rounded-full border border-[#C4A265]/40 bg-[#14110E]/75 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.06em] text-[#F6F0E6]/90 backdrop-blur-sm">
                  {badge}
                </span>
              )}
            </div>

            <h2
              id={headingId}
              className="m-0 mt-2 font-[family-name:var(--font-display)] text-[clamp(1.85rem,5.4vw,3.5rem)] font-extrabold leading-[0.96] tracking-[-0.02em] text-[#F6F0E6] [text-shadow:0_2px_20px_rgba(20,17,14,0.65)]"
            >
              {headline}
            </h2>

            {lead && (
              <p className="m-0 mt-3 max-w-md text-sm leading-relaxed text-[#F6F0E6]/85 sm:text-base">
                {lead}
              </p>
            )}

            {cta && <div className="mt-5 flex flex-wrap items-center gap-3">{cta}</div>}
          </div>
        </div>

        {/* Bottom caption beats + progress indicator (padded above MobileBookBar on phones) */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-24 sm:px-10 sm:pb-10">
          {stillMode ? (
            <div className="grid gap-3 sm:grid-cols-3">
              {beats.map((beat) => (
                <div
                  key={beat.title}
                  className="rounded-2xl border border-[#C4A265]/25 bg-[#14110E]/80 p-4 backdrop-blur-md"
                >
                  {beat.eyebrow && (
                    <p className="m-0 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#C4A265]">
                      {beat.eyebrow}
                    </p>
                  )}
                  <p className="m-0 mt-1 font-[family-name:var(--font-display)] text-base font-bold leading-snug text-[#F6F0E6]">
                    {beat.title}
                  </p>
                  <p className="m-0 mt-1 text-xs leading-relaxed text-[#F6F0E6]/80 sm:text-sm">
                    {beat.body}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="max-w-lg">
              {/* Screen-reader-accessible static summary of all beats */}
              <div className="sr-only">
                {beats.map((beat) => (
                  <p key={beat.title}>
                    {beat.title}. {beat.body}
                  </p>
                ))}
              </div>

              <div className="relative min-h-[7.25rem] sm:min-h-[6.75rem]" aria-hidden="true">
                {beats.map((beat, idx) => (
                  <div
                    key={beat.title}
                    ref={(el) => {
                      beatElsRef.current[idx] = el;
                    }}
                    style={{
                      opacity: idx === 0 ? 1 : 0,
                      transform: idx === 0 ? "translate3d(0, 0, 0)" : "translate3d(0, 10px, 0)",
                    }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 rounded-2xl border border-[#C4A265]/25 bg-[#14110E]/78 px-4 py-3.5 backdrop-blur-md will-change-[opacity,transform] sm:px-5 sm:py-4"
                  >
                    {beat.eyebrow && (
                      <p className="m-0 text-[0.65rem] font-bold uppercase tracking-[0.22em] text-[#C4A265]">
                        {beat.eyebrow}
                      </p>
                    )}
                    <p className="m-0 mt-1 font-[family-name:var(--font-display)] text-base font-bold leading-snug text-[#F6F0E6] sm:text-lg">
                      {beat.title}
                    </p>
                    <p className="m-0 mt-1 text-xs leading-relaxed text-[#F6F0E6]/80 sm:text-sm">
                      {beat.body}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div
                  className="h-1 flex-1 overflow-hidden rounded-full bg-white/15"
                  role="presentation"
                  aria-label={progressLabel}
                >
                  <div
                    ref={progressFillRef}
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-[#9D3459] to-[#C4A265] will-change-transform"
                    style={{ transform: "scaleX(0)" }}
                  />
                </div>
                <p
                  ref={scrollHintRef}
                  className="m-0 shrink-0 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#C4A265] transition-opacity duration-300"
                >
                  {scrollHint} ↓
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
