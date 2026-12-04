/**
 * WEB-127: pins what the temporary TEST `ai_lines` row on Bookfront's (855) line does
 * (docs/runbooks/third-caller-test.md). In-memory ledger, stubbed fetch: no Retell calls.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as inbound } from "@/app/api/retell/inbound/route";
import { POST as events } from "@/app/api/retell/events/route";
import { signRetellBody } from "@/lib/ai-concurrency/logic";
import { MemoryLedger } from "@/lib/ai-concurrency/memory-ledger";
import { setLedgerForTests } from "@/lib/ai-concurrency/server";

const KEY = "test-retell-key";
const LINE = "+18557722650";
const OWNER = "+15875550100";
const AGENT = "agent_fd22fd061d8e5870533ec8f934";

function post(url: string, body: unknown) {
  const raw = JSON.stringify(body);
  return new NextRequest(url, { method: "POST", body: raw, headers: { "x-retell-signature": signRetellBody(raw, KEY) } });
}

const ring = (id: string) =>
  inbound(post("http://localhost/api/retell/inbound", {
    event: "call_inbound",
    call_inbound: { call_id: id, to_number: LINE, from_number: "+14035551001", agent_id: AGENT },
  }));

const event = (name: "call_started" | "call_ended", call: Record<string, string>) =>
  events(post("http://localhost/api/retell/events", { event: name, call }));

let ledger: MemoryLedger;
const fetchImpl = vi.fn<(url: string, init?: RequestInit) => Promise<Response>>();
const patches = () => fetchImpl.mock.calls.map((call) => JSON.parse(String(call[1]?.body)));

beforeEach(() => {
  vi.stubEnv("RETELL_API_KEY", KEY);
  vi.stubEnv("AI_CONCURRENCY_APPLY_RETELL", "1");
  fetchImpl.mockReset();
  fetchImpl.mockImplementation(async () => new Response("{}", { status: 200 }));
  vi.stubGlobal("fetch", fetchImpl);
  ledger = new MemoryLedger();
  ledger.addLine({ businessName: "Bookfront TEST", retellPhone: LINE, retellAgentId: null, shopPhone: OWNER, maxConcurrent: 2 });
  setLedgerForTests(ledger);
});

afterEach(() => {
  setLedgerForTests(null);
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("TEST ai_lines row on the Bookfront (855) line", () => {
  it("answers calls 1 and 2 with no agent or greeting override", async () => {
    for (const id of ["c1", "c2"]) {
      expect(await (await ring(id)).json()).toEqual({
        call_inbound: { metadata: { bookfront_action: "accept" }, dynamic_variables: { shop_name: "Bookfront TEST" } },
      });
    }
  });

  it("turns backup mode on during call 2, marks call 3 forward, and turns it off when a call ends", async () => {
    await ring("c1");
    expect(patches()).toEqual([]);
    await ring("c2");
    expect(patches()).toEqual([{ fallback_number: OWNER, inbound_fallback_enabled: true }]);
    const third = await (await ring("c3")).json();
    expect(third.call_inbound.metadata).toEqual({ bookfront_action: "forward", bookfront_forward_to: OWNER });
    expect((await event("call_ended", { call_id: "c1" })).status).toBe(204);
    expect(patches().at(-1)).toEqual({ inbound_fallback_enabled: false });
  });

  it("does not count a web call that uses the same agent", async () => {
    for (const id of ["w1", "w2", "w3"]) await event("call_started", { call_id: id, agent_id: AGENT });
    expect((await (await ring("c1")).json()).call_inbound.metadata.bookfront_action).toBe("accept");
    expect(patches()).toEqual([]);
  });

  it("asks Retell to retry when turning backup mode off fails, and the retry clears it", async () => {
    await ring("c1");
    await ring("c2");
    fetchImpl.mockImplementationOnce(async () => new Response("down", { status: 503 }));
    vi.spyOn(console, "error").mockImplementationOnce(() => {});
    expect((await event("call_ended", { call_id: "c1" })).status).toBe(500);
    expect((await event("call_ended", { call_id: "c1" })).status).toBe(204);
    expect(patches().at(-1)).toEqual({ inbound_fallback_enabled: false });
  });
});
