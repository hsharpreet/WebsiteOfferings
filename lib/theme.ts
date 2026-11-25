/**
 * Bookfront site theme (WEB-052): light = Warm paper & brass (palette C), dark = Townhome stone
 * (palette B). Default follows the visitor's device setting (`prefers-color-scheme`); clicking the
 * header switch overrides it and persists in localStorage.
 */

export type Theme = "light" | "dark";

export const THEME_KEY = "bookfront_theme";
export const THEME_EVENT = "bookfront-theme";

export const THEME_COLORS: Record<Theme, string> = {
  light: "#F6F0E6",
  dark: "#14110E",
};

/** Accepts only valid saved values; anything else falls back to device preference. */
export function parseTheme(value: string | null | undefined): Theme | null {
  return value === "light" || value === "dark" ? value : null;
}

/** Resolves the active theme from an optional saved choice and the device preference. */
export function resolveTheme(saved: string | null | undefined, prefersDark: boolean): Theme {
  return parseTheme(saved) ?? (prefersDark ? "dark" : "light");
}

/**
 * Tiny synchronous inline script for `<head>` in `app/layout.tsx` so `data-theme` is set before
 * first paint with zero flash of the wrong palette.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var d=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches;var t=s==="light"||s==="dark"?s:(d?"dark":"light");document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;

/** Reads the current active theme in the browser. Safe when storage is blocked. */
export function readCurrentTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const fromDom = parseTheme(document.documentElement.dataset.theme);
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch {
    // Private browsing or blocked storage: fall back to DOM / system preference.
  }
  const prefersDark = Boolean(window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  return parseTheme(saved) ?? fromDom ?? (prefersDark ? "dark" : "light");
}

/** Applies the theme to `<html data-theme="...">` and updates the browser chrome colour. */
export function applyTheme(theme: Theme): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.theme = theme;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]:not([media])');
  if (meta) meta.content = THEME_COLORS[theme];
}

/** Saves an explicit user override and notifies listeners in this tab. */
export function setThemePreference(theme: Theme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage blocked — still apply for this visit.
  }
  applyTheme(theme);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(THEME_EVENT));
  }
}

/** Subscribes to explicit switches, cross-tab storage updates, and OS colour-scheme changes. */
export function subscribeTheme(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onSystemChange = () => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(THEME_KEY);
    } catch {
      saved = null;
    }
    if (!parseTheme(saved)) {
      applyTheme(mql?.matches ? "dark" : "light");
      onChange();
    }
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_KEY || e.key === null) {
      applyTheme(readCurrentTheme());
      onChange();
    }
  };
  window.addEventListener(THEME_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  mql?.addEventListener?.("change", onSystemChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
    mql?.removeEventListener?.("change", onSystemChange);
  };
}
