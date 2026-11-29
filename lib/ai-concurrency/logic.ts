import { createHmac, timingSafeEqual } from "node:crypto";

/** Retell's longest call is 2 hours. Ignore a row with no call_ended after this, so a missed webhook cannot block a shop all day. Keep the SQL interval in migration 0008 in step. */
export const STALE_HOURS = 3;
export const STALE_MS = STALE_HOURS * 60 * 60 * 1000;

/** Spoken when the business is at its cap and no shop phone is set. Canadian English. */
export const AI_HOLD_MESSAGE = "Please hold, or call back in a few minutes. All of our lines are busy.";

export type CallAction = "accept" | "forward" | "hold" | "passthrough";

export type InboundCall = {
  callId: string;
  toNumber: string;
  fromNumber: string;
  agentId: string | null;
  direction: "inbound" | "outbound";
};

export type ClaimResult = {
  action: CallAction;
  forwardTo: string | null;
  idempotent: boolean;
  lineId: string | null;
  liveAccepts: number;
  maxConcurrent: number;
  retellPhone: string | null;
  shopPhone: string | null;
  atCap: boolean;
};

export type ReleaseResult = {
  found: boolean;
  lineId: string | null;
  retellPhone: string | null;
  shopPhone: string | null;
  liveAccepts: number;
  maxConcurrent: number;
  belowCap: boolean;
};

export type InboundResponse = {
  call_inbound: {
    metadata?: Record<string, string>;
    dynamic_variables?: Record<string, string>;
    agent_override?: { retell_llm?: { begin_message?: string } };
  };
};

/** A row in `ai_lines`, found by the number that was called or texted. */
export type AiShopMatch = {
  businessName: string;
  retellPhone: string;
  shopPhone: string | null;
  maxConcurrent: number;
};

/**
 * Adds the shop name for a line we already matched. A passthrough body (unknown number,
 * including Bookfront's own line) has no metadata and is returned unchanged.
 */
export function withShopName(body: InboundResponse, shop: Pick<AiShopMatch, "businessName"> | null): InboundResponse {
  if (!shop?.businessName || !body.call_inbound.metadata) return body;
  return {
    call_inbound: {
      ...body.call_inbound,
      dynamic_variables: { ...(body.call_inbound.dynamic_variables ?? {}), shop_name: shop.businessName },
    },
  };
}

/** Inbound text. Unknown number, or no number, keeps the empty body Retell already expects. */
export function chatInboundBody(shop: Pick<AiShopMatch, "businessName"> | null): {
  chat_inbound: {
    metadata?: { bookfront_shop: string };
    dynamic_variables?: { shop_name: string };
  };
} {
  if (!shop?.businessName) return { chat_inbound: {} };
  return {
    chat_inbound: {
      metadata: { bookfront_shop: shop.businessName },
      dynamic_variables: { shop_name: shop.businessName },
    },
  };
}

/** The shop number on a Retell inbound text, if the payload has one. */
export function parseChatToNumber(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const chat = (payload as { chat_inbound?: unknown }).chat_inbound;
  if (!chat || typeof chat !== "object") return "";
  const to = (chat as { to_number?: unknown }).to_number;
  return typeof to === "string" ? to.trim() : "";
}

/** Same three branches as claim_ai_inbound in migration 0008. */
export function decide(liveAccepts: number, maxConcurrent: number, shopPhone: string | null): Exclude<CallAction, "passthrough"> {
  if (liveAccepts < maxConcurrent) return "accept";
  if (shopPhone) return "forward";
  return "hold";
}

/** "+1 (403) 555-0199" -> "+14035550199". Empty stays empty. */
export function normalizeE164(input: string): string {
  const digits = input.replace(/\D/g, "");
  return digits ? `+${digits}` : "";
}

/** The business's Retell number: the number that was called, or the caller id on an outbound call. */
export function businessRetellNumber(call: InboundCall): string {
  return call.direction === "outbound" ? call.fromNumber : call.toNumber;
}

