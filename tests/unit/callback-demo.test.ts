import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST as events } from "@/app/api/retell/events/route";
import { signRetellBody } from "@/lib/ai-concurrency/logic";
import { MemoryLedger } from "@/lib/ai-concurrency/memory-ledger";
import { setLedgerForTests } from "@/lib/ai-concurrency/server";
import { handleCallback, setCallbackDepsForTests } from "@/lib/callback/handle";
import {
  BOOKFRONT_855,
  decideCallback,
  idempotencyKey,
  insideCallingHours,
  maxMissedMs,
  ownNumbers,
  parseAllowList,
  SALES_AGENT_ID,
  type EndedCall,
} from "@/lib/callback/logic";
import { callbackAgent, placeRetellCall } from "@/lib/callback/retell-call";
import { supabaseAttemptStore, type AttemptRow, type AttemptStore } from "@/lib/callback/store";

// Made-up 555 numbers only.
const OWNER = "+14035550111";
const STRANGER = "+14035550122";
const KEY = "test-retell-key";
const AGENT = { id: "agent_callback_test", version: 1 };
// Alberta is UTC-6 on the Regina clock. 2026-12-16 is a Wednesday.
const WEDNESDAY_NOON = new Date("2026-12-16T18:00:00Z");

const call = (patch: Partial<EndedCall> = {}): EndedCall => ({
  callId: "call_in_1",
  direction: "inbound",
  toNumber: BOOKFRONT_855,
  fromNumber: OWNER,
  durationMs: 5000,
  metadata: null,
  ...patch,
});

const decide = (patch: Partial<EndedCall> = {}, now = WEDNESDAY_NOON, enabled = true, allowList = [OWNER]) =>
  decideCallback({ enabled, allowList, call: call(patch), now });

function fakeStore() {
  const rows = new Map<string, AttemptRow>();
  const store: AttemptStore = {
    async claim(row) {
      if (rows.has(row.inbound_call_id)) return false;
      rows.set(row.inbound_call_id, { ...row });
      return true;
    },
    async recent(since, except) {
      return [...rows.values()].filter((r) => r.decided_at >= since && r.outcome !== "skipped" && r.inbound_call_id !== except);
    },
    async finish(id, outcome, outboundId) {
      Object.assign(rows.get(id)!, { outcome, outbound_call_id: outboundId });
    },
  };
  return { rows, store };
}

describe("call-back decision", () => {
  it("calls an allow-listed short inbound call", () => {
    expect(decide()).toEqual({ call: true, to: OWNER });
  });

  it.each([
    ["flag off", decide({}, WEDNESDAY_NOON, false), "flag_off"],
    ["empty list", decide({}, WEDNESDAY_NOON, true, []), "empty_allow_list"],
    ["stranger", decide({ fromNumber: STRANGER }), "not_allowed"],
    ["outbound", decide({ direction: "outbound" }), "not_inbound"],
    ["another line", decide({ toNumber: "+15875550199" }), "wrong_line"],
    ["missing duration", decide({ durationMs: null }), "missing_duration"],
    ["15 seconds", decide({ durationMs: 15_000 }), "too_long"],
    ["our own return call", decide({ metadata: { callback: "1" } }), "own_return_call"],
    ["from the 855", decide({ fromNumber: BOOKFRONT_855 }), "own_return_call"],
    ["Saturday 6:01 p.m.", decide({}, new Date("2026-12-20T00:01:00Z")), "quiet_hours"],
    ["Monday 8:59 a.m.", decide({}, new Date("2026-12-14T14:59:00Z")), "quiet_hours"],
    ["weekday 9:30 p.m.", decide({}, new Date("2026-12-17T03:30:00Z")), "quiet_hours"],
  ])("skips: %s", (_name, decision, reason) => {
    expect(decision).toEqual({ call: false, reason });
  });

  it.each([
    ["just under 15 seconds", decide({ durationMs: 14_999 })],
    ["Monday 9:00 a.m.", decide({}, new Date("2026-12-14T15:00:00Z"))],
    ["Saturday 10:00 a.m.", decide({}, new Date("2026-12-19T16:00:00Z"))],
  ])("calls: %s", (_name, decision) => {
    expect(decision.call).toBe(true);
  });

  it("keeps only strict E.164 numbers on the list", () => {
    expect(parseAllowList(` ${OWNER} ,403-555-0122,,`)).toEqual([OWNER]);
    expect(parseAllowList(undefined)).toEqual([]);
  });
});

