import { describe, expect, it } from "vitest";
import { parseTheme, resolveTheme, THEME_COLORS, THEME_INIT_SCRIPT, THEME_KEY } from "@/lib/theme";

describe("theme resolution (WEB-052)", () => {
  it("accepts only 'light' or 'dark' as saved preferences", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme(null)).toBeNull();
    expect(parseTheme("")).toBeNull();
    expect(parseTheme("system")).toBeNull();
  });

  it("follows device preference when nothing is saved", () => {
    expect(resolveTheme(null, false)).toBe("light");
    expect(resolveTheme(null, true)).toBe("dark");
    expect(resolveTheme("bogus", true)).toBe("dark");
  });

  it("lets a saved choice override device preference", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("uses the exact palette background hexes and keeps the pre-paint script in sync", () => {
    expect(THEME_COLORS.light).toBe("#F6F0E6");
    expect(THEME_COLORS.dark).toBe("#14110E");
    expect(THEME_INIT_SCRIPT).toContain(THEME_KEY);
    expect(THEME_INIT_SCRIPT).toContain("prefers-color-scheme: dark");
    expect(THEME_INIT_SCRIPT).toContain("dataset.theme");
  });
});
