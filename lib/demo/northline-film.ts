import { northline } from "@/lib/demo/northline";
import type { TenantSite } from "@/lib/site/types";

/**
 * Scroll Film showcase demo (WEB-099 / D-022 A), cloned from Northline Barber Co.
 * Replaces the vector BarberAssemblyScene with a 60-frame scroll-scrubbed `<canvas>` film.
 * Sample content only (isDemo = true); phone uses the reserved 555-01xx range.
 */
export const northlineFilm: TenantSite = {
  ...northline,
  slug: "northline-film",
  signatureScene: "scroll_film",
};
