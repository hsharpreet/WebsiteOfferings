import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { readLeadsDailyCount, readLeadsDailyPause } from "@/lib/leads/daily-pause";
import { findLeads, recheckWrongLabels, refreshLeads } from "@/lib/leads/run";

/**
 * Adds the day's new businesses to the call list. Called once a day by the server's crontab
 * with `Authorization: Bearer $CRON_SECRET`. City comes from LEADS_CITY; the size comes from
 * app_settings.leads_daily_count (set from the HQ dashboard), falling back to LEADS_DAILY (default 30).
 * `?refresh=N` instead checks again up to N businesses whose report is from an older version.
 * Both paths stop first when the /leads switch has paused the job (WEB-066). A missing
 * app_settings table is not a pause: the job runs as before the migration.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  try {
    const pause = await readLeadsDailyPause();
    if (pause.paused) return NextResponse.json({ paused: true, added: 0 });
  } catch (err) {
    console.error("[cron] leads pause check failed", err);
    return NextResponse.json({ error: "failed", detail: String((err as Error).message).slice(0, 200) }, { status: 500 });
  }
  // `?recheck=N&after=<id>` (WEB-073, one-off): checks again the leads labelled no website, broken or unreadable.
  const recheck = Number(req.nextUrl.searchParams.get("recheck"));
  if (recheck > 0) {
    try {
      return NextResponse.json(await recheckWrongLabels(recheck, req.nextUrl.searchParams.get("after") ?? ""));
    } catch (err) {
      console.error("[cron] leads recheck failed", err);
      return NextResponse.json({ error: "failed", detail: String((err as Error).message).slice(0, 200) }, { status: 500 });
    }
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
    return NextResponse.json(await findLeads({ city: process.env.LEADS_CITY || "Calgary, AB", type: "all", count: (await readLeadsDailyCount()).count }));
  } catch (err) {
    console.error("[cron] leads failed", err);
    return NextResponse.json({ error: "failed", detail: String((err as Error).message).slice(0, 200) }, { status: 500 });
  }
}
