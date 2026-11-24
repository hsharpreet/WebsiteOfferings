import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { demoProvider, sendSmsVoipms, splitForSms } from "@/lib/sms";

const ok = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("sendSmsVoipms", () => {
  beforeEach(() => {
    vi.stubEnv("VOIPMS_API_USER", "owner@example.com");
    vi.stubEnv("VOIPMS_API_PASSWORD", "api-secret");
    vi.stubEnv("VOIPMS_DID", "4035550123");
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("posts sendSMS with a 10-digit destination and returns the message id", async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok({ status: "success", sms: 987 }));
    vi.stubGlobal("fetch", fetchMock);
    const r = await sendSmsVoipms("+1 (403) 555-0199", "Bookfront: hello");
    expect(r).toEqual({ ok: true, sid: "987" });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://voip.ms/api/v1/rest.php");
    const p = new URLSearchParams(init.body as URLSearchParams);
    expect(p.get("method")).toBe("sendSMS");
    expect(p.get("did")).toBe("4035550123");
    expect(p.get("dst")).toBe("4035550199");
    expect(p.get("message")).toBe("Bookfront: hello");
  });

  it("reports VoIP.ms errors without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ status: "invalid_dst" })));
    expect(await sendSmsVoipms("403-555-0199", "hi")).toEqual({ ok: false, error: "invalid_dst" });
  });

  it("reports an unreachable API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect((await sendSmsVoipms("403-555-0199", "hi")).error).toBe("unreachable");
  });

  it("refuses bad numbers and missing config without calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    expect((await sendSmsVoipms("+44 20 7946 0958", "hi")).error).toBe("bad_number");
    vi.stubEnv("VOIPMS_API_PASSWORD", "");
    expect((await sendSmsVoipms("403-555-0199", "hi")).error).toBe("not_configured");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("splits a text over 160 characters into several sends", async () => {
    const fetchMock = vi.fn().mockImplementation(async () => ok({ status: "success", sms: 1 }));
    vi.stubGlobal("fetch", fetchMock);
    await sendSmsVoipms("403-555-0199", "word ".repeat(50));
    expect(fetchMock.mock.calls.length).toBeGreaterThan(1);
    for (const [, init] of fetchMock.mock.calls) expect(new URLSearchParams(init.body as URLSearchParams).get("message")!.length).toBeLessThanOrEqual(160);
  });

  it("picks VoIP.ms only when its keys are set", () => {
    expect(demoProvider()).toBe("voipms");
    vi.stubEnv("VOIPMS_DID", "");
    expect(demoProvider()).toBe("twilio");
  });
});

describe("splitForSms", () => {
  it("keeps short text whole and loses no words", () => {
    expect(splitForSms("short")).toEqual(["short"]);
    const long = "alpha beta gamma ".repeat(30).trim();
    expect(splitForSms(long).join(" ")).toBe(long);
  });
});
