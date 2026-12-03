import { connection, NextResponse, type NextRequest } from "next/server";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { readLeadsDailyPause } from "@/lib/leads/daily-pause";

/**
 * Read-only status endpoint for /leads callers (WEB-119, r100).
 * Flipping the weekday scraping switch is admin-only via POST /api/admin/daily (bf_admin cookie).
 * POST here is locked and always refuses to change the switch.
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 501, headers: noStore });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: noStore });
const authed = (req: NextRequest) => isLeadsCookieValid(req.cookies.get(LEADS_COOKIE)?.value);
const noStore = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest) {
  await connection();
  if (!leadsEnabled()) return off();
  if (!authed(req)) return denied();
  try {
    return NextResponse.json(await readLeadsDailyPause(), { headers: noStore });
  } catch (err) {
    console.error("[leads] daily read failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  await connection();
  if (!leadsEnabled()) return off();
  if (!authed(req)) return denied();
  return NextResponse.json(
    { error: "admin_only", message: "Only the owner can change this switch in the Admin portal." },
    { status: 403, headers: noStore },
  );
}
