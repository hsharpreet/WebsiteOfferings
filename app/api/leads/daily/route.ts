import { connection, NextResponse, type NextRequest } from "next/server";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { readLeadsDailyPause, setLeadsDailyPause } from "@/lib/leads/daily-pause";

/**
 * The pause switch on /leads. Same password cookie as the rest of the call list.
 * GET reads the flag. POST { paused: boolean } flips it.
 * A missing app_settings table returns available: false (the switch shows "unavailable").
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 501 });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401 });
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
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!leadsEnabled()) return off();
  if (!authed(req)) return denied();
  const body = (await req.json().catch(() => ({}))) as { paused?: unknown };
  if (typeof body.paused !== "boolean") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const state = await setLeadsDailyPause(body.paused);
    if (!state.available) return NextResponse.json(state, { status: 503, headers: noStore });
    return NextResponse.json(state, { headers: noStore });
  } catch (err) {
    console.error("[leads] daily write failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
