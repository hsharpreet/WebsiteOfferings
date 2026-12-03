import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VOIPMS_TIMEOUT_MS, providerForType, sendDemoSms, sendSmsVoipms, splitForSms } from "@/lib/sms";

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
    expect(init.body).toBeInstanceOf(FormData);
    expect(init.headers).toBeUndefined();
    const p = init.body as FormData;
    expect(p.get("method")).toBe("sendSMS");
    expect(p.get("did")).toBe("4035550123");
    expect(p.get("dst")).toBe("4035550199");
    expect(p.get("message")).toBe("Bookfront: hello");
  });

  it("returns bad_reply for a non-JSON (XML) reply without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('<?xml version="1.0"?><soap:Fault/>', { status: 200 })));
    expect(await sendSmsVoipms("403-555-0199", "hi")).toEqual({ ok: false, error: "bad_reply" });
  });

  it("reports VoIP.ms errors without throwing", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(ok({ status: "invalid_dst" })));
    expect(await sendSmsVoipms("403-555-0199", "hi")).toEqual({ ok: false, error: "invalid_dst" });
  });

  it("reports an unreachable API", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("down")));
    expect((await sendSmsVoipms("403-555-0199", "hi")).error).toBe("unreachable");
  });

  it("uses the 35 s VOIPMS_TIMEOUT_MS constant on VoIP.ms requests", async () => {
    expect(VOIPMS_TIMEOUT_MS).toBe(35_000);
    const timeoutSpy = vi.spyOn(AbortSignal, "timeout");
    const fetchMock = vi.fn().mockResolvedValue(ok({ status: "success", sms: 987 }));
    vi.stubGlobal("fetch", fetchMock);
    try {
      const r = await sendSmsVoipms("403-555-0199", "hi");
      expect(r).toEqual({ ok: true, sid: "987" });
      expect(timeoutSpy).toHaveBeenCalledWith(35_000);
    } finally {
      timeoutSpy.mockRestore();
    }
  });

  it("returns sms_timeout on TimeoutError and never retries automatically", async () => {
    const err = new DOMException("The operation was aborted due to timeout", "TimeoutError");
    const fetchMock = vi.fn().mockRejectedValue(err);
    vi.stubGlobal("fetch", fetchMock);
    const r = await sendSmsVoipms("403-555-0199", "word ".repeat(50));
    expect(r).toEqual({ ok: false, error: "sms_timeout" });
    // Stops immediately on timeout without retrying the timed-out chunk or sending further chunks.
    expect(fetchMock).toHaveBeenCalledTimes(1);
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
    for (const [, init] of fetchMock.mock.calls) expect((init.body as FormData).get("message")!.toString().length).toBeLessThanOrEqual(160);
  });

  it("picks the sender from the appointment type, not from which keys are set", () => {
    expect(providerForType("call_15")).toBe("twilio");
    expect(providerForType("appt_30")).toBe("voipms");
    vi.stubEnv("VOIPMS_DID", "");
    expect(providerForType("appt_30")).toBe("voipms");
    expect(providerForType("call_15")).toBe("twilio");
  });

  it("sends the 15-minute call through Twilio even when every VoIP.ms key is set", async () => {
    vi.stubEnv("TWILIO_ACCOUNT_SID", "AC123");
    vi.stubEnv("TWILIO_AUTH_TOKEN", "tok");
    vi.stubEnv("TWILIO_FROM_NUMBER", "+18555550100");
    const fetchMock = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes("twilio.com")) return ok({ sid: "SM123" });
      return ok({ status: "success", sms: 55 });
    });
    vi.stubGlobal("fetch", fetchMock);

    const call = await sendDemoSms("+14035550199", "fifteen", "call_15");
    expect(call).toEqual({ ok: true, sid: "SM123" });
    expect(String(fetchMock.mock.calls[0][0])).toContain("api.twilio.com");

    const appt = await sendDemoSms("+14035550199", "thirty", "appt_30");
    expect(appt).toEqual({ ok: true, sid: "55" });
    expect(String(fetchMock.mock.calls[1][0])).toContain("voip.ms");
    const posted = fetchMock.mock.calls[1][1].body as FormData;
    expect(posted.get("method")).toBe("sendSMS");
    expect(posted.get("did")).toBe("4035550123");
  });
});

describe("splitForSms", () => {
  it("keeps short text whole and loses no words", () => {
    expect(splitForSms("short")).toEqual(["short"]);
    const long = "alpha beta gamma ".repeat(30).trim();
    expect(splitForSms(long).join(" ")).toBe(long);
  });
});