describe("idempotency key", () => {
  it("is stable, legal and different per call", () => {
    expect(idempotencyKey("call_a")).toBe(idempotencyKey("call_a"));
    expect(idempotencyKey("call_a")).not.toBe(idempotencyKey("call_b"));
    for (const id of ["a", "x".repeat(400), "odd id/+?"]) {
      expect(idempotencyKey(id)).toMatch(/^[A-Za-z0-9_-]{5,255}$/);
    }
  });
});

describe("create-phone-call client (mocked)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const input = { to: OWNER, inboundCallId: "call_in_1", agent: AGENT, allowList: [OWNER] };

  it("sends the locked-down body", async () => {
    vi.stubEnv("RETELL_API_KEY", KEY);
    const fetchImpl = vi.fn<typeof fetch>(async () => Response.json({ call_id: "call_out_1" }, { status: 201 }));
    vi.stubGlobal("fetch", fetchImpl);
    await expect(placeRetellCall(input)).resolves.toBe("call_out_1");
    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe("https://api.retellai.com/v2/create-phone-call");
    const body = JSON.parse(String(init?.body));
    expect(body).toEqual({
      from_number: BOOKFRONT_855,
      to_number: OWNER,
      override_agent_id: AGENT.id,
      override_agent_version: 1,
      idempotency_key: idempotencyKey("call_in_1"),
      metadata: { callback: "1", inbound_call_id: "call_in_1" },
      honor_internal_dnc: true,
    });
    expect(body.override_agent_id).not.toBe(SALES_AGENT_ID);
  });

  it("refuses a stranger and the sales agent without any request", async () => {
    vi.stubEnv("RETELL_API_KEY", KEY);
    const fetchImpl = vi.fn();
    vi.stubGlobal("fetch", fetchImpl);
    await expect(placeRetellCall({ ...input, to: STRANGER })).rejects.toThrow("number_not_allowed");
    await expect(placeRetellCall({ ...input, agent: { id: SALES_AGENT_ID, version: 1 } })).rejects.toThrow("wrong_agent");
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("leaves the version out when the agent has none", async () => {
    vi.stubEnv("RETELL_API_KEY", KEY);
    const fetchImpl = vi.fn<typeof fetch>(async () => Response.json({ call_id: "call_out_1" }, { status: 201 }));
    vi.stubGlobal("fetch", fetchImpl);
    await placeRetellCall({ ...input, agent: { id: AGENT.id } });
    const body = JSON.parse(String(fetchImpl.mock.calls[0][1]?.body));
    expect(body.override_agent_id).toBe(AGENT.id);
    expect(body).not.toHaveProperty("override_agent_version");
  });
});

describe("call-back agent from env", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const agentFor = (id: string | undefined, version?: string) => {
    vi.stubEnv("CALLBACK_AGENT_ID", id);
    vi.stubEnv("CALLBACK_AGENT_VERSION", version);
    return callbackAgent();
  };

  it.each([undefined, "", "agent_", "agent_xyz", "abc123", "agent_abc 123", "Agent_abc123"])("id %j counts as unset", (id) => {
    expect(agentFor(id, "2")).toBeNull();
  });

  it("reads the id with and without a version", () => {
    expect(agentFor("agent_0a1b2c", "3")).toEqual({ id: "agent_0a1b2c", version: 3 });
    expect(agentFor(" agent_0a1b2c ", "0")).toEqual({ id: "agent_0a1b2c", version: 0 });
    expect(agentFor("agent_0a1b2c")).toEqual({ id: "agent_0a1b2c" });
  });

  it.each(["", "-1", "1.5", "v2", "latest"])("version %j counts as unset", (version) => {
    expect(agentFor("agent_0a1b2c", version)).toEqual({ id: "agent_0a1b2c" });
  });
});

