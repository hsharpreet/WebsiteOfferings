/**
 * Timer behind the hero's Open / Closed sign (r115b). No DOM here: the caller turns
 * `onChange(open)` into the card flip. The sign starts on "Closed".
 */
export const SIGN_FLIP_MS = 4000;

export interface SignFlipperOptions {
  /** With reduced motion the sign never flips: it stays on "Closed". */
  reducedMotion: boolean;
  onChange: (open: boolean) => void;
  intervalMs?: number;
}

export function createSignFlipper(o: SignFlipperOptions) {
  let open = false;
  let timer: ReturnType<typeof setInterval> | undefined;
  return {
    start() {
      if (o.reducedMotion || timer !== undefined) return;
      timer = setInterval(() => {
        open = !open;
        o.onChange(open);
      }, o.intervalMs ?? SIGN_FLIP_MS);
    },
    stop() {
      if (timer !== undefined) clearInterval(timer);
      timer = undefined;
    },
  };
}
