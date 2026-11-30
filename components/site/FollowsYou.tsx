"use client";

import { useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useSyncExternalStore, type ReactNode } from "react";
import {
  FOLLOWS_YOU_DEFAULT_DAMPING,
  FOLLOWS_YOU_DEFAULT_IDLE_AMPLITUDE,
  FOLLOWS_YOU_DEFAULT_IDLE_PERIOD_MS,
  FOLLOWS_YOU_DEFAULT_MAX_ANGLE_DEG,
  FOLLOWS_YOU_IDLE_RESUME_DELAY_MS,
  SCROLL_FILM_PHONE_MAX_PX,
  buildFollowsYouPreloadOrder,
  capDevicePixelRatio,
  clampProgress,
  dragDeltaToProgress,
  findNearestLoadedFrame,
  formatFrameUrl,
  idleSwayProgress,
  pointerClientXToProgress,
  progressToAngleDeg,
  progressToFrameIndex,
  scrollPositionToProgress,
  shouldUseStillFallback,
  stepDampedProgress,
} from "@/lib/site/follows-you";

interface NetworkInfoLike {
  saveData?: boolean;
  effectiveType?: string;
  addEventListener?: (type: string, listener: () => void) => void;
  removeEventListener?: (type: string, listener: () => void) => void;
}

interface NavigatorWithConnection extends Navigator {
  connection?: NetworkInfoLike;
}

