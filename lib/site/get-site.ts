import { northline } from "@/lib/demo/northline";
import { brentwoodDental } from "@/lib/demo/dental";
import { velvetNails } from "@/lib/demo/nail-studio";
import { apexAuto } from "@/lib/demo/auto-detailing";
import { rowanCourt } from "@/lib/demo/rowan-court";
import type { TenantSite } from "@/lib/site/types";

/**
 * Tenant lookup. Today: an in-memory registry of demo tenants.
 * Week 2 (docs/07): replace with a Supabase read of the published site, resolved from the
 * request hostname in proxy.ts, and keep this function's signature.
 */
const DEMO_TENANTS: Record<string, TenantSite> = {
  [northline.slug]: northline,
  [brentwoodDental.slug]: brentwoodDental,
  [velvetNails.slug]: velvetNails,
  [apexAuto.slug]: apexAuto,
  [rowanCourt.slug]: rowanCourt,
};

export async function getSite(slug: string): Promise<TenantSite | null> {
  return DEMO_TENANTS[slug] ?? null;
}

export function listDemoSlugs(): string[] {
  return Object.keys(DEMO_TENANTS);
}
