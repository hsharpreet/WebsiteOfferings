import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_RESPONSE_HEADERS,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";
import { leadsTextInfoEnabled } from "@/lib/leads/text-info";
import {
  LEADS_TEXT_INFO_ACTOR,
  readLeadsTextInfoSwitch,
  setLeadsTextInfoSwitch,
} from "@/lib/leads/text-info-switch";

/**
 * Admin-scoped route for the /leads "Text them the info" On/Off switch (WEB-119, r100).
 * Stored in app_settings.leads_text_info_on (default Off).
 * Requires bf_admin cookie; bf_leads is rejected with 401.
 * Cannot be turned on when LEADS_TEXT_INFO_ENABLED != "1" on the server (409 locked_off_on_server).
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 404, headers: ADMIN_RESPONSE_HEADERS });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: ADMIN_RESPONSE_HEADERS });
const authed = (req: NextRequest) => isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value);

export async function GET(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();
  try {
    return NextResponse.json(await readLeadsTextInfoSwitch(), { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] text-info switch read failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();
  const body = (await req.json().catch(() => ({}))) as { enabled?: unknown };
  if (typeof body.enabled !== "boolean") {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: ADMIN_RESPONSE_HEADERS });
  }
  try {
    if (!leadsTextInfoEnabled()) {
      const current = await readLeadsTextInfoSwitch();
      return NextResponse.json(
        { error: "locked_off_on_server", ...current },
        { status: 409, headers: ADMIN_RESPONSE_HEADERS },
      );
    }
    const state = await setLeadsTextInfoSwitch(body.enabled, LEADS_TEXT_INFO_ACTOR);
    if (!state.available) {
      return NextResponse.json(state, { status: 503, headers: ADMIN_RESPONSE_HEADERS });
    }
    return NextResponse.json(state, { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] text-info switch write failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}