export function toInboundResponse(result: ClaimResult): InboundResponse {
  if (result.action === "passthrough") return { call_inbound: {} };
  if (result.action === "accept") {
    return { call_inbound: { metadata: { bookfront_action: "accept" } } };
  }
  if (result.action === "forward") {
    const to = result.forwardTo ? normalizeE164(result.forwardTo) : "";
    return {
      call_inbound: {
        metadata: { bookfront_action: "forward", bookfront_forward_to: to },
        dynamic_variables: { bookfront_action: "forward", shop_phone: to },
      },
    };
  }
  return {
    call_inbound: {
      metadata: { bookfront_action: "hold" },
      dynamic_variables: { bookfront_action: "hold" },
      agent_override: { retell_llm: { begin_message: AI_HOLD_MESSAGE } },
    },
  };
}

const SIGNATURE = /^v=(\d+),d=([0-9a-f]+)$/i;

/** HMAC-SHA256 of rawBody + timestamp, key = Retell API key. Header `v=<ms>,d=<hex>`. Within 5 minutes. https://docs.retellai.com/features/secure-webhook */
export function verifyRetellSignature(rawBody: string, apiKey: string, signature: string, nowMs = Date.now()): boolean {
  const match = SIGNATURE.exec(signature.trim());
  if (!match) return false;
  const timestamp = Number(match[1]);
  if (!Number.isFinite(timestamp)) return false;
  if (Math.abs(nowMs - timestamp) > 5 * 60 * 1000) return false;
  const expected = createHmac("sha256", apiKey).update(rawBody + match[1]).digest();
  const given = Buffer.from(match[2], "hex");
  if (given.length !== expected.length) return false;
  return timingSafeEqual(given, expected);
}

export function signRetellBody(rawBody: string, apiKey: string, nowMs = Date.now()): string {
  const v = String(nowMs);
  const d = createHmac("sha256", apiKey).update(rawBody + v).digest("hex");
  return `v=${v},d=${d}`;
}

function str(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export function parseInbound(payload: unknown): InboundCall | null {
  if (!payload || typeof payload !== "object") return null;
  if ((payload as { event?: unknown }).event !== "call_inbound") return null;
  const body = (payload as { call_inbound?: unknown }).call_inbound;
  if (!body || typeof body !== "object") return null;
  const row = body as Record<string, unknown>;
  const callId = str(row.call_id);
  const toNumber = str(row.to_number);
  if (!callId || !toNumber) return null;
  return {
    callId,
    toNumber,
    fromNumber: str(row.from_number),
    agentId: str(row.agent_id) || null,
    direction: "inbound",
  };
}

export function isChatInbound(payload: unknown): boolean {
  return Boolean(payload && typeof payload === "object" && (payload as { event?: unknown }).event === "chat_inbound");
}

export type ParsedEvent =
  | { kind: "started"; call: InboundCall }
  | { kind: "ended"; callId: string }
  | { kind: "ignore" };

export function parseRetellEvent(payload: unknown): ParsedEvent {
  if (!payload || typeof payload !== "object") return { kind: "ignore" };
  const event = (payload as { event?: unknown }).event;
  if (event !== "call_started" && event !== "call_ended") return { kind: "ignore" };
  const call = (payload as { call?: unknown }).call;
  if (!call || typeof call !== "object") return { kind: "ignore" };
  const row = call as Record<string, unknown>;
  const callId = str(row.call_id);
  if (!callId) return { kind: "ignore" };
  if (event === "call_ended") return { kind: "ended", callId };
  const direction = row.direction === "outbound" ? "outbound" : "inbound";
  return {
    kind: "started",
    call: {
      callId,
      toNumber: str(row.to_number),
      fromNumber: str(row.from_number),
      agentId: str(row.agent_id) || null,
      direction,
    },
  };
}
