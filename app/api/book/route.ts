import { NextResponse, type NextRequest } from "next/server";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { bookingOpen } from "@/lib/booking/open";
import { saveBooking } from "@/lib/booking/save";
import { claimShopBooking, createBookingSender } from "@/lib/booking/sms-cap";
import { getSmsStore } from "@/lib/booking/sms-store";
import { sendBookingText } from "@/lib/booking/texts";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { getBookingSite, getBookingSiteOrBase } from "@/lib/booking/settings-store";
import { getSite } from "@/lib/site/get-site";

/**
 * POST /api/book (WEB-089 step 2b + step 5 text hook). Off unless BOOKING_SAVE_ENABLED=true;
 * while off it answers 503 "disabled" and the page keeps its "opens soon" notice. Saves to the
 * `bookings` table (migration 0013); a production build without Supabase env also answers 503.
 * Only shops that have booking switched on are saved (`bookingOpen`); others also get "disabled".
 * Each shop takes at most 20 new bookings an hour; over that is a 429.
 * Confirmation texts stay disabled while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`.
 */
export async function POST(req: NextRequest) {
  if (!bookingRepoAvailable()) return NextResponse.json({ error: "disabled" }, { status: 503 });
  if (!allowRequest(`book:${clientIp(req.headers)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  // A hidden field people never see; scripts that fill every field are dropped quietly.
  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true });

  const shop = typeof body.slug === "string" ? await getSite(body.slug.trim().slice(0, 80)) : null;
  if (shop && !bookingOpen(shop, req.headers.get("host") ?? req.nextUrl.host)) {
    return NextResponse.json({ error: "disabled" }, { status: 503 });
  }

  // Per-phone limit, so one number cannot be used to fill a shop's calendar.
  const digits = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
  if (digits && !allowRequest(`book-phone:${digits}`, 3, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  try {
    const result = await saveBooking({ repo: getBookingRepo(), getSite: getBookingSite, claimNewBooking: claimShopBooking }, body);
    if (result.ok) {
      const b = result.booking;
      if (!result.duplicate) {
        const site = await getBookingSiteOrBase(b.slug);
        if (site) {
          const serviceName = site.services.find((s) => s.id === b.serviceId)?.name ?? "Appointment";
          await sendBookingText(
            { sender: createBookingSender(), smsStore: getSmsStore() },
            { booking: b, kind: "confirmation", shopName: site.name, serviceName, timeZone: site.timezone },
          );
        }
      }
      // Only what the page needs: never the phone, email or consent back.
      return NextResponse.json({ token: b.token, date: b.date, startMinutes: b.startMin, duplicate: result.duplicate });
    }
    if (result.error === "invalid") return NextResponse.json({ error: "invalid", fields: result.fields }, { status: 400 });
    if (result.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (result.error === "too_many") return NextResponse.json({ error: "too_many" }, { status: 429 });
    return NextResponse.json({ error: "slot_taken" }, { status: 409 });
  } catch (err) {
    console.error("[book] save failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
