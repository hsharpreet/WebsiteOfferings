import { NextResponse, type NextRequest } from "next/server";
import { bookingSaveEnabled, createMemoryRepo, saveBooking, type BookingRepo } from "@/lib/booking/save";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { getSite } from "@/lib/site/get-site";

/**
 * POST /api/book (WEB-089 step 2b). Off unless BOOKING_SAVE_ENABLED=true; while off it answers 503
 * "disabled" and the page keeps its "opens soon" notice. The real database repository arrives in
 * step 4 (owner applies the migration); until then the flag must stay off in production, so the
 * stand-in below is an in-memory repo that only exists for a local or test run with the flag on.
 */
let devRepo: BookingRepo | null = null;
function repo(): BookingRepo {
  return (devRepo ??= createMemoryRepo());
}

export async function POST(req: NextRequest) {
  if (!bookingSaveEnabled()) return NextResponse.json({ error: "disabled" }, { status: 503 });
  // No real repository until step 4: a production build must never pretend to save into memory.
  if (process.env.NODE_ENV === "production") return NextResponse.json({ error: "disabled" }, { status: 503 });
  if (!allowRequest(`book:${clientIp(req.headers)}`, 10, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  // A hidden field people never see; scripts that fill every field are dropped quietly.
  if (typeof body.website === "string" && body.website !== "") return NextResponse.json({ ok: true });

  // Per-phone limit, so one number cannot be used to fill a shop's calendar.
  const digits = typeof body.phone === "string" ? body.phone.replace(/\D/g, "").slice(-10) : "";
  if (digits && !allowRequest(`book-phone:${digits}`, 3, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  try {
    const result = await saveBooking({ repo: repo(), getSite }, body);
    if (result.ok) {
      // Only what the page needs: never the phone, email or consent back.
      const b = result.booking;
      return NextResponse.json({ token: b.token, date: b.date, startMinutes: b.startMin, duplicate: result.duplicate });
    }
    if (result.error === "invalid") return NextResponse.json({ error: "invalid", fields: result.fields }, { status: 400 });
    if (result.error === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
    return NextResponse.json({ error: "slot_taken" }, { status: 409 });
  } catch (err) {
    console.error("[book] save failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
