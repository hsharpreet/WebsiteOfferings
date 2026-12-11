import { BlockList, isIP } from "node:net";

/**
 * A small in-memory limiter for public form routes (one container, so memory is enough).
 * It slows a script hammering a route; it is not a security boundary.
 */
const hits = new Map<string, number[]>();
export const MAX_KEYS = 5000;

export function allowRequest(key: string, max: number, windowMs: number, now: number = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  const allowed = recent.length < max;
  if (allowed) recent.push(now);
  // Re-insert so the map stays ordered from least to most recently used.
  hits.delete(key);
  hits.set(key, recent);
  // Drop the oldest only: clearing everything would reset every limit at once.
  if (hits.size > MAX_KEYS) hits.delete(hits.keys().next().value as string);
  return allowed;
}

/** Cloudflare's published edge ranges (https://www.cloudflare.com/ips/). */
const CLOUDFLARE_RANGES = [
  "173.245.48.0/20",
  "103.21.244.0/22",
  "103.22.200.0/22",
  "103.31.4.0/22",
  "141.101.64.0/18",
  "108.162.192.0/18",
  "190.93.240.0/20",
  "188.114.96.0/20",
  "197.234.240.0/22",
  "198.41.128.0/17",
  "162.158.0.0/15",
  "104.16.0.0/13",
  "104.24.0.0/14",
  "172.64.0.0/13",
  "131.0.72.0/22",
  "2400:cb00::/32",
  "2606:4700::/32",
  "2803:f800::/32",
  "2405:b500::/32",
  "2405:8100::/32",
  "2a06:98c0::/29",
  "2c0f:f248::/32",
];

const cloudflare = new BlockList();
for (const range of CLOUDFLARE_RANGES) {
  const [net, bits] = range.split("/");
  cloudflare.addSubnet(net, Number(bits), net.includes(":") ? "ipv6" : "ipv4");
}

function isCloudflare(address: string): boolean {
  const version = isIP(address);
  return version !== 0 && cloudflare.check(address, version === 4 ? "ipv4" : "ipv6");
}

/**
 * The caller's address.
 * The address the app trusts is the LAST X-Forwarded-For entry, which our own proxy (Traefik)
 * appended (earlier entries are whatever the client sent); else X-Real-IP, also set by Traefik.
 * CF-Connecting-IP is used only when that trusted address is a Cloudflare edge, because anyone who
 * reaches the server directly can type that header.
 */
export function clientIp(headers: Headers): string {
  const last = headers.get("x-forwarded-for")?.split(",").map((s) => s.trim()).filter(Boolean).at(-1);
  const peer = last || headers.get("x-real-ip")?.trim() || "";
  const cf = headers.get("cf-connecting-ip")?.trim();
  if (cf && isCloudflare(peer)) return cf;
  return peer || "unknown";
}
