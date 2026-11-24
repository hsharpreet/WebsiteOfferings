import { NextResponse, type NextRequest } from "next/server";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { allowRequest, clientIp } from "@/lib/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\r\u0000]/g, "").trim().slice(0, max) : "");
const oneLine = (s: string) => s.replace(/\s+/g, " ");

/**
 * The Contact us form on /about. Emails the message to us (hello@bookfront.ca by default) through
 * the same Resend helper the sign-up emails use. Spam: a hidden `website` field (bots fill it, we
 * pretend success) plus a per-address rate limit.
 */
export async function POST(req: NextRequest) {
  if (!allowRequest(`contact:${clientIp(req.headers)}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }
  const raw = await req.text();
  if (raw.length > 10_000) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  // Honeypot: a person never sees this field. Say "ok" so the bot learns nothing.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const name = clean(body.name, 120);
  const reach = clean(body.reach, 200);
  const topic = clean(body.topic, 80);
  const message = clean(body.message, 4000);
  if (!name || !message) return NextResponse.json({ error: "incomplete" }, { status: 400 });

  const replyTo = EMAIL_RE.test(reach) ? reach : undefined;
  const sent = await sendEmail({
    to: notifyRecipients(),
    subject: oneLine(`Contact form: ${topic || "Message"} — ${name}`).slice(0, 200),
    text: [message, "", `From: ${name}`, `Email or phone: ${reach || "(not given)"}`, `Topic: ${topic || "(none)"}`].join("\n"),
    replyTo,
  });
  if (!sent) {
    console.error("[contact] message not delivered");
    return NextResponse.json({ error: "not_sent" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
