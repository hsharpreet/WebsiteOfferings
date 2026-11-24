import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { classifyInbound, handleInbound } from "@/lib/demo-shop/inbound";

describe("classifyInbound", () => {
  it("reads carrier keywords, any case, ignoring punctuation", () => {
    expect(classifyInbound("STOP")).toBe("stop");
    expect(classifyInbound(" stop. ")).toBe("stop");
    expect(classifyInbound("Unsubscribe")).toBe("stop");
    expect(classifyInbound("start")).toBe("start");
    expect(classifyInbound("Help!")).toBe("help");
  });
  it("treats a sentence as a normal reply", () => {
    expect(classifyInbound("please don't stop the 9am")).toBe("reply");
    expect(classifyInbound("yes")).toBe("reply");
  });
});

describe("handleInbound", () => {
  let calls: { url: string; method: string; body: string }[];
  beforeEach(() => {
    calls = [];
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://db.example.test");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service");
    vi.stubEnv("VOIPMS_API_USER", "u");
    vi.stubEnv("VOIPMS_API_PASSWORD", "p");
    vi.stubEnv("VOIPMS_DID", "4035550123");
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string, init?: { method?: string; body?: unknown }) => {
        calls.push({ url: String(url), method: init?.method ?? "GET", body: String(init?.body ?? "") });
        return String(url).includes("voip.ms") ? new Response(JSON.stringify({ status: "success", sms: 1 })) : new Response("[]");
      }),
    );
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("STOP records the opt-out, switches consent off and confirms by text", async () => {
    const r = await handleInbound("14035550199", "STOP");
    expect(r).toEqual({ kind: "stop", ok: true });
    expect(calls.some((c) => c.url.includes("sms_optouts") && c.method === "POST" && c.body.includes("+14035550199"))).toBe(true);
    expect(calls.some((c) => c.url.includes("demo_bookings") && c.method === "PATCH" && c.body.includes('"sms_consent":false'))).toBe(true);
    expect(calls.some((c) => c.url.includes("voip.ms"))).toBe(true);
  });

  it("START removes the opt-out", async () => {
    await handleInbound("4035550199", "START");
    expect(calls.some((c) => c.method === "DELETE" && c.url.includes("sms_optouts") && c.url.includes("phone=eq."))).toBe(true);
  });

  it("ignores a number we would never text", async () => {
    expect(await handleInbound("123", "STOP")).toEqual({ kind: "reply", ok: false });
    expect(calls).toHaveLength(0);
  });
});
