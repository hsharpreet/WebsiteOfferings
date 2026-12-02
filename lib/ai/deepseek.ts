/**
 * DeepSeek chat, OpenAI-compatible, fetch only. No new package.
 *
 * Allowed: a public business website (lead scoring) and an unreviewed site-copy draft.
 * Never send a paying shop's customers (names, phones, emails, appointments) or card data.
 * The caller decides. This file only posts the strings it is given.
 */
export const DEEPSEEK_CHAT_URL = "https://api.deepseek.com/chat/completions";
export const DEEPSEEK_BALANCE_URL = "https://api.deepseek.com/user/balance";
export const DEEPSEEK_MODEL = "deepseek-chat";

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

/** True only when the switch is exactly "deepseek" and a key is present. Anything else stays on Claude. */
export function deepseekSelected(provider: string | undefined, apiKey: string | undefined): boolean {
  return provider?.trim().toLowerCase() === "deepseek" && Boolean(apiKey?.trim());
}

export type DeepseekChatResult = { ok: true; text: string } | { ok: false; error: string };

export interface DeepseekBalance {
  isAvailable: boolean;
  currency: string;
  totalBalance: string;
  grantedBalance: string;
  toppedUpBalance: string;
}

function stripFences(raw: string): string {
  const trimmed = raw.trim();
  const match = /^```(?:json)?\s*\r?\n?([\s\S]*?)\r?\n?```\s*$/i.exec(trimmed);
  return match ? match[1].trim() : trimmed;
}

/** Tests must pass a mock. A missing mock under Vitest never hits the network. */
function refuseLiveCallInTests(fetchImpl: FetchLike | undefined): boolean {
  return process.env.VITEST === "true" && fetchImpl == null;
}

/**
 * One chat completion. `json` asks for a JSON object (`response_format`).
 * The prompt must mention JSON or DeepSeek rejects that mode.
 * Returns the assistant text, or `{ ok: false }` on HTTP, network, or empty output.
 * The error string never includes the API key.
 */
export async function deepseekChat(input: {
  apiKey: string;
  system: string;
  user: string;
  maxTokens: number;
  json?: boolean;
  fetchImpl?: FetchLike;
}): Promise<DeepseekChatResult> {
  const apiKey = input.apiKey.trim();
  if (!apiKey) return { ok: false, error: "missing_key" };
  if (refuseLiveCallInTests(input.fetchImpl)) return { ok: false, error: "mocked_fetch_required" };

  const fetchImpl = input.fetchImpl ?? fetch;
  try {
    const res = await fetchImpl(DEEPSEEK_CHAT_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: "system", content: input.system },
          { role: "user", content: input.user },
        ],
        max_tokens: input.maxTokens,
        ...(input.json ? { response_format: { type: "json_object" } } : {}),
      }),
      redirect: "error",
      signal: AbortSignal.timeout(45_000),
    });
    if (!res.ok) return { ok: false, error: `HTTP ${res.status}` };
    const json = (await res.json()) as {
      choices?: Array<{ finish_reason?: string | null; message?: { content?: string | null } }>;
    };
    const choice = json.choices?.[0];
    if (choice?.finish_reason === "length") return { ok: false, error: "truncated" };
    const text = typeof choice?.message?.content === "string" ? stripFences(choice.message.content) : "";
    if (!text) return { ok: false, error: "empty" };
    return { ok: true, text };
  } catch (err) {
    const message = err instanceof Error ? err.message : "network";
    return { ok: false, error: apiKey ? message.split(apiKey).join("[key]") : message };
  }
}

/**
 * `GET https://api.deepseek.com/user/balance`. Prefers a USD row when several currencies come back.
 * Returns null when the key is missing, the call fails, or the body is not the documented shape.
 */
export async function getDeepseekBalance(
  apiKey: string,
  fetchImpl?: FetchLike,
): Promise<DeepseekBalance | null> {
  const key = apiKey.trim();
  if (!key) return null;
  if (refuseLiveCallInTests(fetchImpl)) return null;
  const call = fetchImpl ?? fetch;
  try {
    const res = await call(DEEPSEEK_BALANCE_URL, {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      redirect: "error",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) return null;
    return parseBalance(await res.json());
  } catch {
    return null;
  }
}

export function parseBalance(json: unknown): DeepseekBalance | null {
  if (!json || typeof json !== "object") return null;
  const root = json as { is_available?: unknown; balance_infos?: unknown };
  if (!Array.isArray(root.balance_infos) || root.balance_infos.length === 0) return null;
  const rows = root.balance_infos.filter((row) => row && typeof row === "object") as Array<Record<string, unknown>>;
  const row = rows.find((item) => item.currency === "USD") ?? rows[0];
  if (!row || typeof row.total_balance !== "string" || !row.total_balance.trim()) return null;
  return {
    isAvailable: root.is_available === true,
    currency: typeof row.currency === "string" ? row.currency : "",
    totalBalance: row.total_balance,
    grantedBalance: typeof row.granted_balance === "string" ? row.granted_balance : "0",
    toppedUpBalance: typeof row.topped_up_balance === "string" ? row.topped_up_balance : "0",
  };
}
