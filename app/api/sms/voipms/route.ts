import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { handleInbound } from "@/lib/demo-shop/inbound";

/**
 * VoIP.ms "SMS URL callback": called for every text sent to our number. Set it in the portal to
 *   https://bookfront.ca/api/sms/voipms?secret=<VOIPMS_CALLBACK_SECRET>&from={FROM}&to={TO}&message={MESSAGE}&id={ID}
 * Without VOIPMS_CALLBACK_SECRET set, the route is off.
 * No `dynamic = "force-dynamic"`: cacheComponents rejects that export. The handler reads the
 * request, so the response is not cached.
 */

function sameSecret(given: string, wanted: string): boolean {
  const a = Buffer.from(given);
  const b = Buffer.from(wanted);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handle(req: NextRequest) {
  const secret = process.env.VOIPMS_CALLBACK_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const q = req.nextUrl.searchParams;
  if (!sameSecret(q.get("secret") ?? "", secret)) return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  const from = q.get("from") ?? "";
  const message = q.get("message") ?? "";
  if (!from || !message) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    await handleInbound(from, message);
    // VoIP.ms expects the word "ok" back; anything else makes it retry.
    return new NextResponse("ok", { status: 200 });
  } catch (err) {
    console.error("[sms] inbound failed", err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}

export const GET = handle;
export const POST = handle;
