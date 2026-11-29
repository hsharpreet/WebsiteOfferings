import type { FallbackChange } from "@/lib/ai-concurrency/fallback";
import {
  businessRetellNumber,
  toInboundResponse,
  withShopName,
  type AiShopMatch,
  type ClaimResult,
  type InboundCall,
  type InboundResponse,
  type ReleaseResult,
} from "@/lib/ai-concurrency/logic";

export type Ledger = {
  claim(input: { retellNumber: string; callId: string; fromNumber: string; agentId: string | null; nowMs?: number }): Promise<ClaimResult>;
  release(callId: string, nowMs?: number): Promise<ReleaseResult | null>;
  /** Shop for this Retell number. Phone only: an unknown number stays unknown. */
  findShop?(retellNumber: string): Promise<AiShopMatch | null>;
};

export type HandledCall = {
  result: ClaimResult;
  body: InboundResponse;
};

async function syncCap(result: { atCap?: boolean; belowCap?: boolean; shopPhone: string | null; retellPhone: string | null }, applyFallback?: (change: FallbackChange) => Promise<void>, turningOn?: boolean): Promise<void> {
  if (!applyFallback || !result.shopPhone || !result.retellPhone) return;
  const enabled = turningOn ?? false;
  try {
    await applyFallback({ retellPhone: result.retellPhone, shopPhone: result.shopPhone, enabled });
  } catch (err) {
    if (!enabled) throw err;
    console.error("[retell] could not turn on number fallback", err);
  }
}

export async function handleInboundCall(input: {
  call: InboundCall;
  ledger: Ledger;
  nowMs?: number;
  applyFallback?: (change: FallbackChange) => Promise<void>;
}): Promise<HandledCall> {
  const result = await input.ledger.claim({
    retellNumber: businessRetellNumber(input.call),
    callId: input.call.callId,
    fromNumber: input.call.fromNumber,
    agentId: input.call.agentId,
    nowMs: input.nowMs,
  });
  if (result.atCap) await syncCap(result, input.applyFallback, true);
  let body = toInboundResponse(result);
  // Unknown numbers (passthrough, including Bookfront's own line) skip the lookup so their body stays empty.
  if (result.action !== "passthrough" && input.ledger.findShop) {
    try {
      const shop = await input.ledger.findShop(businessRetellNumber(input.call));
      body = withShopName(body, shop);
    } catch (err) {
      console.error("[retell] shop lookup failed", err);
    }
  }
  return { result, body };
}

export async function handleCallEnded(input: {
  callId: string;
  ledger: Ledger;
  nowMs?: number;
  applyFallback?: (change: FallbackChange) => Promise<void>;
}): Promise<ReleaseResult | null> {
  const released = await input.ledger.release(input.callId, input.nowMs);
  if (released?.belowCap) await syncCap(released, input.applyFallback, false);
  return released;
}
