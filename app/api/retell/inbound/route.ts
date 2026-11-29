import { NextResponse, type NextRequest } from "next/server";
import { handleInboundCall } from "@/lib/ai-concurrency/handle";
import { chatInboundBody, isChatInbound, parseChatToNumber, parseInbound, verifyRetellSignature } from "@/lib/ai-concurrency/logic";
import { fallbackApplier, getLedger } from "@/lib/ai-concurrency/server";

/**
 * Retell inbound webhook (per phone number, not the agent).
 * https://bookfront.ca/api/retell/inbound
 * Decides before the call is connected: accept, forward to the shop phone, or play the hold line.
 * A database error fails open (empty call_inbound) so a blip does not drop the caller.
 * No `dynamic` export: cacheComponents rejects force-dynamic, and POST is not cached.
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
  if (isChatInbound(payload)) {
    // Texts do not take a call slot. Unknown number keeps the empty body.
    const to = parseChatToNumber(payload);
    if (!to) return NextResponse.json({ chat_inbound: {} });
    try {
      const shop = (await getLedger().findShop?.(to)) ?? null;
      return NextResponse.json(chatInboundBody(shop));
    } catch (err) {
      console.error("[retell] chat shop lookup failed", err);
      return NextResponse.json({ chat_inbound: {} });
    }
  }
  const call = parseInbound(payload);
  if (!call) return NextResponse.json({ call_inbound: {} });
  try {
    const handled = await handleInboundCall({ call, ledger: getLedger(), applyFallback: fallbackApplier() });
    return NextResponse.json(handled.body);
  } catch (err) {
    console.error("[retell] inbound failed open", call.callId, err);
    return NextResponse.json({ call_inbound: {} });
  }
}
