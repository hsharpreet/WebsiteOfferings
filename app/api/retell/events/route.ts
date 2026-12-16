import { NextResponse, type NextRequest } from "next/server";
import { handleCallEnded, handleInboundCall } from "@/lib/ai-concurrency/handle";
import { parseRetellEvent, verifyRetellSignature, type ParsedEvent } from "@/lib/ai-concurrency/logic";
import { fallbackApplier, getLedger } from "@/lib/ai-concurrency/server";
import { handleCallback } from "@/lib/callback/handle";

/**
 * Retell call events (account or agent webhook). call_started counts a call the inbound
 * webhook did not see. call_ended frees the slot. https://bookfront.ca/api/retell/events
 * A failure returns 500 so Retell retries. Does not edit the saved agent.
 */

export async function POST(req: NextRequest) {
  const key = process.env.RETELL_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 501 });
  const raw = await req.text();
  const signature = req.headers.get("x-retell-signature") ?? "";
  if (!verifyRetellSignature(raw, key, signature)) {
    return NextResponse.json({ error: "unauthorised" }, { status: 401 });
  }
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const parsed = parseRetellEvent(payload);
  if (parsed.kind === "ignore") return new NextResponse(null, { status: 204 });
  const response = await handleSlots(parsed);
  // WEB-132 demo, off unless CALLBACK_DEMO_ENABLED=1. After the slot work, and it never throws.
  if (parsed.kind === "ended") await handleCallback(payload);
  return response;
}

async function handleSlots(parsed: Exclude<ParsedEvent, { kind: "ignore" }>) {
  try {
    const ledger = getLedger();
    const applyFallback = fallbackApplier();
    if (parsed.kind === "ended") {
      await handleCallEnded({ callId: parsed.callId, ledger, applyFallback });
    } else {
      await handleInboundCall({ call: parsed.call, ledger, applyFallback });
    }
    return new NextResponse(null, { status: 204 });
  } catch (err) {
    console.error("[retell] event failed", parsed.kind, err);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
}
