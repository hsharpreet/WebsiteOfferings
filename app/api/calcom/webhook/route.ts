import { NextResponse, type NextRequest } from "next/server";
import { parseCalWebhook, processCalWebhook, verifyCalSignature } from "@/lib/calcom-text";
import { liveCalDeps } from "@/lib/calcom-text-server";

/**
 * Cal.com webhook (BOOKING_CREATED / RESCHEDULED / CANCELLED) -> a text from Bookfront's Twilio number.
 * https://bookfront.ca/api/calcom/webhook. Signed with CALCOM_WEBHOOK_SECRET (X-Cal-Signature-256).
 * Only Bookfront's own call event types (CALCOM_EVENT_SLUGS) get a text. Never returns the secret.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.CALCOM_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const raw = await req.text();
  if (!verifyCalSignature(raw, secret, req.headers.get("x-cal-signature-256"))) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const parsed = parseCalWebhook(body);
  if (parsed.kind === "ignore") return NextResponse.json({ ok: true, ignored: parsed.reason });
  try {
    const outcome = await processCalWebhook(parsed.job, liveCalDeps());
    return NextResponse.json({ ok: true, outcome });
  } catch (err) {
    console.error("[calcom] webhook failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
