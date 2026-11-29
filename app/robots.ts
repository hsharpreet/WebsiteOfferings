import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { headers } from "next/headers";
import { buildRobots, requestHostname } from "@/lib/seo";
import { listIndexableSlugs } from "@/lib/site/get-site";

/** Per request. bookfront-test is Disallow: /, even if the image was built for bookfront.ca. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const h = await headers();
  return buildRobots({
    requestHost: requestHostname(h.get("x-forwarded-host"), h.get("host")),
    tenantSlugs: listIndexableSlugs(),
  });
}
