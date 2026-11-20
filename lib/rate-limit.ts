/**
 * A small in-memory limiter for public form routes (one container, so memory is enough).
 * It slows a script hammering a route; it is not a security boundary.
 */
const hits = new Map<string, number[]>();

export function allowRequest(key: string, max: number, windowMs: number, now: number = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) hits.clear();
  return true;
}

/**
 * The caller's address. Cloudflare's CF-Connecting-IP first (a client cannot set it through the
 * proxy); else the LAST X-Forwarded-For entry, which our own proxy (Traefik) appended — the first
 * entries are whatever the client sent; else X-Real-IP.
 */
export function clientIp(headers: Headers): string {
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf) return cf;
  const last = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean).at(-1);
  return last || headers.get("x-real-ip")?.trim() || "unknown";
}