export interface FollowsYouProps {
  /** Short uppercase kicker above the heading. */
  eyebrow?: string;
  /** Optional demo / feature pill. */
  badge?: string;
  /** Semantic HTML heading rendered beside/above the turntable stage. */
  headline: string;
  /** Supporting copy in normal HTML. */
  lead?: string;
  /** Optional extra feature highlights rendered in HTML. */
  points?: ReadonlyArray<string>;
  /** Real interactive HTML CTA (e.g. BookButton or Link). */
  cta?: ReactNode;
  /** Desktop (>= 768 px) frame URL pattern containing `{n}` (1-based, 3-digit padded). */
  desktopPattern: string;
  /** Phone (<= 767 px) frame URL pattern containing `{n}` (1-based, 3-digit padded). */
  phonePattern: string;
  /** Total number of turntable frames (odd number e.g. 49 puts dead-centre at index 24). */
  frameCount: number;
  /** 0-based index of the centre poster / reduced-motion still frame (default middle frame). */
  stillFrameIndex?: number;
  /** Accessible description for the still image when reduced-motion / saveData is active. */
  posterAlt: string;
  /** Short interaction cue shown under the stage on pointer devices. */
  desktopHint?: string;
  /** Short interaction cue shown under the stage on touch devices. */
  touchHint?: string;
  /** Maximum turntable rotation angle on each side in degrees (default 60 for -60°..+60°). */
  maxAngleDeg?: number;
  /** RAF smoothing damping factor in (0, 1] (default 0.16). */
  damping?: number;
  /** Gentle idle sway amplitude in progress units (default 0.16). Set 0 to disable idle sway. */
  idleAmplitude?: number;
  /** Background colour matching the rendered studio frames so borders blend seamlessly. */
  stageBg?: string;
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
 * Reusable "Follows you" interactive turntable component (WEB-101 / D-022 B).
 *
 * - Picks the frame from pointer X on desktop (smoothed via requestAnimationFrame).
 * - Supports horizontal touch-drag on phones (with `touch-action: pan-y` so vertical scroll stays free),
 *   a gentle idle sway when untouched, and scroll position as a fallback.
 * - Paints the centre poster `<picture>` first (LCP), preloads centre-out + coarse-then-fine,
 *   caps `devicePixelRatio` at 2, and collapses to a single still image with zero sequence downloads
 *   under `prefers-reduced-motion: reduce`, `saveData`, or 2G networks.
 * - `<canvas aria-hidden="true">` with all headings, copy, and CTAs in semantic HTML.
 */
export function FollowsYou({
  eyebrow,
  badge,
  headline,
  lead,
  points,
  cta,
  desktopPattern,
  phonePattern,
  frameCount,
  stillFrameIndex,
  posterAlt,
  desktopHint = "Move your cursor left or right — or drag",
  touchHint = "Drag left or right to turn",
  maxAngleDeg = FOLLOWS_YOU_DEFAULT_MAX_ANGLE_DEG,
  damping = FOLLOWS_YOU_DEFAULT_DAMPING,
  idleAmplitude = FOLLOWS_YOU_DEFAULT_IDLE_AMPLITUDE,
  stageBg = "#040202",
}: FollowsYouProps) {
  const headingId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleLabelRef = useRef<HTMLSpanElement>(null);
  const indicatorDotRef = useRef<HTMLSpanElement>(null);

  const motionReduced = useReducedMotion();
  const envStillMode = useSyncExternalStore(
    subscribeStillFallback,
    readStillFallbackSnapshot,
    () => true
  );
  const isPhone = useSyncExternalStore(subscribeIsPhone, readIsPhoneSnapshot, () => false);
  const stillMode = Boolean(motionReduced) || envStillMode;

  const centerIndex =
    stillFrameIndex !== undefined
      ? Math.min(Math.max(0, Math.floor(stillFrameIndex)), Math.max(0, frameCount - 1))
      : Math.floor(Math.max(0, frameCount - 1) / 2);

  const desktopPoster = formatFrameUrl(desktopPattern, centerIndex);
  const phonePoster = formatFrameUrl(phonePattern, centerIndex);

  useEffect(() => {
    if (stillMode || frameCount <= 0) return;

    const section = sectionRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!section || !stage || !canvas) return;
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

    const initialProgress = frameCount > 1 ? clampProgress(centerIndex / (frameCount - 1)) : 0.5;
    let targetProgress = initialProgress;
    let currentProgress = initialProgress;

    let isVisible = true;
    let isMouseHovering = false;
    let isDragging = false;
    let activePointerId: number | null = null;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartProgress = initialProgress;
    let dragAxisLocked: "x" | "y" | null = null;
    let lastInteractionAt = 0;
    let idleOriginTime = performance.now();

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

    const syncAngleIndicators = (progress: number) => {
      const angle = progressToAngleDeg(progress, maxAngleDeg);
      if (angleLabelRef.current) {
        angleLabelRef.current.textContent = angle === 0 ? "0°" : `${angle > 0 ? "+" : ""}${angle}°`;
      }
      if (indicatorDotRef.current) {
        indicatorDotRef.current.style.left = `${(clampProgress(progress) * 100).toFixed(2)}%`;
      }
      section.setAttribute("data-follows-you-angle", String(angle));
    };

    const drawFrameIndex = (desiredIndex: number) => {
      const resolvedIndex = findNearestLoadedFrame(desiredIndex, loaded);
      if (resolvedIndex < 0) return;
      if (resolvedIndex === lastDrawnIndex) return;
      const img = images[resolvedIndex];
      if (!img || !img.complete || img.naturalWidth === 0) return;

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.fillStyle = stageBg;
      ctx.fillRect(0, 0, cw, ch);

      // Contain-fit so the entire chair (base to headrest) never clips at any viewport width.
      const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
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
      section.setAttribute("data-follows-you-frame", String(resolvedIndex + 1));
    };

    const shouldIdleSway = (now: number) => {
      if (idleAmplitude <= 0 || !isVisible) return false;
      if (isMouseHovering || isDragging) return false;
      if (lastInteractionAt === 0) return true;
      return now - lastInteractionAt >= FOLLOWS_YOU_IDLE_RESUME_DELAY_MS;
    };

    const tick = (now: number) => {
      rafId = null;
      if (aborted) return;

      const swaying = shouldIdleSway(now);
      if (swaying) {
        targetProgress = idleSwayProgress(
          now - idleOriginTime,
          0.5,
          idleAmplitude,
          FOLLOWS_YOU_DEFAULT_IDLE_PERIOD_MS
        );
      }

      const step = stepDampedProgress(currentProgress, targetProgress, damping);
      currentProgress = step.next;

      const desiredIndex = progressToFrameIndex(currentProgress, frameCount);
      drawFrameIndex(desiredIndex);
      syncAngleIndicators(currentProgress);

      const waitingToResumeIdle =
        idleAmplitude > 0 &&
        isVisible &&
        !isMouseHovering &&
        !isDragging &&
        lastInteractionAt > 0 &&
        now - lastInteractionAt < FOLLOWS_YOU_IDLE_RESUME_DELAY_MS;

      if (!step.settled || swaying || waitingToResumeIdle) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const scheduleTick = () => {
      if (aborted || rafId !== null) return;
      rafId = window.requestAnimationFrame(tick);
    };

    // Desktop pointer X tracking across the section
    const handleSectionPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || isDragging) return;
      const rect = section.getBoundingClientRect();
      if (rect.width <= 0) return;
      isMouseHovering = true;
      lastInteractionAt = performance.now();
      targetProgress = pointerClientXToProgress(e.clientX, rect.left, rect.width);
      scheduleTick();
    };

    const handleSectionPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      isMouseHovering = false;
      lastInteractionAt = performance.now();
      idleOriginTime = performance.now();
      scheduleTick();
    };

