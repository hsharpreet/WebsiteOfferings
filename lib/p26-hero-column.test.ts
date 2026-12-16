import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "app", "styles", "after-hours", "home.css"), "utf8");
const wide = css.match(/@media \(min-width: 1400px\) \{\s*\.ah-hero \{\s*grid-template-columns:([^;]+);/)?.[1] ?? "";
const [, min, vw, max] = (wide.match(/clamp\((\d+)px, (\d+)vw, (\d+)px\)/) ?? []).map(Number);

describe("P26: hero text column on wide screens", () => {
  it("adds the words' left inset and right padding to the column, so the text keeps its width", () => {
    expect(wide).toContain("max(var(--ah-gutter), (100vw - var(--ah-max, 1560px)) / 2)");
    expect(wide).toContain("+ 32px)");
    expect(wide).toContain("minmax(0, 1fr)");
    expect(css).toContain("padding-right: 32px;");
  });

  it("keeps the text between 440 and 520 px at 1440, 1680 and 1920", () => {
    for (const screen of [1440, 1680, 1920]) {
      const text = Math.min(Math.max((screen * vw) / 100, min), max);
      expect(text).toBeGreaterThanOrEqual(440);
      expect(text).toBeLessThanOrEqual(520);
    }
  });
});
