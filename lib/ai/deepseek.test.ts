import { describe, expect, it, vi } from "vitest";
import {
  DEEPSEEK_BALANCE_URL,
  DEEPSEEK_CHAT_URL,
  DEEPSEEK_MODEL,
  deepseekChat,
  getDeepseekBalance,
  parseBalance,
  deepseekSelected,
} from "@/lib/ai/deepseek";

const BALANCE = {
  is_available: true,
  balance_infos: [
    { currency: "CNY", total_balance: "10.00", granted_balance: "10.00", topped_up_balance: "0.00" },
    { currency: "USD", total_balance: "5.00", granted_balance: "0.00", topped_up_balance: "5.00" },
  ],
};

describe("DeepSeek helper", () => {
  it("uses DeepSeek only when the switch is deepseek and a key is set", () => {
    expect(deepseekSelected(undefined, "sk-test")).toBe(false);
    expect(deepseekSelected("claude", "sk-test")).toBe(false);
    expect(deepseekSelected("deepseek", "")).toBe(false);
    expect(deepseekSelected("deepseek", undefined)).toBe(false);
    expect(deepseekSelected(" DeepSeek ", " sk-test ")).toBe(true);
  });

  it("parses the balance and prefers USD", () => {
    expect(parseBalance(BALANCE)).toEqual({
      isAvailable: true,
      currency: "USD",
      totalBalance: "5.00",
      grantedBalance: "0.00",
      toppedUpBalance: "5.00",
    });
    expect(parseBalance({ is_available: false, balance_infos: [] })).toBeNull();
    expect(parseBalance(null)).toBeNull();
  });

  it("reads the balance with a mocked fetch and returns null on HTTP failure", async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(DEEPSEEK_BALANCE_URL);
      expect(init?.method).toBe("GET");
      expect(String((init?.headers as Record<string, string>).Authorization)).toBe("Bearer sk-balance");
      return new Response(JSON.stringify(BALANCE), { status: 200 });
    });
    const balance = await getDeepseekBalance(" sk-balance ", fetchImpl);
    expect(balance?.totalBalance).toBe("5.00");
    expect(balance?.currency).toBe("USD");

    const denied = vi.fn(async () => new Response("no", { status: 401 }));
    expect(await getDeepseekBalance("sk-balance", denied)).toBeNull();
    expect(await getDeepseekBalance("  ", denied)).toBeNull();
    expect(denied).toHaveBeenCalledTimes(1);
  });

  it("posts one JSON chat and never puts the key in the error", async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(DEEPSEEK_CHAT_URL);
      const body = JSON.parse(String(init?.body)) as { model: string; messages: { role: string }[] };
      expect(body.model).toBe(DEEPSEEK_MODEL);
      expect(body.messages.map((m) => m.role)).toEqual(["system", "user"]);
      expect(String(init?.body)).not.toContain("sk-secret-key");
      return new Response("nope sk-secret-key", { status: 500 });
    });
    const failed = await deepseekChat({
      apiKey: "sk-secret-key",
      system: "Return JSON.",
      user: "Hello",
      maxTokens: 20,
      json: true,
      fetchImpl,
    });
    expect(failed).toEqual({ ok: false, error: "HTTP 500" });

    const okFetch = vi.fn(async () =>
      new Response(
        JSON.stringify({ choices: [{ finish_reason: "stop", message: { content: "```json\n{\"a\":1}\n```" } }] }),
        { status: 200 },
      ),
    );
    const ok = await deepseekChat({
      apiKey: "sk-secret-key",
      system: "Return JSON.",
      user: "Hello",
      maxTokens: 20,
      json: true,
      fetchImpl: okFetch,
    });
    expect(ok).toEqual({ ok: true, text: "{\"a\":1}" });
  });
});