describe("POST /api/retell/events with the call-back", () => {
  let store: ReturnType<typeof fakeStore>;
  let ledger: MemoryLedger;
  const place = vi.fn(async () => "call_out_1");
  let now = WEDNESDAY_NOON;

  const ended = (patch: Record<string, unknown> = {}) => ({
    event: "call_ended",
    call: { call_id: "call_in_1", direction: "inbound", to_number: BOOKFRONT_855, from_number: OWNER, duration_ms: 4000, ...patch },
  });

  const post = (body: unknown, signature?: string) => {
    const raw = JSON.stringify(body);
    return events(
      new NextRequest("http://localhost/api/retell/events", {
        method: "POST",
        body: raw,
        headers: { "x-retell-signature": signature ?? signRetellBody(raw, KEY) },
      }),
    );
  };

  beforeEach(() => {
    vi.stubEnv("RETELL_API_KEY", KEY);
    vi.stubEnv("AI_CONCURRENCY_APPLY_RETELL", "");
    vi.stubEnv("CALLBACK_DEMO_ENABLED", "1");
    vi.stubEnv("CALLBACK_DEMO_ALLOW_E164", OWNER);
    ledger = new MemoryLedger();
    setLedgerForTests(ledger);
    store = fakeStore();
    now = WEDNESDAY_NOON;
    place.mockClear();
    setCallbackDepsForTests({ store: store.store, agent: AGENT, place, now: () => now });
  });

  afterEach(() => {
    setLedgerForTests(null);
    setCallbackDepsForTests(null);
    vi.unstubAllEnvs();
  });

  it.each([undefined, "", "0", "true"])("flag %j: releases the slot and does nothing else", async (flag) => {
    vi.stubEnv("CALLBACK_DEMO_ENABLED", flag);
    const release = vi.spyOn(ledger, "release");
    expect((await post(ended())).status).toBe(204);
    expect(release).toHaveBeenCalledTimes(1);
    expect(release.mock.calls[0][0]).toBe("call_in_1");
    expect(place).not.toHaveBeenCalled();
    expect(store.rows.size).toBe(0);
  });

  it("places one call, and a second event does not call", async () => {
    expect((await post(ended())).status).toBe(204);
    expect((await post(ended())).status).toBe(204);
    expect(place).toHaveBeenCalledTimes(1);
    expect(store.rows.get("call_in_1")).toMatchObject({ outcome: "placed", outbound_call_id: "call_out_1", to_e164: OWNER });
  });

  it("stores nothing for a stranger", async () => {
    await post(ended({ from_number: STRANGER }));
    expect(place).not.toHaveBeenCalled();
    expect(store.rows.size).toBe(0);
  });

  it("does not call later when a quiet-hours event is sent again", async () => {
    now = new Date("2026-12-14T14:59:00Z");
    await post(ended());
    now = new Date("2026-12-14T15:01:00Z");
    await post(ended());
    expect(place).not.toHaveBeenCalled();
    expect(store.rows.get("call_in_1")?.outcome).toBe("skipped");
  });

  it("records an error, answers 204 and does not retry", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    place.mockRejectedValueOnce(new Error("retell_create_call_400"));
    expect((await post(ended())).status).toBe(204);
    await post(ended());
    expect(place).toHaveBeenCalledTimes(1);
    expect(store.rows.get("call_in_1")?.outcome).toBe("error");
    log.mockRestore();
  });

  it("places nothing while no call-back agent is set", async () => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    setCallbackDepsForTests({ store: store.store, agent: null, place, now: () => now });
    await post(ended());
    expect(place).not.toHaveBeenCalled();
    expect(store.rows.size).toBe(0);
    log.mockRestore();
  });

  it("still rejects a bad signature", async () => {
    const release = vi.spyOn(ledger, "release");
    expect((await post(ended(), "v=1,d=abcd")).status).toBe(401);
    expect((await post(ended(), signRetellBody(JSON.stringify(ended()), "wrong-key"))).status).toBe(401);
    expect(release).not.toHaveBeenCalled();
    expect(place).not.toHaveBeenCalled();
    expect(store.rows.size).toBe(0);
  });

  it("places one call when two copies of an event arrive together", async () => {
    await Promise.all([post(ended()), post(ended())]);
    expect(place).toHaveBeenCalledTimes(1);
  });

  it.each(["+1 403 555 0111", "+1-403-555-0111", "(403) 555-0111", "4035550111", "14035550111", "*", ""])(
    "allow-list entry %j calls nobody",
    async (entry) => {
      vi.stubEnv("CALLBACK_DEMO_ALLOW_E164", entry);
      await post(ended());
      expect(place).not.toHaveBeenCalled();
    },
  );

  it.each(["+1 403 555 0111", "+1-403-555-0111", "4035550111", "14035550111", "+1403555011", "+140355501111", ""])(
    "caller number %j does not match the list",
    async (from) => {
      await post(ended({ from_number: from }));
      expect(place).not.toHaveBeenCalled();
    },
  );

  it("still releases the slot when the store fails, and logs no number or key", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const release = vi.spyOn(ledger, "release");
    const claim = async (): Promise<boolean> => {
      throw new SyntaxError(`Unexpected token in "${OWNER} ${KEY}"`);
    };
    setCallbackDepsForTests({ store: { ...store.store, claim }, agent: AGENT, place, now: () => now });
    expect((await post(ended())).status).toBe(204);
    expect(release).toHaveBeenCalledTimes(1);
    expect(place).not.toHaveBeenCalled();
    expect(log.mock.calls).toEqual([["[callback] failed", "SyntaxError"]]);
    log.mockRestore();
  });
});

