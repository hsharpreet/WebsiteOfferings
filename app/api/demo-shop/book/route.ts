import { NextResponse, type NextRequest } from "next/server";
import { isDbConfigured } from "@/lib/db";
import { createBooking } from "@/lib/demo-shop/service";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { normalisePhone } from "@/lib/sms";

/**
 * Books a call in the demo shop. Public, so it validates everything, accepts Canadian and US
 * numbers only, and is rate limited by address here and by phone number in the service.
 * A text is sent only when the person ticked the consent box.
 */
export async function POST(req: NextRequest) {
  if (!isDbConfigured()) return NextResponse.json({ error: "unavailable" }, { status: 503 });
  if (!allowRequest(`demo-book:${clientIp(req.headers)}`, 5, 60 * 60 * 1000)) {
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

  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().slice(0, 200) : "";
  const phone = typeof body.phone === "string" ? normalisePhone(body.phone) : null;
  const start = typeof body.start === "string" ? new Date(body.start) : null;

  const fields: string[] = [];
  if (name.length < 2 || /https?:|www\./i.test(name)) fields.push("name");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.push("email");
  if (!phone) fields.push("phone");
  if (!start || Number.isNaN(start.getTime())) fields.push("start");
  if (fields.length > 0 || !phone || !start) return NextResponse.json({ error: "invalid", fields }, { status: 400 });

  try {
    const appointmentType = body.appointmentType === "appt_30" ? "appt_30" : "call_15";
    const locale = body.locale === "fr" || body.locale === "es" ? body.locale : "en";
    const result = await createBooking({
      name,
      email,
      phone,
      smsConsent: body.smsConsent === true,
      startIso: start.toISOString(),
      appointmentType,
      locale,
    });
    if ("error" in result) {
      const status = result.error === "slot_taken" ? 409 : result.error === "too_many" ? 429 : 503;
      return NextResponse.json({ error: result.error }, { status });
    }
    return NextResponse.json({ token: result.booking.token, texted: result.texted });
  } catch (err) {
    console.error("[demo-shop] book failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
