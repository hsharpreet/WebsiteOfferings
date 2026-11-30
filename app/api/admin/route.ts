import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_COOKIE_OPTIONS,
  ADMIN_RESPONSE_HEADERS,
  adminCookieForPassword,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { loadAdminOverview } from "@/lib/admin/data";

/**
 * Private admin overview route behind /admin (WEB-081, Phase 1 view-only).
 * Protected by its own ADMIN_PASSWORD (>= 12 chars) and bf_admin HMAC cookie (8 h, SameSite=Strict).
 * Never falls back to LEADS_PASSWORD or bf_leads.
 * GET   -> { insights, customers, generatedAt } (read-only; no writes, no secrets)
 * POST  -> { action: "login", password } or { action: "logout" }
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 404, headers: ADMIN_RESPONSE_HEADERS });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: ADMIN_RESPONSE_HEADERS });
const authed = (req: NextRequest) => isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value);

export async function GET(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();
  try {
    const overview = await loadAdminOverview();
    return NextResponse.json(overview, { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] overview failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}

export async function POST(req: NextRequest) {
  await connection();
  if (!adminEnabled()) return off();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  if (body.action === "login") {
    if (!allowRequest(`admin-login:${clientIp(req.headers)}`, 6, 10 * 60 * 1000)) {
      return NextResponse.json({ error: "too_many" }, { status: 429, headers: ADMIN_RESPONSE_HEADERS });
    }
    const cookie = adminCookieForPassword(typeof body.password === "string" ? body.password : "");
    if (!cookie) return denied();
    const res = NextResponse.json({ ok: true }, { headers: ADMIN_RESPONSE_HEADERS });
    res.cookies.set(ADMIN_COOKIE, cookie, ADMIN_COOKIE_OPTIONS);
    return res;
  }

  if (body.action === "logout") {
    const res = NextResponse.json({ ok: true }, { headers: ADMIN_RESPONSE_HEADERS });
    res.cookies.set(ADMIN_COOKIE, "", { ...ADMIN_COOKIE_OPTIONS, maxAge: 0 });
    return res;
  }

  if (!authed(req)) return denied();
  return NextResponse.json({ error: "bad_request" }, { status: 400, headers: ADMIN_RESPONSE_HEADERS });
}
