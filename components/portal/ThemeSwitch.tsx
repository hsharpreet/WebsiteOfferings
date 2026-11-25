"use client";

import { useSyncExternalStore } from "react";
import { usePortalCopy } from "@/lib/i18n/context";
import { readCurrentTheme, setThemePreference, subscribeTheme, type Theme } from "@/lib/theme";

const subscribeNoop = () => () => {};

/**
 * Light/dark switch in the header, right beside Language (WEB-052).
 * Follows `prefers-color-scheme` by default and remembers manual clicks in localStorage.
 * Shows the mode the click will switch to (icon + label) with a matching accessible label in EN/FR/ES.
 */
export function ThemeSwitch() {
  const t = usePortalCopy();
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const theme: Theme = useSyncExternalStore(subscribeTheme, readCurrentTheme, () => "light");
  const isDark = mounted && theme === "dark";
  const next: Theme = isDark ? "light" : "dark";
  const label = isDark ? t.themeSwitchToLight : t.themeSwitchToDark;

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      onClick={() => setThemePreference(next)}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
      <span className="theme-toggle-label">{isDark ? t.themeLight : t.themeDark}</span>
    </button>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}
