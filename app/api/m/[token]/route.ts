import { NextResponse, type NextRequest } from "next/server";
import { cancelBooking, getManageView, moveBooking } from "@/lib/booking/manage";
import { bookingSaveEnabled, getDevBookingRepo } from "@/lib/booking/save";
import { createTwilioBookingSender, getDevSmsStore } from "@/lib/booking/texts";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { getSite } from "@/lib/site/get-site";

/**
 * `/api/m/[token]` (WEB-089 step 5): view availability, move (re-checked with `resolveSlot`),
 * or cancel an in-house booking. Uses the shared in-memory repository until step 4 supplies Postgres.
 * Flag-gated behind `BOOKING_SAVE_ENABLED=true` and stays 503 in production until step 4.
 * Outbound texts go through the Twilio booking sender, which stays disabled while
 * `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`.
 */

const NO_STORE = { "Cache-Control": "no-store" };

function isDisabled(): boolean {
  return !bookingSaveEnabled() || process.env.NODE_ENV === "production";
}

export async function GET(_req: NextRequest, context: { params: Promise<{ token: string }> }) {
  if (isDisabled()) return NextResponse.json({ error: "disabled" }, { status: 503, headers: NO_STORE });
  const { token } = await context.params;
  const view = await getManageView({ repo: getDevBookingRepo(), getSite }, token);
  if (!view) return NextResponse.json({ error: "not_found" }, { status: 404, headers: NO_STORE });
  return NextResponse.json(view, { headers: NO_STORE });
}

export async function POST(req: NextRequest, context: { params: Promise<{ token: string }> }) {
  if (isDisabled()) return NextResponse.json({ error: "disabled" }, { status: 503, headers: NO_STORE });
  if (!allowRequest(`manage:${clientIp(req.headers)}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400, headers: NO_STORE });
  }

  const { token } = await context.params;
  const deps = {
    repo: getDevBookingRepo(),
    smsStore: getDevSmsStore(),
    sender: createTwilioBookingSender(),
    getSite,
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
    const status = res.error === "not_found" ? 404 : res.error === "invalid" ? 400 : 409;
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
