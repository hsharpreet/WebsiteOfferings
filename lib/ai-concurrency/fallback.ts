/**
 * Retell cannot transfer from the inbound webhook response.
 * The documented forward for a number is fallback_number, and backup mode
 * (inbound_fallback_enabled) sends every new inbound call there.
 * We turn backup mode on while a business is at its cap, and off when a slot frees.
 * The saved agent is not edited. https://docs.retellai.com/api-references/update-phone-number
 */

export type FallbackChange = {
  retellPhone: string;
  shopPhone: string;
  enabled: boolean;
};

export function fallbackBody(change: FallbackChange): Record<string, string | boolean> {
  if (change.enabled) {
    return { fallback_number: change.shopPhone, inbound_fallback_enabled: true };
  }
  return { inbound_fallback_enabled: false };
}

export function fallbackUrl(retellPhone: string): string {
  return `https://api.retellai.com/update-phone-number/${encodeURIComponent(retellPhone)}`;
}

type FetchLike = (url: string, init: RequestInit) => Promise<Response>;

export async function applyRetellFallback(change: FallbackChange, apiKey = process.env.RETELL_API_KEY, fetchImpl: FetchLike = fetch): Promise<void> {
  if (!apiKey) throw new Error("RETELL_API_KEY is not set");
  const res = await fetchImpl(fallbackUrl(change.retellPhone), {
    method: "PATCH",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(fallbackBody(change)),
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`retell fallback ${res.status}: ${text.slice(0, 200)}`);
  }
}
