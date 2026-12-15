import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const read = (...p: string[]) => readFileSync(join(process.cwd(), ...p), "utf8");
const css = read("app", "styles", "after-hours", "home.css");
const bowlX = (file: string) => Number(read("public", "portal", file).match(/<g transform="translate\((\d+) 400\)">/)?.[1]);
const shift = Number(css.match(/\.ah-dog-spot \{\s*transform: translate\(-(\d+)px, 0\);/)?.[1]);

describe("P25: bowl and dog clear of the hero phone", () => {
  it("moves the bowl and the eating spot by the same amount", () => {
    expect(bowlX("paws-pantry.svg") - bowlX("paws-pantry-hero-wide.svg")).toBe(shift);
  });

  it("keeps the eating dog and the bowl left of the phone at 1100 px", () => {
    // Narrowest checked width: glass about 565 px wide, phone covering its last 127 px.
    const phoneLeft = 800 - (127 * 800) / 565;
    const dogRight = 771 - shift; // tail tip mid-wag
    const bowlRight = bowlX("paws-pantry-hero-wide.svg") + 172; // shadow
    expect(Math.max(dogRight, bowlRight)).toBeLessThan(phoneLeft - 10);
    // Christmas tree ends at x=184; the bowl's shadow starts 12 left of its origin.
    expect(bowlX("paws-pantry-hero-wide.svg") - 12).toBeGreaterThan(184);
  });

  it("still starts the walk off the right edge", () => {
    const walkIn = Number(css.match(/--ah-dog-in: (\d+)px;/)?.[1]);
    expect(walkIn - shift).toBe(200);
  });

  it("uses the wide art only from 900 px", () => {
    expect(css).toMatch(/@media \(min-width: 900px\) \{\s*\.ah-shot-pets \{\s*background-image: url\(\/portal\/paws-pantry-hero-wide\.svg\);/);
    expect(read("components", "portal", "HomeView.tsx")).toContain("ah-shot ah-shot-pets");
  });
});
