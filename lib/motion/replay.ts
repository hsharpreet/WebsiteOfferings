/**
 * Line-by-line replay timer (r114). Shows `count` lines one at a time, `stepMs` apart; after the
 * last line it waits `pauseMs` (so people have time to read), clears, and starts again.
 * No DOM here: the caller turns `onShown(n)` ("n lines are visible") into UI. Unit-tested with
 * fake timers in tests/unit/replay.test.ts.
 */
export interface ReplayOptions {
  count: number;
  /** Time between one line appearing and the next. */
  stepMs: number;
  /** Time the full transcript stays up before it clears and loops. */
  pauseMs: number;
  /** Delay before the first line after start/restart. */
  firstMs?: number;
  /** Called with the number of visible lines (0..count). */
  onShown: (shown: number) => void;
}

export interface ReplayController {
  /** Start or resume from where it stopped (starts over if it had finished). */
  start(): void;
  pause(): void;
  /** Clear and play from the first line. */
  restart(): void;
  isRunning(): boolean;
}

export function createReplay(o: ReplayOptions): ReplayController {
  const firstMs = o.firstMs ?? 400;
  let shown = 0;
  let running = false;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const clear = () => {
    if (timer !== undefined) clearTimeout(timer);
    timer = undefined;
  };
  const show = (n: number) => {
    shown = n;
    o.onShown(n);
  };
  const tick = () => {
    if (!running) return;
    if (shown >= o.count) {
      // Loop: clear, then the first line comes back after a short beat.
      show(0);
      timer = setTimeout(tick, firstMs);
      return;
    }
    show(shown + 1);
    timer = setTimeout(tick, shown >= o.count ? o.pauseMs : o.stepMs);
  };

  return {
    start() {
      if (running) return;
      running = true;
      clear();
      if (shown >= o.count) {
        // Finished while paused: hold the full transcript for the pause, then loop.
        timer = setTimeout(tick, o.pauseMs);
      } else {
        timer = setTimeout(tick, shown === 0 ? firstMs : o.stepMs);
      }
    },
    pause() {
      running = false;
      clear();
    },
    restart() {
      clear();
      running = true;
      show(0);
      timer = setTimeout(tick, firstMs);
    },
    isRunning: () => running,
  };
}
