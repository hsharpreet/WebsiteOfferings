import { NextResponse, type NextRequest } from "next/server";
import { cancelBooking, getManageView, moveBooking } from "@/lib/booking/manage";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { createBookingSender } from "@/lib/booking/sms-cap";
import { getSmsStore } from "@/lib/booking/sms-store";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { getBookingSite } from "@/lib/booking/settings-store";

/**
 * `/api/m/[token]` (WEB-089 step 5): view availability, move (re-checked with `resolveSlot`),
 * or cancel an in-house booking.
 * Flag-gated behind `BOOKING_SAVE_ENABLED=true`; a production build without Supabase env is also 503.
 * Outbound texts go through the Twilio booking sender, which stays disabled while
 * `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`.
 */

const NO_STORE = { "Cache-Control": "no-store" };

export async function GET(req: NextRequest, context: { params: Promise<{ token: string }> }) {
  if (!bookingRepoAvailable()) return NextResponse.json({ error: "disabled" }, { status: 503, headers: NO_STORE });
  // Its own count, so looking at a booking never uses up the tries for moving it.
  if (!allowRequest(`manage-view:${clientIp(req.headers)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429, headers: NO_STORE });
  }
  const { token } = await context.params;
  const view = await getManageView({ repo: getBookingRepo(), getSite: getBookingSite }, token);
  if (!view) return NextResponse.json({ error: "not_found" }, { status: 404, headers: NO_STORE });
  return NextResponse.json(view, { headers: NO_STORE });
}

export async function POST(req: NextRequest, context: { params: Promise<{ token: string }> }) {
  if (!bookingRepoAvailable()) return NextResponse.json({ error: "disabled" }, { status: 503, headers: NO_STORE });
  if (!allowRequest(`manage:${clientIp(req.headers)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }

  const { token } = await context.params;
  const deps = {
    repo: getBookingRepo(),
    smsStore: getSmsStore(),
    sender: createBookingSender(),
    getSite: getBookingSite,
  };

  const action = typeof body.action === "string" ? body.action : "";
  if (action === "move") {
    const res = await moveBooking(deps, {
      token,
      date: typeof body.date === "string" ? body.date : "",
      startMinutes: typeof body.startMinutes === "number" ? body.startMinutes : -1,
      staffId: typeof body.staffId === "string" ? body.staffId : undefined,
    });
    if (res.ok) {
      return NextResponse.json(
        {
          ok: true,
          status: res.booking.status ?? "booked",
          date: res.booking.date,
          startMinutes: res.booking.startMin,
          staffName: res.staffName,
          when: res.when,
          texted: res.texted,
        },
        { headers: NO_STORE },
      );
    }
    const status =
      res.error === "not_found" ? 404 : res.error === "invalid" ? 400 : res.error === "too_many" ? 429 : 409;
    return NextResponse.json({ error: res.error }, { status, headers: NO_STORE });
  }

  if (action === "cancel") {
    const res = await cancelBooking(deps, { token });
    if (res.ok) {
      return NextResponse.json(
        { ok: true, status: res.booking.status ?? "cancelled", alreadyCancelled: res.alreadyCancelled, texted: res.texted },
        { headers: NO_STORE },
      );
    }
    const status = res.error === "not_found" ? 404 : 409;
    return NextResponse.json({ error: res.error }, { status, headers: NO_STORE });
  }

  return NextResponse.json({ error: "invalid_action" }, { status: 400, headers: NO_STORE });
}
