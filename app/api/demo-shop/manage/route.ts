import { NextResponse, type NextRequest } from "next/server";
import { cancelBooking, confirmBooking, previewReminder, rescheduleBooking } from "@/lib/demo-shop/service";
import { appointmentTypeOf, whenText, type BookingLocale } from "@/lib/demo-shop/reminders";
import { allowRequest, clientIp } from "@/lib/rate-limit";

/**
 * Actions from the manage link we text: confirm, cancel, move, or send a reminder preview.
 * The token in the link is the only credential, so guesses are rate limited by address.
 */
export async function POST(req: NextRequest) {
  if (!allowRequest(`demo-manage:${clientIp(req.headers)}`, 30, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const token = typeof body.token === "string" ? body.token : "";
  const action = body.action;

  try {
    const result =
      action === "confirm" ? await confirmBooking(token)
      : action === "cancel" ? await cancelBooking(token)
      : action === "reschedule" && typeof body.start === "string" && !Number.isNaN(new Date(body.start).getTime())
        ? await rescheduleBooking(token, body.start)
      : action === "preview" && (body.kind === "7d" || body.kind === "3d" || body.kind === "1d")
        ? await previewReminder(token, body.kind)
      : null;
    if (!result) return NextResponse.json({ error: "bad_request" }, { status: 400 });
    if ("error" in result) {
      const status = result.error === "not_found" ? 404 : result.error === "limit" ? 429 : 409;
      return NextResponse.json({ error: result.error }, { status });
    }
    const locale: BookingLocale =
      appointmentTypeOf(result.booking.appointment_type) === "appt_30" && (result.booking.locale === "fr" || result.booking.locale === "es")
        ? result.booking.locale
        : "en";
    return NextResponse.json({
      status: result.booking.status,
      startsAt: result.booking.starts_at,
      when: whenText(new Date(result.booking.starts_at), undefined, locale),
      previewsSent: result.booking.previews_sent,
      texted: "texted" in result ? result.texted : undefined,
    });
  } catch (err) {
    console.error("[demo-shop] manage failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
