/**
 * Class strings for the time, day and person chips on /book/<shop>.
 * Selected and idle colours live in separate strings and are never combined on one element:
 * bg-white plus bg-[var(--bf-accent)] together left the winner to CSS order, and the selected
 * time chip rendered white on white (run 56). Tested in chip-classes.test.ts.
 */
export const CHIP_BASE = "min-h-11 rounded-xl border px-3 text-sm font-medium tabular-nums";
/** Selected: filled with the brand colour, white text. */
export const CHIP_ON = "border-[var(--bf-accent)] bg-[var(--bf-accent)] text-white";
/** Not selected. */
export const CHIP_OFF = "border-slate-300 bg-white text-slate-900";
/** Selected person (a ring, not a fill, so the name stays dark on white). */
export const CHIP_PICKED = "border-[var(--bf-accent)] bg-white text-slate-900 ring-2 ring-[var(--bf-accent)]";
/** Day chips set their own size; the colours are the same two states. */
export const DAY_OFF = "border-slate-300 bg-white text-slate-900";
