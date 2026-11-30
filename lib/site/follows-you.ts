/**
 * Pure pointer, touch-drag, idle-sway, scroll-fallback, and preloading helpers
 * for the reusable FollowsYou turntable component (WEB-101 / D-022 B).
 *
 * Reuses ScrollFilm's core clamping, frame indexing, coarse-then-fine preloading,
 * nearest-loaded fallback, RAF damping, DPR cap, and reduced-motion/saveData gating.
 */

import {
  SCROLL_FILM_MAX_DPR,
  SCROLL_FILM_PHONE_MAX_PX,
  buildCoarseFineOrder,
  capDevicePixelRatio,
  clampProgress,
  findNearestLoadedFrame,
  formatFrameUrl,
  progressToFrameIndex,
  shouldUseStillFallback,
  stepDampedProgress,
  type StillFallbackSignals,
} from "@/lib/site/scroll-film";

export {
  SCROLL_FILM_MAX_DPR,
  SCROLL_FILM_PHONE_MAX_PX,
  buildCoarseFineOrder,
  capDevicePixelRatio,
  clampProgress,
  findNearestLoadedFrame,
  formatFrameUrl,
  progressToFrameIndex,
  shouldUseStillFallback,
  stepDampedProgress,
  type StillFallbackSignals,
};

export const FOLLOWS_YOU_DEFAULT_DAMPING = 0.16;
export const FOLLOWS_YOU_DEFAULT_IDLE_AMPLITUDE = 0.16;
export const FOLLOWS_YOU_DEFAULT_IDLE_PERIOD_MS = 6400;
export const FOLLOWS_YOU_IDLE_RESUME_DELAY_MS = 2400;
export const FOLLOWS_YOU_DEFAULT_MAX_ANGLE_DEG = 60;

/**
 * Map a horizontal pointer coordinate (`clientX`) across a bounding rect
 * `[rectLeft, rectLeft + rectWidth]` into normalized turntable progress `[0, 1]`.
 * Returns `0.5` (dead centre) if width is non-positive or any input is non-finite.
 */
export function pointerClientXToProgress(
  clientX: number,
  rectLeft: number,
  rectWidth: number,
  invert = false
): number {
  if (
    !Number.isFinite(clientX) ||
    !Number.isFinite(rectLeft) ||
    !Number.isFinite(rectWidth) ||
    rectWidth <= 0
  ) {
    return 0.5;
  }
  const raw = clampProgress((clientX - rectLeft) / rectWidth);
  return invert ? 1 - raw : raw;
}

/**
 * Map a horizontal touch/pointer drag delta (`deltaX` in CSS px) over `dragWidth`
 * into normalized turntable progress `[0, 1]` relative to `startProgress`.
 */
export function dragDeltaToProgress(
  startProgress: number,
  deltaX: number,
  dragWidth: number,
  sensitivity = 1.15
): number {
  const base = clampProgress(startProgress);
  if (
    !Number.isFinite(deltaX) ||
    !Number.isFinite(dragWidth) ||
    !Number.isFinite(sensitivity) ||
    dragWidth <= 0
  ) {
    return base;
  }
  return clampProgress(base + (deltaX / dragWidth) * sensitivity);
}

/**
 * Compute a gentle sinusoidal idle sway around `center` (default 0.5) so touch
 * devices show subtle motion before the visitor drags the object.
 */
export function idleSwayProgress(
  elapsedMs: number,
  center = 0.5,
  amplitude = FOLLOWS_YOU_DEFAULT_IDLE_AMPLITUDE,
  periodMs = FOLLOWS_YOU_DEFAULT_IDLE_PERIOD_MS
): number {
  const c = clampProgress(center);
  if (
    !Number.isFinite(elapsedMs) ||
    !Number.isFinite(amplitude) ||
    !Number.isFinite(periodMs) ||
    periodMs <= 0 ||
    amplitude <= 0
  ) {
    return c;
  }
  const safeAmp = Math.min(0.5, amplitude);
  const phase = (elapsedMs / periodMs) * Math.PI * 2;
  return clampProgress(c + Math.sin(phase) * safeAmp);
}

/**
 * Map an element's vertical travel through the viewport into `[0, 1]` as a scroll
 * fallback. Evaluates to `0.5` (dead centre) when the element is vertically centred.
 */
export function scrollPositionToProgress(
  elementTop: number,
  elementHeight: number,
  viewportHeight: number
): number {
  if (
    !Number.isFinite(elementTop) ||
    !Number.isFinite(elementHeight) ||
    !Number.isFinite(viewportHeight) ||
    elementHeight <= 0 ||
    viewportHeight <= 0
  ) {
    return 0.5;
  }
  const totalSpan = viewportHeight + elementHeight;
  return clampProgress((viewportHeight - elementTop) / totalSpan);
}

/**
 * Map normalized progress `[0, 1]` to a symmetric turntable angle in degrees
 * (`[-maxAngleDeg, +maxAngleDeg]`, 0 at dead centre 0.5).
 */
export function progressToAngleDeg(
  progress: number,
  maxAngleDeg = FOLLOWS_YOU_DEFAULT_MAX_ANGLE_DEG
): number {
  const p = clampProgress(progress);
  const limit = Number.isFinite(maxAngleDeg) && maxAngleDeg > 0 ? maxAngleDeg : FOLLOWS_YOU_DEFAULT_MAX_ANGLE_DEG;
  const raw = (p - 0.5) * 2 * limit;
  const rounded = Math.round(raw);
  return Object.is(rounded, -0) ? 0 : rounded;
}

/**
 * Build a centre-first, coarse-then-fine preload sequence:
 *   1. `centerIndex` (already fetched by the `<picture>` poster so canvas paints instantly)
 *   2. ScrollFilm's coarse-then-fine sweep across the full turntable range (every `coarseStep`-th frame + ends)
 *   3. Remaining intermediate frames in order
 * Guaranteed to visit every index in `[0, frameCount - 1]` exactly once.
 */
export function buildFollowsYouPreloadOrder(
  frameCount: number,
  centerIndex?: number,
  coarseStep = 4
): number[] {
  const count = Math.floor(frameCount);
  if (!Number.isFinite(count) || count <= 0) return [];
  const defaultCenter = Math.floor((count - 1) / 2);
  const safeCenter =
    centerIndex !== undefined && Number.isFinite(centerIndex)
      ? Math.min(count - 1, Math.max(0, Math.floor(centerIndex)))
      : defaultCenter;

  const baseOrder = buildCoarseFineOrder(count, coarseStep);
  const order: number[] = [safeCenter];
  for (const idx of baseOrder) {
    if (idx !== safeCenter) order.push(idx);
  }
  return order;
}
