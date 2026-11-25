import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as inbound } from "@/app/api/retell/inbound/route";
import { POST as events } from "@/app/api/retell/events/route";
import { signRetellBody } from "@/lib/ai-concurrency/logic";
import { MemoryLedger } from "@/lib/ai-concurrency/memory-ledger";
import { setLedgerForTests } from "@/lib/ai-concurrency/server";
import { DEFAULT_MAX_CONCURRENT } from "@/lib/ai-concurrency/constants";

const CAP = DEFAULT_MAX_CONCURRENT;

const KEY = "test-retell-key";
const SHOP = "+14035550100";
const RETELL = "+15875550199";

function signed(body: unknown, key = KEY) {
  const raw = JSON.stringify(body);
  return new NextRequest("http://localhost/api/retell/inbound", {
    method: "POST",
    body: raw,
    headers: { "content-type": "application/json", "x-retell-signature": signRetellBody(raw, key) },
  });
}

function inboundBody(id: string, to = RETELL) {
  return { event: "call_inbound", call_inbound: { call_id: id, to_number: to, from_number: "+14035551001", agent_id: "agent_shop" } };
}

beforeEach(() => {
  vi.stubEnv("RETELL_API_KEY", KEY);
  vi.stubEnv("AI_CONCURRENCY_APPLY_RETELL", "");
  const ledger = new MemoryLedger();
  ledger.addLine({ businessName: "Northline", retellPhone: RETELL, retellAgentId: "agent_shop", shopPhone: SHOP, maxConcurrent: CAP });
  setLedgerForTests(ledger);
});

afterEach(() => {
  setLedgerForTests(null);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("POST /api/retell/inbound", () => {
  it("rejects a missing or bad signature", async () => {
    const raw = JSON.stringify(inboundBody("x"));
    const missing = await inbound(new NextRequest("http://localhost/api/retell/inbound", { method: "POST", body: raw }));
    expect(missing.status).toBe(401);
    const bad = await inbound(new NextRequest("http://localhost/api/retell/inbound", {
      method: "POST",
      body: raw,
      headers: { "x-retell-signature": "v=1,d=abcd" },
    }));
    expect(bad.status).toBe(401);
  });

  it("forwards the 3rd call and leaves an unknown number alone", async () => {
    const actions: string[] = [];
    for (let i = 1; i <= CAP + 1; i++) {
      const res = await inbound(signed(inboundBody(`c${i}`)));
      expect(res.status).toBe(200);
      const json = await res.json();
      actions.push(json.call_inbound.metadata?.bookfront_action ?? json.call_inbound.metadata?.bookfront_forward_to ?? "passthrough-shape");
      if (i === CAP + 1) {
        expect(json.call_inbound.metadata.bookfront_action).toBe("forward");
        expect(json.call_inbound.metadata.bookfront_forward_to).toBe(SHOP);
      }
    }
    expect(actions.slice(0, CAP)).toEqual(["accept", "accept"]);
    const sales = await inbound(signed({
      event: "call_inbound",
      call_inbound: { call_id: "sales", to_number: "+18557722650", from_number: "+14035551001", agent_id: "agent_bookfront" },
    }));
    expect(await sales.json()).toEqual({ call_inbound: {} });
  });

  it("does not call Retell when the fallback flag is off", async () => {
    const fetchImpl = vi.fn();
    vi.stubGlobal("fetch", fetchImpl);
    for (let i = 1; i <= CAP + 1; i++) await inbound(signed(inboundBody(`n${i}`)));
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("turns on Retell backup mode for the 3rd call when the flag is on", async () => {
    vi.stubEnv("AI_CONCURRENCY_APPLY_RETELL", "1");
    const fetchImpl = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>(
      async () => new Response("{}", { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchImpl);
    for (let i = 1; i <= CAP + 1; i++) await inbound(signed(inboundBody(`f${i}`)));
    expect(fetchImpl).toHaveBeenCalled();
    const bodies = fetchImpl.mock.calls.map((call) => JSON.parse(String(call[1]?.body)));
    expect(bodies).toContainEqual({ fallback_number: SHOP, inbound_fallback_enabled: true });
  });

  it("fails open when the ledger throws", async () => {
    setLedgerForTests({
      claim: async () => {
        throw new Error("db down");
      },
      release: async () => null,
    });
    const res = await inbound(signed(inboundBody("boom")));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ call_inbound: {} });
  });

  it("accepts an inbound text without counting it", async () => {
    const res = await inbound(signed({ event: "chat_inbound", chat_inbound: { chat_id: "sms1" } }));
    expect(await res.json()).toEqual({ chat_inbound: {} });
  });

  it("returns 501 when the Retell key is unset", async () => {
    vi.stubEnv("RETELL_API_KEY", "");
    const res = await inbound(signed(inboundBody("nokey"), ""));
    expect(res.status).toBe(501);
  });
});

describe("POST /api/retell/events", () => {
  it("frees a slot on call_ended so the next call is accepted", async () => {
    for (let i = 1; i <= CAP; i++) {
      const res = await inbound(signed(inboundBody(`e${i}`)));
      expect((await res.json()).call_inbound.metadata.bookfront_action).toBe("accept");
    }
    const endedRaw = JSON.stringify({
      event: "call_ended",
      call: { call_id: "e1", to_number: RETELL, from_number: "+14035551001", direction: "inbound", agent_id: "agent_shop" },
    });
    const ended = new NextRequest("http://localhost/api/retell/events", {
      method: "POST",
      body: endedRaw,
      headers: { "x-retell-signature": signRetellBody(endedRaw, KEY) },
    });
    expect((await events(ended)).status).toBe(204);
    const next = await inbound(signed(inboundBody("e6")));
    expect((await next.json()).call_inbound.metadata.bookfront_action).toBe("accept");
  });
});
