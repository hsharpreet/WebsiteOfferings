import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { selfTestAndAlert } from "@/lib/booking/alerts";
import { reminderShopFromEnv }from "@/lib/booking/reminder-shop";
import { runBookingReminders } from "@/lib/booking/reminders";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { createBookingSender, pruneCapRows } from "@/lib/booking/sms-cap";
import { getSmsStore } from "@/lib/booking/sms-store";
import { bookingTextsEnabled } from "@/lib/booking/texts";
import { runReminders } from "@/lib/demo-shop/service";
import { getBookingSiteOrBase } from "@/lib/booking/settings-store";

/**
 * Sends the reminder texts that are due. Called every five minutes by the server's crontab with
 * `Authorization: Bearer $CRON_SECRET`. Without the secret set, the route is off.
 * In-house booking reminders (WEB-089 step 5) stay off behind `BOOKING_TEXTS_ENABLED=1`,
 * `BOOKING_SAVE_ENABLED=true` and non-empty `BOOKING_SMS_NUMBER`. `reminders_sent` on the booking
 * row stops a reminder being sent twice.
 * Client-shop reminders (WEB-085 step 18) use the same shop name and sender env var as the
 * Cal.com webhook. A shop with no sender is skipped and never falls back to Bookfront's 855.
 * Demo-shop reminders are unchanged.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const wanted = Buffer.from(`Bearer ${secret}`);
  if (given.length !== wanted.length || !timingSafeEqual(given, wanted)) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  // Housekeeping: a failure here must not stop the reminders.
  await pruneCapRows().catch((err) => console.error("[cron] cap cleanup failed", err));
  // Booking self-test every five minutes, so a fault is noticed without anyone asking.
  if (process.env.BOOKING_ALERTS_ENABLED === "1") {
    await selfTestAndAlert().catch(() => console.error("[cron] booking self-test failed"));
  }
  try {
    const demo = await runReminders();
    if (bookingTextsEnabled() && bookingRepoAvailable()) {
      const booking = await runBookingReminders({
        repo: getBookingRepo(),
        smsStore: getSmsStore(),
        sender: createBookingSender(),
        getSite: getBookingSiteOrBase,
        resolveShop: (site) => reminderShopFromEnv(site),
      });
      return NextResponse.json({ ...demo, booking });
    }
    return NextResponse.json(demo);
  } catch (err) {
    console.error("[cron] reminders failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
