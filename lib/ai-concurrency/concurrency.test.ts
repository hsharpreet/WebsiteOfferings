import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_MAX_CONCURRENT } from "@/lib/ai-concurrency/constants";
import { applyRetellFallback, fallbackBody, fallbackUrl } from "@/lib/ai-concurrency/fallback";
import { handleCallEnded, handleInboundCall } from "@/lib/ai-concurrency/handle";
import {
  AI_HOLD_MESSAGE,
  STALE_HOURS,
  STALE_MS,
  decide,
  normalizeE164,
  signRetellBody,
  toInboundResponse,
  verifyRetellSignature,
} from "@/lib/ai-concurrency/logic";
import { MemoryLedger } from "@/lib/ai-concurrency/memory-ledger";
import { mapClaim, mapRelease } from "@/lib/ai-concurrency/supabase-ledger";
import { AI_RECEPTIONIST } from "@/lib/pricing";

const SHOP = "+14035550100";
const RETELL = "+15875550199";
const NOW = Date.parse("2026-11-25T18:00:00Z");
const CAP = DEFAULT_MAX_CONCURRENT;

function line(ledger: MemoryLedger, shopPhone: string | null = SHOP, phone = RETELL, agent: string | null = "agent_shop") {
  return ledger.addLine({
    businessName: "Northline",
    retellPhone: phone,
    retellAgentId: agent,
    shopPhone,
    maxConcurrent: CAP,
  });
}

function call(id: string, to = RETELL, from = "+14035551001") {
  return { callId: id, toNumber: to, fromNumber: from, agentId: "agent_shop" as string | null, direction: "inbound" as const };
}

describe("decide", () => {
  it("accepts under the cap, forwards the next call, and holds when no shop phone is set", () => {
    expect(CAP).toBe(2);
    expect(CAP).toBe(AI_RECEPTIONIST.simultaneousCalls);
    expect(decide(CAP - 1, CAP, SHOP)).toBe("accept");
    expect(decide(CAP, CAP, SHOP)).toBe("forward");
    expect(decide(CAP, CAP, null)).toBe("hold");
    expect(decide(CAP, CAP, "")).toBe("hold");
  });

  it("normalises a formatted Canadian number", () => {
    expect(normalizeE164("+1 (403) 555-0100")).toBe("+14035550100");
  });
});

describe("three calls", () => {
  it("forwards the 3rd simultaneous call to the shop phone and does not count it as an AI call", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    const patches: { enabled: boolean }[] = [];
    const applyFallback = async (change: { enabled: boolean; shopPhone: string; retellPhone: string }) => {
      expect(change.shopPhone).toBe(SHOP);
      expect(change.retellPhone).toBe(RETELL);
      patches.push({ enabled: change.enabled });
    };
    const results = [];
    for (let i = 1; i <= CAP + 1; i++) {
      results.push(await handleInboundCall({ call: call(`c${i}`), ledger, nowMs: NOW, applyFallback }));
    }
    expect(results.slice(0, CAP).map((item) => item.result.action)).toEqual(["accept", "accept"]);
    expect(results[CAP].result.action).toBe("forward");
    expect(results[CAP].result.forwardTo).toBe(SHOP);
    expect(results[CAP].body.call_inbound.metadata).toEqual({ bookfront_action: "forward", bookfront_forward_to: SHOP });
    expect(results[CAP].body.call_inbound.dynamic_variables?.shop_phone).toBe(SHOP);
    expect(results[CAP].result.liveAccepts).toBe(CAP);
    expect(patches.some((patch) => patch.enabled)).toBe(true);

    const again = await handleInboundCall({ call: call(`c${CAP + 1}`), ledger, nowMs: NOW, applyFallback });
    expect(again.result.idempotent).toBe(true);
    expect(again.result.action).toBe("forward");
    expect(again.result.liveAccepts).toBe(CAP);
  });

  it("plays the hold line when the shop has no phone", async () => {
    const ledger = new MemoryLedger();
    line(ledger, null);
    const calls = [];
    for (let i = 1; i <= CAP + 1; i++) calls.push(await handleInboundCall({ call: call(`h${i}`), ledger, nowMs: NOW }));
    expect(calls[CAP].result.action).toBe("hold");
    expect(calls[CAP].result.forwardTo).toBeNull();
    expect(calls[CAP].body.call_inbound.agent_override?.retell_llm?.begin_message).toBe(AI_HOLD_MESSAGE);
  });

  it("still accepts a second business while the first is full", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    line(ledger, "+14035550222", "+15875550222", "agent_other");
    for (let i = 1; i <= CAP + 1; i++) await handleInboundCall({ call: call(`a${i}`), ledger, nowMs: NOW });
    const other = await handleInboundCall({
      call: { callId: "b1", toNumber: "+15875550222", fromNumber: "+14035550333", agentId: "agent_other", direction: "inbound" },
      ledger,
      nowMs: NOW,
    });
    expect(other.result.action).toBe("accept");
    expect(other.body.call_inbound.metadata?.bookfront_action).toBe("accept");
  });

  it("accepts again after one of the two ends, and turns fallback off", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    const patches: boolean[] = [];
    const applyFallback = async (change: { enabled: boolean }) => {
      patches.push(change.enabled);
    };
    for (let i = 1; i <= CAP + 1; i++) await handleInboundCall({ call: call(`r${i}`), ledger, nowMs: NOW, applyFallback });
    const released = await handleCallEnded({ callId: "r1", ledger, nowMs: NOW, applyFallback });
    expect(released?.belowCap).toBe(true);
    expect(patches.at(-1)).toBe(false);
    const next = await handleInboundCall({ call: call("r-next"), ledger, nowMs: NOW, applyFallback });
    expect(next.result.action).toBe("accept");
  });

  it("keeps fallback on when an overflow call ends but two AI calls are still up", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    const patches: boolean[] = [];
    const applyFallback = async (change: { enabled: boolean }) => {
      patches.push(change.enabled);
    };
    for (let i = 1; i <= CAP + 1; i++) await handleInboundCall({ call: call(`k${i}`), ledger, nowMs: NOW, applyFallback });
    patches.length = 0;
    const released = await handleCallEnded({ callId: `k${CAP + 1}`, ledger, nowMs: NOW, applyFallback });
    expect(released?.liveAccepts).toBe(CAP);
    expect(released?.belowCap).toBe(false);
    expect(patches).toEqual([]);
  });

  it("ignores accepts older than 3 hours", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    for (let i = 1; i <= CAP; i++) await handleInboundCall({ call: call(`old${i}`), ledger, nowMs: NOW });
    const later = await handleInboundCall({ call: call("fresh"), ledger, nowMs: NOW + STALE_MS });
    expect(later.result.action).toBe("accept");
  });

  it("counts an outbound call from the shop agent when the dialled number is the customer", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    const outbound = await handleInboundCall({
      call: { callId: "out1", toNumber: "+14035558888", fromNumber: RETELL, agentId: "agent_shop", direction: "outbound" },
      ledger,
      nowMs: NOW,
    });
    expect(outbound.result.action).toBe("accept");
    expect(outbound.result.lineId).toBeTruthy();
  });

  it("leaves a number that is not a customer line alone", async () => {
    const ledger = new MemoryLedger();
    line(ledger);
    const sales = await handleInboundCall({
      call: { callId: "sales", toNumber: "+18557722650", fromNumber: "+14035551001", agentId: "agent_bookfront", direction: "inbound" },
      ledger,
      nowMs: NOW,
    });
    expect(sales.result.action).toBe("passthrough");
    expect(sales.body).toEqual({ call_inbound: {} });
  });
});

