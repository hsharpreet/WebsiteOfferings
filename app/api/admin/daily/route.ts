import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_RESPONSE_HEADERS,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";
import { readLeadsDailyPause, setLeadsDailyPause } from "@/lib/leads/daily-pause";

/**
 * Admin-scoped route for the shared weekday call-list pause switch on /admin.
 * Uses the same app_settings.leads_daily_paused row as /api/leads/daily, but requires
 * the bf_admin cookie so bf_admin never needs access to /api/leads/* and bf_leads
 * never opens /api/admin/*.
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 404, headers: ADMIN_RESPONSE_HEADERS });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: ADMIN_RESPONSE_HEADERS });
const authed = (req: NextRequest) => isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value);

export async function GET(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();
  try {
    return NextResponse.json(await readLeadsDailyPause(), { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] daily read failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();
  const body = (await req.json().catch(() => ({}))) as { paused?: unknown };
  if (typeof body.paused !== "boolean") {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: ADMIN_RESPONSE_HEADERS });
  }
  try {
    const state = await setLeadsDailyPause(body.paused, "admin portal");
    if (!state.available) return NextResponse.json(state, { status: 503, headers: ADMIN_RESPONSE_HEADERS });
    return NextResponse.json(state, { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] daily write failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}
