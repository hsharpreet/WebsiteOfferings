/**
 * WCAG contrast helpers for colours a shop chooses (the simple template's accent).
 * Keeps text on and next to the accent at AA (4.5:1) whatever colour is picked.
 */

function channels(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.slice(0, 6);
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number];
}

function toHex([r, g, b]: [number, number, number]): string {
  return "#" + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
}

export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** White or a near-black, whichever reads better on the given fill. */
export function textOn(fill: string, dark = "#1a1206"): string {
  return contrast(fill, "#ffffff") >= contrast(fill, dark) ? "#ffffff" : dark;
}

/**
 * The accent itself if it already reads at `min` on every background, otherwise the accent
 * darkened step by step until it does (same hue, so it still looks like the shop's colour).
 */
export function readableAccent(accent: string, backgrounds: string[], min = 4.5): string {
  let rgb = channels(accent);
  for (let i = 0; i < 20; i++) {
    const hex = toHex(rgb);
    if (backgrounds.every((bg) => contrast(hex, bg) >= min)) return hex;
    rgb = rgb.map((v) => v * 0.92) as [number, number, number];
  }
  return toHex(rgb);
}
