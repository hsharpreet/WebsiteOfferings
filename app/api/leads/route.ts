import { NextResponse, type NextRequest } from "next/server";
import { dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { cookieForPassword, isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { findLeads, LEAD_TYPES, recheckLead } from "@/lib/leads/run";
import { LEAD_COLUMNS, LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/leads/types";
import { allowRequest, clientIp } from "@/lib/rate-limit";

/**
 * The private call list behind /leads. Every action needs the password cookie except "login".
 * GET            the list (add ?format=csv to download it)
 * POST login     { action: "login", password }
 * POST call      { action: "call", id }  logs a press of the Call button (click-to-call, WEB-042)
 * POST recheck  { action: "recheck", id }  checks that one business's website again (WEB-073)
 * POST find     { action: "find", city, type, count }  searches Google Places for new businesses
 * PATCH          { id, status?, notes?, followUp? }
 */

const off = () => NextResponse.json({ error: "not_configured" }, { status: 501 });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401 });
const authed = (req: NextRequest) => isLeadsCookieValid(req.cookies.get(LEADS_COOKIE)?.value);

function csvCell(v: unknown): string {
  const s = Array.isArray(v) ? v.join(" | ") : v == null ? "" : String(v);
  // A leading = + - @ would run as a formula when the file is opened in a spreadsheet.
  const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export async function GET(req: NextRequest) {
  if (!leadsEnabled() || !isDbConfigured()) return off();
  if (!authed(req)) return denied();
  const leads = await dbSelect<Lead>("call_list", `select=${LEAD_COLUMNS}&order=score.desc,created_at.desc&limit=2000`);
  if (req.nextUrl.searchParams.get("format") === "csv") {
    const cols: (keyof Lead)[] = ["name", "category", "phone", "address", "city", "website", "rating", "review_count", "site_summary", "site_platform", "site_year", "score", "opening_line", "pointers", "status", "notes", "follow_up", "last_called_at", "batch_date", "maps_url"];
    const lines = [
      ["#", ...cols, "offer", "offer_why", "ai_impression"].join(","),
      ...leads.map((l, i) => [i + 1, ...cols.map((c) => csvCell(l[c])), csvCell(l.site_report?.offer), csvCell(l.site_report?.offerWhy), csvCell(l.site_report?.ai?.impression)].join(",")),
    ];
    return new NextResponse(lines.join("\n"), {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="bookfront-leads.csv"', "Cache-Control": "no-store" },
    });
  }
  return NextResponse.json({ leads, types: Object.keys(LEAD_TYPES), defaultCity: process.env.LEADS_CITY || "Calgary, AB" }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: NextRequest) {
  if (!leadsEnabled() || !isDbConfigured()) return off();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  if (body.action === "login") {
    if (!allowRequest(`leads-login:${clientIp(req.headers)}`, 6, 10 * 60 * 1000)) return NextResponse.json({ error: "too_many" }, { status: 429 });
    const cookie = cookieForPassword(typeof body.password === "string" ? body.password : "");
    if (!cookie) return denied();
    const res = NextResponse.json({ ok: true });
    res.cookies.set(LEADS_COOKIE, cookie, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
    return res;
  }

  if (!authed(req)) return denied();

  if (body.action === "call") {
    // The Call button was pressed: note the attempt (the softphone itself opens from the tel: link).
    const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : "";
    if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    const rows = await dbSelect<Pick<Lead, "id" | "phone" | "status">>("call_list", `id=eq.${id}&select=id,phone,status`);
    const lead = rows[0];
    if (!lead) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (lead.status === "do_not_call" || !lead.phone) return NextResponse.json({ error: "no_call" }, { status: 409 });
    await dbInsert("call_attempts", { lead_id: lead.id, phone: lead.phone });
    const updated = await dbUpdate<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`, { last_called_at: new Date().toISOString(), updated_at: new Date().toISOString() });
    return NextResponse.json({ lead: updated[0] });
  }

  if (body.action === "recheck") {
    // "Re-check site" on a lead card: runs the website check again (one Claude call at most) for this one business.
    const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : "";
    if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    if (!allowRequest("leads-recheck", 60, 60 * 60 * 1000)) return NextResponse.json({ error: "too_many" }, { status: 429 });
    try {
      const lead = await recheckLead(id);
      return lead ? NextResponse.json({ lead }) : NextResponse.json({ error: "not_found" }, { status: 404 });
    } catch (err) {
      console.error("[leads] recheck failed", err);
      return NextResponse.json({ error: "recheck_failed" }, { status: 502 });
    }
  }

  if (body.action === "find") {
    if (!allowRequest("leads-find", 6, 60 * 60 * 1000)) return NextResponse.json({ error: "too_many" }, { status: 429 });
    const city = typeof body.city === "string" && body.city.trim().length >= 2 ? body.city : process.env.LEADS_CITY || "Calgary, AB";
    const type = typeof body.type === "string" ? body.type : "all";
    const count = Number(body.count) || 20;
    try {
      return NextResponse.json(await findLeads({ city, type, count }));
    } catch (err) {
      console.error("[leads] find failed", err);
      return NextResponse.json({ error: "find_failed", detail: String((err as Error).message).slice(0, 200) }, { status: 502 });
    }
  }
  return NextResponse.json({ error: "bad_request" }, { status: 400 });
}

export async function PATCH(req: NextRequest) {
  if (!leadsEnabled() || !isDbConfigured()) return off();
  if (!authed(req)) return denied();
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : "";
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.status === "string" && (LEAD_STATUSES as readonly string[]).includes(body.status)) {
    patch.status = body.status as LeadStatus;
    if (body.status !== "new") patch.last_called_at = new Date().toISOString();
  }
  if (typeof body.notes === "string") patch.notes = body.notes.slice(0, 4000);
  if (body.followUp === null || body.followUp === "") patch.follow_up = null;
  else if (typeof body.followUp === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.followUp)) patch.follow_up = body.followUp;

  const rows = await dbUpdate<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`, patch);
  if (rows.length === 0) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ lead: rows[0] });
}