    // Touch & pointer drag directly on the turntable stage (keeps vertical scroll free)
    const handleStagePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      isDragging = true;
      activePointerId = e.pointerId;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      dragStartProgress = currentProgress;
      dragAxisLocked = e.pointerType === "mouse" ? "x" : null;
      lastInteractionAt = performance.now();
      try {
        stage.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported in synthetic test events.
      }
      scheduleTick();
    };

    const handleStagePointerMove = (e: PointerEvent) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;

      if (dragAxisLocked === null) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
        if (Math.abs(dy) > Math.abs(dx) * 1.25) {
          // Vertical scroll gesture — release drag cleanly so page scrolls smoothly.
          dragAxisLocked = "y";
          isDragging = false;
          activePointerId = null;
          return;
        }
        dragAxisLocked = "x";
      }
      if (dragAxisLocked !== "x") return;

      const rect = stage.getBoundingClientRect();
      targetProgress = dragDeltaToProgress(dragStartProgress, dx, rect.width);
      lastInteractionAt = performance.now();
      scheduleTick();
    };

    const endDrag = (e: PointerEvent) => {
      if (!isDragging || (activePointerId !== null && e.pointerId !== activePointerId)) return;
      isDragging = false;
      activePointerId = null;
      dragAxisLocked = null;
      lastInteractionAt = performance.now();
      idleOriginTime = performance.now();
      try {
        if (stage.hasPointerCapture(e.pointerId)) {
          stage.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic events.
      }
      scheduleTick();
    };

    // Scroll position fallback when neither hovering with a mouse nor dragging
    const handleScroll = () => {
      if (isMouseHovering || isDragging || !isVisible) return;
      const rect = section.getBoundingClientRect();
      targetProgress = scrollPositionToProgress(rect.top, rect.height, window.innerHeight);
      lastInteractionAt = performance.now();
      idleOriginTime = performance.now();
      scheduleTick();
    };

    const handleResize = () => {
      syncCanvasSize();
      drawFrameIndex(progressToFrameIndex(currentProgress, frameCount));
    };

    // Pause idle sway when scrolled out of view to save mobile battery
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          isVisible = entry.isIntersecting;
          if (isVisible) {
            idleOriginTime = performance.now();
            scheduleTick();
          }
        },
        { threshold: 0.05 }
      );
      observer.observe(section);
    }

    syncCanvasSize();
    syncAngleIndicators(currentProgress);
    scheduleTick();

    section.addEventListener("pointermove", handleSectionPointerMove, { passive: true });
    section.addEventListener("pointerleave", handleSectionPointerLeave, { passive: true });
    stage.addEventListener("pointerdown", handleStagePointerDown);
    stage.addEventListener("pointermove", handleStagePointerMove, { passive: true });
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });

    // Centre-first, coarse-then-fine preloader with bounded concurrency
    const order = buildFollowsYouPreloadOrder(frameCount, centerIndex, 4);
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
      observer?.disconnect();
      section.removeEventListener("pointermove", handleSectionPointerMove);
      section.removeEventListener("pointerleave", handleSectionPointerLeave);
      stage.removeEventListener("pointerdown", handleStagePointerDown);
      stage.removeEventListener("pointermove", handleStagePointerMove);
      stage.removeEventListener("pointerup", endDrag);
      stage.removeEventListener("pointercancel", endDrag);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [
    stillMode,
    isPhone,
    desktopPattern,
    phonePattern,
    frameCount,
    centerIndex,
    damping,
    idleAmplitude,
    maxAngleDeg,
    stageBg,
  ]);

  return (
    <section
      ref={sectionRef}
      data-follows-you=""
      data-follows-you-mode={stillMode ? "still" : "animated"}
      data-follows-you-set={isPhone ? "phone" : "desktop"}
      data-follows-you-frame={String(centerIndex + 1)}
      data-follows-you-angle="0"
      aria-labelledby={headingId}
      className="relative overflow-hidden border-b border-white/10 py-16 sm:py-24"
      style={{ backgroundColor: stageBg }}
    >
      {/* Subtle warm brass ambient halo behind the stage */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 72% 50%, rgba(196,162,101,0.09) 0%, rgba(157,52,89,0.04) 45%, transparent 75%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-10 px-5 sm:px-10 lg:grid-cols-12 lg:gap-12">
        {/* Real semantic HTML copy & CTA */}
        <div className="lg:col-span-5">
          <div className="flex flex-wrap items-center gap-2.5">
            {eyebrow && (
              <p className="m-0 text-[0.7rem] font-bold uppercase tracking-[0.26em] text-[#C4A265]">
                {eyebrow}
              </p>
            )}
            {badge && (
              <span className="inline-flex items-center rounded-full border border-[#C4A265]/40 bg-[#14110E]/85 px-2.5 py-0.5 text-[0.68rem] font-semibold tracking-[0.06em] text-[#F6F0E6]/90">
                {badge}
              </span>
            )}
          </div>

          <h2
            id={headingId}
            className="m-0 mt-3 font-[family-name:var(--font-display)] text-[clamp(1.85rem,4.6vw,3.15rem)] font-extrabold leading-[0.98] tracking-[-0.02em] text-[#F6F0E6]"
          >
            {headline}
          </h2>

          {lead && (
            <p className="m-0 mt-4 max-w-md text-sm leading-relaxed text-[#F6F0E6]/80 sm:text-base">
              {lead}
            </p>
          )}

          {points && points.length > 0 && (
            <ul className="m-0 mt-6 flex list-none flex-col gap-2.5 p-0 text-sm text-[#F6F0E6]/85">
              {points.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5">
                  <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#C4A265]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          )}

          {cta && <div className="mt-7 flex flex-wrap items-center gap-3">{cta}</div>}
        </div>

        {/* Interactive turntable stage (first on phones right after ScrollFilm; right column on desktop) */}
        <div className="order-first lg:order-none lg:col-span-7">
          <div className="relative mx-auto w-full max-w-[540px] lg:max-w-[600px]">
            <div
              ref={stageRef}
              data-follows-you-stage=""
              style={{ touchAction: "pan-y", backgroundColor: stageBg }}
              className={
                stillMode
                  ? "relative aspect-square w-full overflow-hidden rounded-3xl border border-[#C4A265]/20"
                  : "relative aspect-square w-full cursor-grab select-none overflow-hidden rounded-3xl border border-[#C4A265]/20 active:cursor-grabbing"
              }
            >
              {/* Instant LCP poster + reduced-motion / saveData single still image */}
              <picture className="pointer-events-none absolute inset-0 block h-full w-full">
                <source media={PHONE_QUERY} srcSet={phonePoster} />
                <img
                  src={desktopPoster}
                  alt={stillMode ? posterAlt : ""}
                  aria-hidden={!stillMode}
                  fetchPriority="high"
                  decoding="async"
                  className="h-full w-full object-contain object-center"
                />
              </picture>

              {/* Turntable canvas (mounted only when motion & network allow frame playback) */}
              {!stillMode && (
                <canvas
                  ref={canvasRef}
                  aria-hidden="true"
                  style={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 block h-full w-full transition-opacity duration-200"
                />
              )}

              {/* Subtle soft vignette blending edges into the rounded frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/5"
              />
            </div>

            {/* Subtle interaction cue & live angle track (hidden in reduced-motion still mode) */}
            {!stillMode && (
              <div className="mt-4 flex items-center justify-between gap-4 px-1" aria-hidden="true">
                <p className="m-0 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#C4A265]">
                  {isPhone ? touchHint : desktopHint}
                </p>
                <div className="flex shrink-0 items-center gap-2.5">
                  <div className="relative h-1 w-20 rounded-full bg-white/15 sm:w-24">
                    <span
                      ref={indicatorDotRef}
                      style={{ left: "50%" }}
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#14110E] bg-[#C4A265] shadow-[0_0_8px_rgba(196,162,101,0.75)]"
                    />
                  </div>
                  <span
                    ref={angleLabelRef}
                    className="w-9 text-right font-mono text-[0.7rem] text-[#F6F0E6]/75"
                  >
                    0°
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
