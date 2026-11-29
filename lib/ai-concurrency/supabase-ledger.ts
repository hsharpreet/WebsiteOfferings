import { dbRpc, dbSelect, isDbConfigured } from "@/lib/db";
import { normalizeE164, type AiShopMatch, type ClaimResult, type ReleaseResult } from "@/lib/ai-concurrency/logic";

type ClaimJson = {
  action: ClaimResult["action"];
  forward_to: string | null;
  idempotent: boolean;
  line_id: string | null;
  live_accepts: number;
  max_concurrent: number;
  retell_phone: string | null;
  shop_phone: string | null;
  at_cap: boolean;
};

type ReleaseJson = {
  found?: boolean;
  line_id?: string | null;
  retell_phone?: string | null;
  shop_phone?: string | null;
  live_accepts?: number;
  max_concurrent?: number;
  below_cap?: boolean;
};

export function mapClaim(row: ClaimJson): ClaimResult {
  return {
    action: row.action,
    forwardTo: row.forward_to,
    idempotent: Boolean(row.idempotent),
    lineId: row.line_id,
    liveAccepts: row.live_accepts,
    maxConcurrent: row.max_concurrent,
    retellPhone: row.retell_phone,
    shopPhone: row.shop_phone,
    atCap: Boolean(row.at_cap),
  };
}

export function mapRelease(row: ReleaseJson): ReleaseResult | null {
  if (!row.found) return null;
  return {
    found: true,
    lineId: row.line_id ?? null,
    retellPhone: row.retell_phone ?? null,
    shopPhone: row.shop_phone ?? null,
    liveAccepts: row.live_accepts ?? 0,
    maxConcurrent: row.max_concurrent ?? 0,
    belowCap: Boolean(row.below_cap),
  };
}

/** Production ledger. Calls the SQL functions in migration 0008 with the service-role key. */
export const supabaseLedger = {
  async claim(input: { retellNumber: string; callId: string; fromNumber: string; agentId: string | null }): Promise<ClaimResult> {
    const row = await dbRpc<ClaimJson>("claim_ai_inbound", {
      p_retell_number: input.retellNumber,
      p_call_id: input.callId,
      p_from_number: input.fromNumber,
      p_agent_id: input.agentId,
    });
    return mapClaim(row);
  },
  async release(callId: string): Promise<ReleaseResult | null> {
    const row = await dbRpc<ReleaseJson>("release_ai_call", { p_call_id: callId });
    return mapRelease(row);
  },
  /** Reads `ai_lines` by the called number (migration 0008 columns). Unknown number → null. */
  async findShop(retellNumber: string): Promise<AiShopMatch | null> {
    const phone = normalizeE164(retellNumber);
    if (!phone || !isDbConfigured()) return null;
    const rows = await dbSelect<{
      business_name?: string;
      retell_phone_e164?: string;
      shop_phone_e164?: string | null;
      max_concurrent?: number;
    }>(
      "ai_lines",
      `retell_phone_e164=eq.${encodeURIComponent(phone)}&select=business_name,retell_phone_e164,shop_phone_e164,max_concurrent&limit=1`,
    );
    const row = rows[0];
    if (!row?.business_name || !row.retell_phone_e164) return null;
    return {
      businessName: row.business_name,
      retellPhone: row.retell_phone_e164,
      shopPhone: row.shop_phone_e164 ?? null,
      maxConcurrent: typeof row.max_concurrent === "number" ? row.max_concurrent : 2,
    };
  },
};
