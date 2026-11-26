import { connection, NextResponse, type NextRequest } from "next/server";
import { cookieForPassword, isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { loadAdminOverview } from "@/lib/admin/data";

/**
 * Private admin overview route behind /admin (WEB-081, Phase 1 view-only).
 * Reuses the exact same owner password cookie (LEADS_PASSWORD / bf_leads) as /leads.
 * GET   -> { insights, customers, generatedAt } (read-only; no writes, no secrets)
 * POST  -> { action: "login", password } or { action: "logout" }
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
    const overview = await loadAdminOverview();
    return NextResponse.json(overview, { headers: noStore });
  } catch (err) {
    console.error("[admin] overview failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: noStore });
  }
}

export async function POST(req: NextRequest) {
  if (!leadsEnabled()) return off();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  if (body.action === "login") {
    if (!allowRequest(`admin-login:${clientIp(req.headers)}`, 6, 10 * 60 * 1000)) {
      return NextResponse.json({ error: "too_many" }, { status: 429, headers: noStore });
    }
    const cookie = cookieForPassword(typeof body.password === "string" ? body.password : "");
    if (!cookie) return denied();
    const res = NextResponse.json({ ok: true }, { headers: noStore });
    res.cookies.set(LEADS_COOKIE, cookie, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
    return res;
  }

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true }, { headers: noStore });
    res.cookies.set(LEADS_COOKIE, "", {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  return NextResponse.json({ error: "bad_request" }, { status: 400, headers: noStore });
}
