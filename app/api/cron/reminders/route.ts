import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { runBookingReminders } from "@/lib/booking/reminders";
import { bookingSaveEnabled, getDevBookingRepo } from "@/lib/booking/save";
import { bookingTextsEnabled, createTwilioBookingSender, getDevSmsStore } from "@/lib/booking/texts";
import { runReminders } from "@/lib/demo-shop/service";
import { getSite } from "@/lib/site/get-site";

/**
 * Sends the reminder texts that are due. Called every five minutes by the server's crontab with
 * `Authorization: Bearer $CRON_SECRET`. Without the secret set, the route is off.
 * In-house booking reminders (WEB-089 step 5) stay off behind `BOOKING_TEXTS_ENABLED=1`,
 * `BOOKING_SAVE_ENABLED=true`, non-empty `BOOKING_SMS_NUMBER`, and non-production until step 4.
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
    const demo = await runReminders();
    if (bookingTextsEnabled() && bookingSaveEnabled() && process.env.NODE_ENV !== "production") {
      const booking = await runBookingReminders({
        repo: getDevBookingRepo(),
        smsStore: getDevSmsStore(),
        sender: createTwilioBookingSender(),
        getSite,
      });
      return NextResponse.json({ ...demo, booking });
    }
    return NextResponse.json(demo);
  } catch (err) {
    console.error("[cron] reminders failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
