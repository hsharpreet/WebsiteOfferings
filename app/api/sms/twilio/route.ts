import { NextResponse, type NextRequest } from "next/server";
import { handleInboundText, validTwilioSignature } from "@/lib/twilio-inbound";

/**
 * Twilio "A message comes in" webhook for the Bookfront toll-free number (WEB-012).
 * Set in the Twilio console to POST https://bookfront.ca/api/sms/twilio
 * Every request must carry a valid X-Twilio-Signature (HMAC with TWILIO_AUTH_TOKEN) or it gets 403.
 * Answers with empty TwiML (no auto reply) unless we are meant to answer a keyword ourselves.
 */
const xml = (inner: string) =>
  new NextResponse(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, { status: 200, headers: { "Content-Type": "text/xml" } });
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function POST(req: NextRequest) {
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!token) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const params: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(await req.text())) params[k] = v;
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
  const url = process.env.TWILIO_INBOUND_URL || `${appUrl}/api/sms/twilio`;
  if (!validTwilioSignature(token, url, params, req.headers.get("x-twilio-signature"))) {
    return NextResponse.json({ error: "bad_signature" }, { status: 403 });
  }
  const from = params.From ?? "";
  const body = params.Body ?? "";
  if (!from || !body.trim()) return xml("");
  try {
    const { reply } = await handleInboundText(from, body, params.MessageSid);
    return xml(reply ? `<Message>${esc(reply)}</Message>` : "");
  } catch (err) {
    console.error("[sms-inbound] failed", err);
    return xml("");
  }
}
