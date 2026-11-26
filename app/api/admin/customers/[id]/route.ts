import { connection, NextResponse, type NextRequest } from "next/server";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { loadAdminCustomerDetail } from "@/lib/admin/data";

/**
 * Private admin customer-detail route behind /admin (WEB-081, Phase 1 view-only).
 * Returns the customer's timeline (order, onboarding, Stripe payments, texts sent, inbound replies, opt-outs)
 * and pre-filled refund calculator defaults. Strictly read-only.
 */
const off = () => NextResponse.json({ error: "not_configured" }, { status: 501 });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401 });
const authed = (req: NextRequest) => isLeadsCookieValid(req.cookies.get(LEADS_COOKIE)?.value);
const noStore = { "Cache-Control": "no-store" };

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await connection();
  if (!leadsEnabled()) return off();
  if (!authed(req)) return denied();

  const { id } = await context.params;
  try {
    const detail = await loadAdminCustomerDetail(id);
    if (!detail) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
    return NextResponse.json(detail, { headers: noStore });
  } catch (err) {
    console.error("[admin] customer detail failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500, headers: noStore });
  }
}
