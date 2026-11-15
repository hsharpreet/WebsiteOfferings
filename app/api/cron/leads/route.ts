import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { findLeads, refreshLeads } from "@/lib/leads/run";

/**
 * Adds the day's new businesses to the call list. Called once a day by the server's crontab
 * with `Authorization: Bearer $CRON_SECRET`. City and size come from LEADS_CITY and LEADS_DAILY.
 * `?refresh=N` instead checks again up to N businesses whose report is from an older version.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  const refresh = Number(req.nextUrl.searchParams.get("refresh"));
  if (refresh > 0) {
    try {
      return NextResponse.json(await refreshLeads(refresh));
    } catch (err) {
      console.error("[cron] leads refresh failed", err);
      return NextResponse.json({ error: "failed", detail: String((err as Error).message).slice(0, 200) }, { status: 500 });
    }
  }
  try {
    const count = Math.max(1, Math.min(50, Number(process.env.LEADS_DAILY) || 30));
    return NextResponse.json(await findLeads({ city: process.env.LEADS_CITY || "Calgary, AB", type: "all", count }));
  } catch (err) {
    console.error("[cron] leads failed", err);
    return NextResponse.json({ error: "failed", detail: String((err as Error).message).slice(0, 200) }, { status: 500 });
  }
}
