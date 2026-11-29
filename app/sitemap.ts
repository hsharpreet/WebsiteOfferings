import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { headers } from "next/headers";
import { buildSitemap, requestHostname } from "@/lib/seo";
import { listIndexableSlugs } from "@/lib/site/get-site";

/** Per request, so a test host never publishes the live URL list. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const h = await headers();
  return buildSitemap({
    requestHost: requestHostname(h.get("x-forwarded-host"), h.get("host")),
    tenantSlugs: listIndexableSlugs(),
  });
}