describe("Alberta clock across the old DST dates", () => {
  // Alberta no longer changes clocks, so 9:00 a.m. is 15:00 UTC all year.
  it.each(["2027-03-15", "2027-07-05", "2027-11-08"])("opens at 15:00 UTC on Monday %s", (day) => {
    expect(insideCallingHours(new Date(`${day}T14:59:00Z`))).toBe(false);
    expect(insideCallingHours(new Date(`${day}T15:00:00Z`))).toBe(true);
  });

  it.each(["2027-03-14", "2027-11-07"])("keeps weekend hours on Sunday %s", (day) => {
    expect(insideCallingHours(new Date(`${day}T15:59:00Z`))).toBe(false);
    expect(insideCallingHours(new Date(`${day}T16:00:00Z`))).toBe(true);
  });
});

describe("Supabase attempt store (mocked)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it.each([
    [[{ inbound_call_id: "call_in_1" }], true],
    [[], false],
  ])("claims with insert-or-ignore: reply %j gives %s", async (reply, won) => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "http://db.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "test-service-key");
    const fetchImpl = vi.fn<typeof fetch>(async (_url, init) =>
      init?.method === "POST" ? Response.json(reply) : new Response(null, { status: 204 }),
    );
    vi.stubGlobal("fetch", fetchImpl);
    const claimed = await supabaseAttemptStore.claim({
      inbound_call_id: "call_in_1",
      to_e164: OWNER,
      from_e164: BOOKFRONT_855,
      decided_at: WEDNESDAY_NOON.toISOString(),
      outbound_call_id: null,
      outcome: "error",
    });
    expect(claimed).toBe(won);
    const [url, init] = fetchImpl.mock.calls[1];
    expect(String(url)).toContain("callback_attempts?on_conflict=inbound_call_id");
    expect(new Headers(init?.headers).get("prefer")).toContain("resolution=ignore-duplicates");
  });
});

describe("migration 0018", () => {
  it("has RLS, no policies and service_role only", () => {
    const sql = readFileSync("supabase/migrations/0018_callback_attempts.sql", "utf8");
    expect(sql).toContain("inbound_call_id text primary key");
    expect(sql).toContain("enable row level security");
    expect(sql).not.toMatch(/create policy/i);
    expect(sql).toMatch(/revoke all on table callback_attempts from anon/);
    expect(sql).not.toMatch(/grant .* to (anon|authenticated|public)/i);
  });
});

