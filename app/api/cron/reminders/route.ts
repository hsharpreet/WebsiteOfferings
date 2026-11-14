import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { runReminders } from "@/lib/demo-shop/service";

/**
 * Sends the reminder texts that are due. Called every five minutes by the server's crontab with
 * `Authorization: Bearer $CRON_SECRET`. Without the secret set, the route is off.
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
    return NextResponse.json(await runReminders());
  } catch (err) {
    console.error("[cron] reminders failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
