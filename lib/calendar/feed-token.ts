import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Signed calendar-feed tokens (WEB-018 slice B). SERVER ONLY.
 * `base64url(payload).base64url(HMAC-SHA256(payload))`: the payload is readable (shop + staff id,
 * nothing personal) but cannot be changed or made without CALENDAR_FEED_SECRET.
 */

export interface FeedTarget {
  shop: string;
  /** A staff id, or "all" for the whole shop. */
  staffId: string;
}

type Env = Record<string, string | undefined>;

/** A shorter secret counts as unset. */
export const MIN_SECRET_LENGTH = 32;

function secretFrom(env: Env): string | null {
  const secret = env.CALENDAR_FEED_SECRET?.trim() ?? "";
  return secret.length >= MIN_SECRET_LENGTH ? secret : null;
}

export const feedConfigured = (env: Env = process.env): boolean => secretFrom(env) !== null;

/**
 * The shop's current link version; bumping it revokes every older link.
 * Constant until it can be saved with the shop settings (migration 0017, not applied yet).
 */
export async function feedVersion(shop: string): Promise<number> {
  void shop; // read per shop once it can be saved
  return 1;
}

const sign = (payload: string, secret: string) => createHmac("sha256", secret).update(payload).digest("base64url");

/** Null when no secret is set, so no link can be made. */
export function createFeedToken(target: FeedTarget, version: number, env: Env = process.env): string | null {
  const secret = secretFrom(env);
  if (!secret) return null;
  const payload = Buffer.from(JSON.stringify([target.shop, target.staffId, version])).toString("base64url");
  return `${payload}.${sign(payload, secret)}`;
}

/** Signature check only. The caller still compares `version` with `feedVersion(shop)`. */
export function readFeedToken(token: string, env: Env = process.env): (FeedTarget & { version: number }) | null {
  const secret = secretFrom(env);
  if (!secret || token.length > 512) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(payload, secret));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const [shop, staffId, version] = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as unknown[];
    if (typeof shop !== "string" || typeof staffId !== "string" || typeof version !== "number") return null;
    return { shop, staffId, version };
  } catch {
    return null;
  }
}