describe("open call-back", () => {
  const open = (from: string, own: string[] = []) =>
    decideCallback({ enabled: true, open: true, allowList: [], ownNumbers: own, call: call({ fromNumber: from }), now: WEDNESDAY_NOON });

  it("calls any North American caller, and only the list when closed", () => {
    expect(open(STRANGER)).toEqual({ call: true, to: STRANGER });
    expect(decide({ fromNumber: STRANGER })).toEqual({ call: false, reason: "not_allowed" });
  });

  it.each(["800", "833", "844", "855", "866", "877", "888", "900"])("never calls +1 %s", (code) => {
    expect(open(`+1${code}5550100`)).toEqual({ call: false, reason: "toll_free" });
  });

  it.each(["", "anonymous", "+17378742833", "+442079460000", "4035550122", "+1403555012", "+10035550122"])(
    "never calls %j",
    (from) => {
      expect(open(from)).toEqual({ call: false, reason: "bad_number" });
    },
  );

  it("never calls our own numbers, open or closed", () => {
    const own = ownNumbers({ VOIPMS_DID: "403-555-0133", TWILIO_FROM_NUMBER: STRANGER, CALLBACK_OWN_NUMBERS: OWNER });
    for (const n of ["+14035550133", STRANGER, OWNER]) expect(open(n, own)).toEqual({ call: false, reason: "own_number" });
    expect(ownNumbers({})).toEqual([BOOKFRONT_855]);
  });

  it("keeps quiet hours", () => {
    const decision = decideCallback({ enabled: true, open: true, allowList: [], call: call(), now: new Date("2026-12-14T14:59:00Z") });
    expect(decision).toEqual({ call: false, reason: "quiet_hours" });
  });

  it("reads the window override", () => {
    expect(maxMissedMs("20000")).toBe(20_000);
    for (const v of [undefined, "", "0", "-5", "abc"]) expect(maxMissedMs(v)).toBe(15_000);
  });

  it("the Retell client follows the same rule", async () => {
    vi.stubEnv("RETELL_API_KEY", KEY);
    vi.stubEnv("CALLBACK_OPEN", "1");
    vi.stubGlobal("fetch", vi.fn(async () => Response.json({ call_id: "call_out_1" })));
    const input = { inboundCallId: "c", agent: AGENT, allowList: [] };
    await expect(placeRetellCall({ ...input, to: STRANGER })).resolves.toBe("call_out_1");
    await expect(placeRetellCall({ ...input, to: "+18005550100" })).rejects.toThrow("number_not_allowed");
    vi.stubEnv("CALLBACK_OPEN", "");
    await expect(placeRetellCall({ ...input, to: STRANGER })).rejects.toThrow("number_not_allowed");
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });
});

describe("call-back limits", () => {
  const place = vi.fn(async () => "call_out_1");
  let store: ReturnType<typeof fakeStore>;
  let now = WEDNESDAY_NOON;

  const ring = (id: string, from: string) =>
    handleCallback({
      event: "call_ended",
      call: { call_id: id, direction: "inbound", to_number: BOOKFRONT_855, from_number: from, duration_ms: 4000 },
    });

  beforeEach(() => {
    vi.stubEnv("CALLBACK_DEMO_ENABLED", "1");
    vi.stubEnv("CALLBACK_OPEN", "1");
    store = fakeStore();
    now = WEDNESDAY_NOON;
    place.mockClear();
    setCallbackDepsForTests({ store: store.store, agent: AGENT, place, now: () => now });
  });

  afterEach(() => {
    setCallbackDepsForTests(null);
    vi.unstubAllEnvs();
  });

  it("rings a number once in 24 hours", async () => {
    await ring("a", STRANGER);
    now = new Date(WEDNESDAY_NOON.getTime() + 60_000);
    await ring("b", STRANGER);
    expect(place).toHaveBeenCalledTimes(1);
    expect(store.rows.get("b")?.outcome).toBe("skipped");
    now = new Date(WEDNESDAY_NOON.getTime() + 24 * 60 * 60 * 1000 + 1);
    await ring("c", STRANGER);
    expect(place).toHaveBeenCalledTimes(2);
  });

  it("never rings one number twice when two calls end together", async () => {
    await Promise.all([ring("a", STRANGER), ring("b", STRANGER)]);
    expect(place.mock.calls.length).toBeLessThanOrEqual(1);
  });

  it("stops at 20 call-backs in 24 hours", async () => {
    for (let i = 0; i < 21; i++) await ring(`call_${i}`, `+140355502${String(i).padStart(2, "0")}`);
    expect(place).toHaveBeenCalledTimes(20);
    expect(store.rows.get("call_20")?.outcome).toBe("skipped");
  });
});
