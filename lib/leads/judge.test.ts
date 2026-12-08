import { describe, expect, it, vi } from "vitest";
import { DEEPSEEK_CHAT_URL, DEEPSEEK_MODEL } from "@/lib/ai/deepseek";
import type { SiteReport } from "@/lib/leads/analyse";
import { isJudgeConfigured, judgeSite, type JudgeOptions } from "@/lib/leads/judge";

const report: SiteReport = {
  verdict: "basic",
  summary: "A short page",
  platform: "unknown",
  estimatedYear: null,
  https: true,
  mobileFriendly: true,
  onlineBooking: false,
  onePage: true,
  phoneOnSite: true,
  addressOnSite: false,
  staffNamed: false,
  pointers: [],
};

const business = { name: "Test Cuts", category: "barber", rating: 4.2, reviews: 8 };
const html = "<p>Prices on the door. Call the shop.</p>";

const good = {
  impression: "They cut hair. The page lists a phone number and little else.",
  quality: "plain",
  offer: "website",
  offerWhy: "A client cannot book on the page.",
  found: ["Phone number is on the page"],
  talkingPoints: ["Mention the phone number"],
};

function chatResponse(content: string, status = 200): Response {
  return new Response(JSON.stringify({ choices: [{ finish_reason: "stop", message: { content } }] }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function run(env: Record<string, string | undefined>, extra: Partial<JudgeOptions> = {}) {
  return judgeSite(business, report, html, { env, ...extra });
}

describe("lead website scoring provider", () => {
  it("is configured for Claude, or for DeepSeek only when the key is set", () => {
    expect(isJudgeConfigured({})).toBe(false);
    expect(isJudgeConfigured({ ANTHROPIC_API_KEY: "sk-ant" })).toBe(true);
    expect(isJudgeConfigured({ LEADS_AI_PROVIDER: "deepseek" })).toBe(false);
    expect(isJudgeConfigured({ LEADS_AI_PROVIDER: "deepseek", DEEPSEEK_API_KEY: "sk-deep" })).toBe(true);
  });

  it("calls DeepSeek for a public page when the provider is deepseek", async () => {
    const fetchImpl = vi.fn(async (url: string, init?: RequestInit) => {
      expect(url).toBe(DEEPSEEK_CHAT_URL);
      const body = JSON.parse(String(init?.body)) as {
        model: string;
        response_format: { type: string };
        messages: { content: string }[];
      };
      expect(body.model).toBe(DEEPSEEK_MODEL);
      expect(body.response_format.type).toBe("json_object");
      const user = body.messages.map((m) => m.content).join("\n");
      expect(user).toContain("Test Cuts");
      expect(user).toContain("Prices on the door");
      expect(user).not.toContain("client@secret.test");
      expect(String(init?.body)).not.toContain("sk-deep-leads");
      return chatResponse(JSON.stringify(good));
    });
    const claude = vi.fn(async () => JSON.stringify(good));
    const judged = await run(
      { LEADS_AI_PROVIDER: "deepseek", DEEPSEEK_API_KEY: "sk-deep-leads", ANTHROPIC_API_KEY: "sk-ant" },
      { fetchImpl, claude },
    );
    expect(fetchImpl).toHaveBeenCalledTimes(1);
    expect(claude).not.toHaveBeenCalled();
    expect(judged?.offer).toBe("website");
    expect(judged?.quality).toBe("plain");
  });

  it("falls back to Claude once when DeepSeek errors or returns bad JSON", async () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchImpl = vi.fn()
      .mockResolvedValueOnce(new Response("no", { status: 502 }))
      .mockResolvedValueOnce(chatResponse("{not json"));
    const claude = vi.fn(async () => JSON.stringify(good));
    const env = { LEADS_AI_PROVIDER: "deepseek", DEEPSEEK_API_KEY: "sk-deep-leads", ANTHROPIC_API_KEY: "sk-ant" };

    const first = await run(env, { fetchImpl, claude });
    const second = await run(env, { fetchImpl, claude });
    err.mockRestore();

    expect(first?.impression).toContain("They cut hair");
    expect(second?.offer).toBe("website");
    expect(claude).toHaveBeenCalledTimes(2);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
  });

  it("uses Claude and does not call DeepSeek when the key is missing or the provider is claude", async () => {
    const fetchImpl = vi.fn();
    const claude = vi.fn(async () => JSON.stringify(good));
    const missing = await run({ LEADS_AI_PROVIDER: "deepseek", ANTHROPIC_API_KEY: "sk-ant" }, { fetchImpl, claude });
    const claudeProvider = await run(
      { LEADS_AI_PROVIDER: "claude", DEEPSEEK_API_KEY: "sk-deep-leads", ANTHROPIC_API_KEY: "sk-ant" },
      { fetchImpl, claude },
    );
    expect(missing?.quality).toBe("plain");
    expect(claudeProvider?.offer).toBe("website");
    expect(fetchImpl).not.toHaveBeenCalled();
    expect(claude).toHaveBeenCalledTimes(2);
  });
});
