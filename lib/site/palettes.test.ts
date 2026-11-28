import { describe, expect, it } from "vitest";
import { contrast, textOn } from "./contrast";
import { isPaletteId, PALETTE_IDS, PALETTES, PALETTES_BY_KIND, paletteLook } from "./palettes";

describe("palette presets", () => {
  it("has a preset for every id", () => {
    expect(Object.keys(PALETTES).sort()).toEqual([...PALETTE_IDS].sort());
  });

  it.each(PALETTE_IDS)("%s reaches 4.5:1 on every pair the simple template draws", (id) => {
    const { accent, tint, ink } = PALETTES[id];
    expect(accent).toMatch(/^#[0-9A-Fa-f]{6}$/);
    // Button label on the accent
    expect(contrast(accent, textOn(accent))).toBeGreaterThanOrEqual(4.5);
    // Accent used as link text on the white page and on the tint
    expect(contrast(accent, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(accent, tint)).toBeGreaterThanOrEqual(4.5);
    // Headings
    expect(contrast(ink, "#ffffff")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(ink, tint)).toBeGreaterThanOrEqual(4.5);
  });

  it("only suggests known presets per business type", () => {
    for (const ids of Object.values(PALETTES_BY_KIND)) {
      expect(ids).toHaveLength(3);
      for (const id of ids) expect(isPaletteId(id)).toBe(true);
    }
  });

  it("maps a preset to the look colours", () => {
    expect(paletteLook("sage")).toEqual({ accent: "#3F6B53", tint: "#F4F7F2", ink: "#1F2A24" });
    expect(isPaletteId("nope")).toBe(false);
  });
});
