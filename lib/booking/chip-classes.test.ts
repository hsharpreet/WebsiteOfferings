import { describe, expect, it } from "vitest";
import { CHIP_BASE, CHIP_OFF, CHIP_ON, CHIP_PICKED, DAY_OFF } from "@/lib/booking/chip-classes";

const bg = (s: string) => s.split(" ").filter((c) => c.startsWith("bg-"));
const text = (s: string) => s.split(" ").filter((c) => c.startsWith("text-") && !c.startsWith("text-sm"));

describe("booking chips: selected state is readable (run 56 blank-chip bug)", () => {
  it("the selected chip is filled with the accent and has white text", () => {
    expect(bg(CHIP_ON)).toEqual(["bg-[var(--bf-accent)]"]);
    expect(text(CHIP_ON)).toEqual(["text-white"]);
  });

  it("no chip string mixes two backgrounds or two text colours", () => {
    for (const s of [CHIP_BASE, CHIP_ON, CHIP_OFF, CHIP_PICKED, DAY_OFF]) {
      expect(bg(s).length).toBeLessThanOrEqual(1);
      expect(text(s).length).toBeLessThanOrEqual(1);
    }
  });

  it("the base string sets no colour, so it cannot fight the selected state", () => {
    expect(bg(CHIP_BASE)).toEqual([]);
    expect(text(CHIP_BASE)).toEqual([]);
    expect(CHIP_BASE).not.toMatch(/border-slate/);
  });

  it("idle chips are dark on white; the picked person keeps dark text", () => {
    expect(text(CHIP_OFF)).toEqual(["text-slate-900"]);
    expect(text(DAY_OFF)).toEqual(["text-slate-900"]);
    expect(text(CHIP_PICKED)).toEqual(["text-slate-900"]);
  });
});
