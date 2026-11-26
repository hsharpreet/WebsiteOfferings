import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isIndexable, requestHostname } from "@/lib/seo";

/**
 * The test site (and any host that is not bookfront.ca) must not compete in Google.
 * HTML for public pages is prerendered as indexable; this header is the request-time noindex.
 * robots.txt and sitemap.xml apply the same rule in their own handlers.
 */
export function proxy(request: NextRequest) {
  const host = requestHostname(request.headers.get("x-forwarded-host"), request.headers.get("host"));
  if (isIndexable({ requestHost: host })) return NextResponse.next();
  const response = NextResponse.next();
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
};
