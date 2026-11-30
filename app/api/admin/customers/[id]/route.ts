import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_RESPONSE_HEADERS,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";
import { loadAdminCustomerDetail } from "@/lib/admin/data";

/**
 * Private admin customer-detail route behind /admin (WEB-081, Phase 1 view-only).
 * Requires a valid bf_admin cookie (never accepts bf_leads). Strictly read-only.
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 404, headers: ADMIN_RESPONSE_HEADERS });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: ADMIN_RESPONSE_HEADERS });
const authed = (req: NextRequest) => isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value);

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await connection();
  if (!adminEnabled()) return off();
  if (!authed(req)) return denied();

  const { id } = await context.params;
  try {
    const detail = await loadAdminCustomerDetail(id);
    if (!detail) return NextResponse.json({ error: "not_found" }, { status: 404, headers: ADMIN_RESPONSE_HEADERS });
    return NextResponse.json(detail, { headers: ADMIN_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[admin] customer detail failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: ADMIN_RESPONSE_HEADERS });
  }
}
