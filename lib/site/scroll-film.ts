/**
 * Pure math & loading helpers for the reusable ScrollFilm component (WEB-099 / D-022 A).
 * Separated from React/DOM so progress mapping, coarse-then-fine preload order,
 * nearest-loaded fallback, damping, and reduced-motion/saveData gating are directly unit-tested.
 */

export const SCROLL_FILM_PHONE_MAX_PX = 767;
export const SCROLL_FILM_MAX_DPR = 2;
export const SCROLL_FILM_DEFAULT_DAMPING = 0.2;

export interface ScrollFilmBeat {
  /** Short uppercase label above the beat heading. */
  eyebrow?: string;
  /** Beat heading shown on screen at this scroll range. */
  title: string;
  /** Short supporting line. */
  body: string;
  /** Normalized scroll progress [0..1] where the beat begins appearing. */
  start: number;
  /** Normalized scroll progress [0..1] where the beat finishes fading out. */
  end: number;
}

export interface StillFallbackSignals {
  prefersReducedMotion: boolean;
  saveData?: boolean;
  effectiveType?: string | null;
}

/** Clamp normalized scroll progress safely into [0, 1]. */
export function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;
  return progress;
}

/** Map normalized scroll progress [0, 1] to a 0-based frame index [0, frameCount - 1]. */
export function progressToFrameIndex(progress: number, frameCount: number): number {
  const count = Math.floor(frameCount);
  if (!Number.isFinite(count) || count <= 1) return 0;
  const p = clampProgress(progress);
  return Math.min(count - 1, Math.max(0, Math.round(p * (count - 1))));
}

/**
 * Format a 0-based frame index into a frame URL using a `{n}` placeholder
 * (zero-padded to `pad` digits, 1-based by default to match ffmpeg `frame_%03d.webp`).
 */
export function formatFrameUrl(pattern: string, index: number, pad = 3, oneBased = true): string {
  const safeIndex = Math.max(0, Math.floor(index));
  const num = oneBased ? safeIndex + 1 : safeIndex;
  return pattern.replace("{n}", String(num).padStart(pad, "0"));
}

/**
 * Build a coarse-then-fine preload sequence:
 *   1. Frame 0 (poster / first frame)
 *   2. Every `coarseStep`-th frame (4, 8, 12, ...) plus the final frame so early scrubbing works smoothly
 *   3. Remaining intermediate frames in order
 * Guaranteed to visit every index in [0, frameCount - 1] exactly once.
 */
export function buildCoarseFineOrder(frameCount: number, coarseStep = 4): number[] {
  const count = Math.floor(frameCount);
  if (!Number.isFinite(count) || count <= 0) return [];
  const step = Math.max(1, Math.floor(coarseStep));

  const seen = new Set<number>();
  const order: number[] = [];
  const push = (idx: number) => {
    if (idx >= 0 && idx < count && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  push(0);
  for (let i = step; i < count; i += step) {
    push(i);
  }
  push(count - 1);
  for (let i = 1; i < count; i++) {
    push(i);
  }
  return order;
}

/**
 * Return `targetIndex` if loaded, otherwise the closest loaded frame index
 * (preferring the earlier frame on an exact distance tie), or `-1` if nothing is loaded.
 */
export function findNearestLoadedFrame(targetIndex: number, loaded: ReadonlyArray<boolean>): number {
  const n = loaded.length;
  if (n === 0) return -1;
  const clamped = Math.min(n - 1, Math.max(0, Math.floor(targetIndex)));
  if (loaded[clamped]) return clamped;

  for (let offset = 1; offset < n; offset++) {
    const before = clamped - offset;
    if (before >= 0 && loaded[before]) return before;
    const after = clamped + offset;
    if (after < n && loaded[after]) return after;
  }
  return -1;
}

/**
 * Advance damped progress one animation frame toward `target`.
 * Snaps cleanly when within `epsilon` so the RAF loop can pause with zero idle CPU usage.
 */
export function stepDampedProgress(
  current: number,
  target: number,
  damping = SCROLL_FILM_DEFAULT_DAMPING,
  epsilon = 0.0005
): { next: number; settled: boolean } {
  const c = clampProgress(current);
  const t = clampProgress(target);
  const alpha = Math.min(1, Math.max(0.01, damping));
  const diff = t - c;
  if (Math.abs(diff) <= epsilon) {
    return { next: t, settled: true };
  }
  const next = clampProgress(c + diff * alpha);
  if (Math.abs(t - next) <= epsilon) {
    return { next: t, settled: true };
  }
  return { next, settled: false };
}

/** Cap devicePixelRatio so decoded canvas bitmaps stay safe on budget mobile GPUs. */
export function capDevicePixelRatio(rawDpr: number | undefined, maxDpr = SCROLL_FILM_MAX_DPR): number {
  if (!Number.isFinite(rawDpr) || !rawDpr || rawDpr <= 0) return 1;
  return Math.min(rawDpr, maxDpr);
}

/**
 * True when ScrollFilm must render a single static still image and download ZERO sequence frames:
 * honours `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, and 2G connections.
 */
export function shouldUseStillFallback(signals: StillFallbackSignals): boolean {
  if (signals.prefersReducedMotion) return true;
  if (signals.saveData === true) return true;
  if (signals.effectiveType === "slow-2g" || signals.effectiveType === "2g") return true;
  return false;
}

/**
 * Compute smooth [0..1] opacity for a caption beat active on [start, end].
 * First beat (start <= 0) starts fully visible at progress 0; last beat (end >= 1) stays visible at progress 1.
 */
export function beatOpacity(
  progress: number,
  start: number,
  end: number,
  fadeWindow = 0.08
): number {
  const p = clampProgress(progress);
  if (end <= start) return 0;
  const w = Math.min(fadeWindow, (end - start) * 0.45);
  if (w <= 0) return p >= start && p <= end ? 1 : 0;

  // Fade in (skip fade-in if beat begins right at 0)
  let inFactor = 1;
  if (start > 0) {
    if (p <= start) return 0;
    if (p < start + w) inFactor = (p - start) / w;
  }

  // Fade out (skip fade-out if beat runs all the way to 1)
  let outFactor = 1;
  if (end < 1) {
    if (p >= end) return 0;
    if (p > end - w) outFactor = (end - p) / w;
  }

  return Math.min(1, Math.max(0, Math.min(inFactor, outFactor)));
}
