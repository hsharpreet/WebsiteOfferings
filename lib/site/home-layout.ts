/**
 * Where the texts replay shows on the home page (request H1). Set with the server env var
 * HOME_TEXTS_LAYOUT; anything other than `below` or `side` means `off` (the page as it was).
 */
export type HomeTextsLayout = "off" | "below" | "side";

/** Internal path the proxy rewrites "/" to; never reachable directly. */
export const HOME_LAYOUT_PATH = "/home-layout";

export function homeTextsLayout(value: string | undefined): HomeTextsLayout {
  const v = value?.trim().toLowerCase();
  return v === "below" || v === "side" ? v : "off";
}