describe("Retell signature", () => {
  it("accepts a fresh signature and rejects a stale or altered one", () => {
    const body = "{\"event\":\"call_inbound\"}";
    const now = Date.now();
    const signature = signRetellBody(body, "secret", now);
    expect(verifyRetellSignature(body, "secret", signature, now)).toBe(true);
    expect(verifyRetellSignature(body, "other", signature, now)).toBe(false);
    expect(verifyRetellSignature(body + " ", "secret", signature, now)).toBe(false);
    expect(verifyRetellSignature(body, "secret", signature, now + 6 * 60 * 1000)).toBe(false);
  });
});

describe("fallback patch", () => {
  it("turns backup mode on with the shop number, and off without clearing the number", () => {
    expect(fallbackBody({ retellPhone: RETELL, shopPhone: SHOP, enabled: true })).toEqual({
      fallback_number: SHOP,
      inbound_fallback_enabled: true,
    });
    expect(fallbackBody({ retellPhone: RETELL, shopPhone: SHOP, enabled: false })).toEqual({
      inbound_fallback_enabled: false,
    });
    expect(fallbackUrl(RETELL)).toBe(`https://api.retellai.com/update-phone-number/${encodeURIComponent(RETELL)}`);
  });

  it("PATCHes Retell only through the helper", async () => {
    const fetchImpl = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response("{}", { status: 200 }),
    );
    await applyRetellFallback({ retellPhone: RETELL, shopPhone: SHOP, enabled: true }, "key", fetchImpl);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    const [url, init] = fetchImpl.mock.calls[0];
    expect(String(url)).toContain(encodeURIComponent(RETELL));
    expect(init?.method).toBe("PATCH");
    expect(JSON.parse(String(init?.body))).toEqual({ fallback_number: SHOP, inbound_fallback_enabled: true });
  });
});

describe("migration 0010", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0010_ai_lines_default_2.sql"), "utf8");

  it("sets the column default to 2 and does not update existing rows", () => {
    expect(sql.toLowerCase()).toContain("alter table ai_lines alter column max_concurrent set default 2");
    expect(sql).not.toMatch(/update\s+ai_lines/i);
  });
});

describe("migration 0008", () => {
  const sql = readFileSync(join(process.cwd(), "supabase/migrations/0008_ai_concurrency.sql"), "utf8");

  it("enables RLS, revokes anon, and uses the same 3 hour window", () => {
    expect(sql).toContain("alter table ai_lines enable row level security");
    expect(sql).toContain("alter table ai_live_calls enable row level security");
    expect(sql).not.toMatch(/create policy/i);
    expect(sql).toContain("revoke all on function public.claim_ai_inbound(text, text, text, text) from anon");
    expect(sql).toContain("revoke all on function public.release_ai_call(text) from anon");
    expect(sql).toContain("grant execute on function public.claim_ai_inbound(text, text, text, text) to service_role");
    expect(sql.match(/interval '3 hours'/g)?.length).toBeGreaterThanOrEqual(3);
    expect(STALE_HOURS).toBe(3);
  });
});

describe("supabase row mapping", () => {
  it("maps the SQL jsonb into the decision the route returns", () => {
    const claim = mapClaim({
      action: "forward",
      forward_to: SHOP,
      idempotent: false,
      line_id: "line-1",
      live_accepts: 5,
      max_concurrent: 5,
      retell_phone: RETELL,
      shop_phone: SHOP,
      at_cap: true,
    });
    expect(toInboundResponse(claim).call_inbound.metadata?.bookfront_forward_to).toBe(SHOP);
    expect(mapRelease({ found: false })).toBeNull();
    expect(mapRelease({ found: true, below_cap: true, live_accepts: 4, max_concurrent: 5, shop_phone: SHOP, retell_phone: RETELL })?.belowCap).toBe(true);
  });
});
