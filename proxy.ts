import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isIndexable } from "@/lib/seo";
import { HOME_LAYOUT_PATH, homeTextsLayout } from "@/lib/site/home-layout";
import { listAllSlugs, listIndexableSlugs } from "@/lib/site/get-site";
import { extractTenantSubdomain, requestHost, resolveHostRoute, rootDomainFromEnv } from "@/lib/site/host";

/**
 * 1. Hostname routing (WEB-085 step 11): `<slug>.bookfront.ca` -> `/s/<slug>` for known slugs;
 *    unknown subdomains get the normal Next.js 404. Apex `bookfront.ca` and reserved subdomains
 *    (`www`, `test`, `bookfront-test`) stay untouched.
 * 2. Search indexing (WEB-083 / WEB-085 step 7): non-live hosts (including `bookfront-test`,
 *    localhost, preview/demo subdomains, and unknown subdomains) get `X-Robots-Tag: noindex, nofollow`.
 *    Paid client subdomains flagged `indexable: true` omit the noindex header on live deploys.
 */
export function proxy(request: NextRequest) {
  const host = requestHost(request.headers.get("x-forwarded-host"), request.headers.get("host"));
  const rootDomain = rootDomainFromEnv();
  const knownSlugs = new Set(listAllSlugs());
  const route = resolveHostRoute({ host, pathname: request.nextUrl.pathname, knownSlugs, rootDomain });

  // Home layout (request H1): with HOME_TEXTS_LAYOUT=below|side, "/" shows that variant.
  const path = request.nextUrl.pathname;
  const layout = homeTextsLayout(process.env.HOME_TEXTS_LAYOUT);
  const hidden = path === HOME_LAYOUT_PATH || path.startsWith(`${HOME_LAYOUT_PATH}/`);

  let response: NextResponse;
  if (route.kind === "rewrite") {
    const url = request.nextUrl.clone();
    url.pathname = route.pathname;
    response = NextResponse.rewrite(url);
  } else if (route.kind === "not_found" || hidden) {
    const url = request.nextUrl.clone();
    url.pathname = "/not-found";
    url.search = "";
    response = NextResponse.rewrite(url);
  } else if (path === "/" && layout !== "off") {
    const url = request.nextUrl.clone();
    url.pathname = `${HOME_LAYOUT_PATH}/${layout}`;
    response = NextResponse.rewrite(url);
  } else {
    response = NextResponse.next();
  }

  const sub = extractTenantSubdomain(host, rootDomain);
  const indexableSubdomain = Boolean(sub && isIndexable() && listIndexableSlugs().includes(sub));
  if (!indexableSubdomain && !isIndexable({ requestHost: host })) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
  }

  const pathname = request.nextUrl.pathname;
  if (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname === "/api/admin" ||
    pathname.startsWith("/api/admin/") ||
    pathname === "/api/hq" ||
    pathname.startsWith("/api/hq/")
  ) {
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "no-store");
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
