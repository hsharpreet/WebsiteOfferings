import { NextResponse, type NextRequest } from "next/server";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { appBase, resolveShortLink } from "@/lib/short-links";

/**
 * bookfront.ca/b/<code>: sends the visitor to the full link. Never cached (links expire, clicks
 * are counted). No `dynamic = "force-dynamic"`: cacheComponents rejects that export. Each response
 * sets Cache-Control: no-store, and the handler reads the request.
 */
export async function GET(req: NextRequest, ctx: { params: Promise<{ code: string }> }) {
  const noStore = { "Cache-Control": "no-store" };
  if (!allowRequest(`short:${clientIp(req.headers)}`, 60, 10 * 60 * 1000)) {
    return new NextResponse("Too many requests", { status: 429, headers: noStore });
  }
  const { code } = await ctx.params;
  const target = await resolveShortLink(code.toLowerCase()).catch(() => null);
  // Only ever redirect to our own site, whatever is stored. (req.url is the internal address behind the proxy.)
  const site = new URL(appBase());
  if (!target || new URL(target).host !== site.host) {
    return NextResponse.redirect(new URL("/demo-shop?expired=1", site), { status: 302, headers: noStore });
  }
  return NextResponse.redirect(target, { status: 302, headers: noStore });
}
