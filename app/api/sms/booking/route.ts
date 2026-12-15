import { NextResponse, type NextRequest } from "next/server";
import { handleBookingInbound } from "@/lib/booking/inbound";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { getSmsStore, smsStoreAvailable } from "@/lib/booking/sms-store";
import { bookingTextsEnabled } from "@/lib/booking/texts";
import { getBookingSiteOrBase } from "@/lib/booking/settings-store";
import { validTwilioSignature } from "@/lib/twilio-inbound";

/**
 * Inbound Twilio webhook for the shared booking-texts toll-free number (WEB-089 step 5).
 * Separate from `/api/sms/twilio` (which belongs exclusively to the live 855 sign-up number).
 *
 * Flag-gated: returns 503 "disabled" while `BOOKING_SMS_NUMBER` is empty or `BOOKING_TEXTS_ENABLED !== "1"`.
 * In production it also needs the database (STOP/START store, migration 0015, and the bookings
 * repository), else 503. A failed read or write answers 503 too, so Twilio logs it.
 * Every enabled request must carry a valid `X-Twilio-Signature` HMAC signed with `TWILIO_AUTH_TOKEN`.
 */
const xml = (inner: string) =>
  new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, {
    status: 200,
    headers: { "Content-Type": "text/xml", "Cache-Control": "no-store" },
  });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: NextRequest) {
  // Optional test override for the number comes strictly from env/code; default BOOKING_SMS_NUMBER is empty -> off.
  const production = process.env.NODE_ENV === "production";
  if (!bookingTextsEnabled() || !smsStoreAvailable() || (production && !bookingRepoAvailable())) {
    return NextResponse.json({ error: "disabled" }, { status: 503 });
  }

  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!token) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(await req.text())) params[k] = v;

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
  const url = process.env.BOOKING_SMS_INBOUND_URL || `${appUrl}/api/sms/booking`;
  if (!validTwilioSignature(token, url, params, req.headers.get("x-twilio-signature"))) {
    return NextResponse.json({ error: "bad_signature" }, { status: 403 });
  }

  const from = params.From ?? "";
  const body = params.Body ?? "";
  if (!from || !body.trim()) return xml("");

  try {
    const outcome = await handleBookingInbound(
      {
        repo: getBookingRepo(),
        smsStore: getSmsStore(),
        getSite: getBookingSiteOrBase,
        appUrl,
      },
      { from, body, to: params.To },
    );
    return xml(outcome.reply ? `<Message>${esc(outcome.reply)}</Message>` : "");
  } catch (err) {
    console.error("[booking-sms-inbound] failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
