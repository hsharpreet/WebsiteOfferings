import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSignFlipper, SIGN_FLIP_MS } from "@/lib/motion/shop-sign";

const css = readFileSync("app/styles/after-hours/home.css", "utf8").replace(/\r\n/g, "\n");

describe("hero shop sign timing", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("flips between Closed and Open every 4 seconds", () => {
    const seen: boolean[] = [];
    const f = createSignFlipper({ reducedMotion: false, onChange: (o) => seen.push(o) });
    f.start();
    vi.advanceTimersByTime(SIGN_FLIP_MS - 1);
    expect(seen).toEqual([]);
    vi.advanceTimersByTime(1);
    expect(seen).toEqual([true]);
    vi.advanceTimersByTime(SIGN_FLIP_MS * 2);
    expect(seen).toEqual([true, false, true]);
  });

  it("stops cleanly and does not double up when started twice", () => {
    const onChange = vi.fn();
    const f = createSignFlipper({ reducedMotion: false, onChange });
    f.start();
    f.start();
    vi.advanceTimersByTime(SIGN_FLIP_MS);
    expect(onChange).toHaveBeenCalledTimes(1);
    f.stop();
    vi.advanceTimersByTime(SIGN_FLIP_MS * 3);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("never flips with reduced motion", () => {
    const onChange = vi.fn();
    createSignFlipper({ reducedMotion: true, onChange }).start();
    vi.advanceTimersByTime(SIGN_FLIP_MS * 5);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("hero reduced-motion fallbacks", () => {
  const block = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce) {\n  .ah-sign-card"));

  it("keeps the sign still on its front face", () => {
    expect(block).toMatch(/\.ah-sign-card \{\s*transition: none;\s*transform: none;/);
  });

  it("swaps the walking dog for a sitting one", () => {
    expect(block).toMatch(/\.ah-dog-walker \{\s*display: none;/);
    expect(block).toMatch(/\.ah-dog-sitting \{\s*display: inline;/);
  });

  it("pauses the dog when the hero is off-screen", () => {
    expect(css).toMatch(/\.ah-dog\[data-paused="true"\] \* \{\s*animation-play-state: paused;/);
  });
});
