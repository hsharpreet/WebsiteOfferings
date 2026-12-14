import { northline } from "@/lib/demo/northline";
import { northlineFilm } from "@/lib/demo/northline-film";
import { brentwoodDental } from "@/lib/demo/dental";
import { velvetNails } from "@/lib/demo/nail-studio";
import { apexAuto } from "@/lib/demo/auto-detailing";
import { rowanCourt } from "@/lib/demo/rowan-court";
import { pawsPantry } from "@/lib/demo/paws-pantry";
import { pawsPantryFr } from "@/lib/demo/paws-pantry-fr";
import { larkhillChiro } from "@/lib/demo/chiropractor";
import { larkhillChiroFr } from "@/lib/demo/chiropractor-fr";
import { ridgewayPhysio } from "@/lib/demo/physiotherapy";
import { ridgewayPhysioFr } from "@/lib/demo/physiotherapy-fr";
import { stillwater } from "@/lib/demo/stillwater";
import { northsideFades } from "@/lib/demo/northside-fades";
import { royalFades } from "@/lib/clients/royal-fades";
import type { TenantSite } from "@/lib/site/types";

/**
 * Tenant lookup. Today: an in-memory registry.
 * Week 2 (docs/07): replace with a Supabase read of the published site, resolved from the
 * request hostname in proxy.ts, and keep this function's signature.
 *
 * Demo tenants drive the public homepage examples. Client tenants are real prospect/client
 * sites prepared as examples — they render at /s/<slug> and are listed only on the hidden
 * /clients page, never on the homepage.
 */
const DEMO_TENANTS: Record<string, TenantSite> = {
  [northline.slug]: northline,
  [northlineFilm.slug]: northlineFilm,
  [brentwoodDental.slug]: brentwoodDental,
  [velvetNails.slug]: velvetNails,
  [apexAuto.slug]: apexAuto,
  [rowanCourt.slug]: rowanCourt,
  [pawsPantry.slug]: pawsPantry,
  [pawsPantryFr.slug]: pawsPantryFr,
  [stillwater.slug]: stillwater,
  [northsideFades.slug]: northsideFades,
  [larkhillChiro.slug]: larkhillChiro,
  [larkhillChiroFr.slug]: larkhillChiroFr,
  [ridgewayPhysio.slug]: ridgewayPhysio,
  [ridgewayPhysioFr.slug]: ridgewayPhysioFr,
};

const CLIENT_TENANTS: Record<string, TenantSite> = {
  [royalFades.slug]: royalFades,
};

const ALL_TENANTS: Record<string, TenantSite> = { ...DEMO_TENANTS, ...CLIENT_TENANTS };

export async function getSite(slug: string): Promise<TenantSite | null> {
  return ALL_TENANTS[slug] ?? null;
}

export function listDemoSlugs(): string[] {
  return Object.keys(DEMO_TENANTS);
}

/** Slugs of all renderable tenant sites (demos + client sites) — used to pre-render /s/[slug]. */
export function listAllSlugs(): string[] {
  return Object.keys(ALL_TENANTS);
}

/** Slugs of client sites flagged `indexable` (paid and live): they go in the sitemap and robots Allow. */
export function listIndexableSlugs(): string[] {
  return Object.values(CLIENT_TENANTS)
    .filter((s) => s.indexable === true)
    .map((s) => s.slug);
}

/** Real client/prospect example sites, for the hidden /clients index. */
export function listClientSites(): TenantSite[] {
  return Object.values(CLIENT_TENANTS);
}
