/**
 * Short links on our own domain: bookfront.ca/b/<code> -> a full URL, with an expiry and a click
 * count (WEB-044). Used inside texts to keep them short. Server only (service-role database).
 */
import { randomInt } from "node:crypto";
import { dbInsert, dbSelect, dbUpdate } from "@/lib/db";

/** No 0/o/1/l/i: easy to read out and hard to mistype. */
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const CODE = /^[a-z0-9]{4,12}$/;

export function newCode(length = 6): string {
  let out = "";
  for (let i = 0; i < length; i++) out += ALPHABET[randomInt(ALPHABET.length)];
  return out;
}

export function isCode(value: string): boolean {
  return CODE.test(value);
}

export function appBase(): string {
  return (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
}

/** What goes inside a text: no https://, so it stays short ("bookfront.ca/b/x7k2p"). */
export function shortDisplay(code: string): string {
  return `${appBase().replace(/^https?:\/\//, "")}/b/${code}`;
}

/** Makes a link; retries on the rare code clash. */
export async function createShortLink(url: string, expiresAt: Date): Promise<string> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    const code = newCode();
    try {
      await dbInsert("short_links", { code, url, expires_at: expiresAt.toISOString() });
      return code;
    } catch (err) {
      lastError = err; // most likely a duplicate code: try another
    }
  }
  throw lastError;
}

export async function extendShortLink(code: string, expiresAt: Date): Promise<void> {
  if (!isCode(code)) return;
  await dbUpdate("short_links", `code=eq.${code}`, { expires_at: expiresAt.toISOString() });
}

/** The target URL while the link is live, counting the click. Null when unknown or expired. */
export async function resolveShortLink(code: string, now: Date = new Date()): Promise<string | null> {
  if (!isCode(code)) return null;
  const rows = await dbSelect<{ url: string; expires_at: string; clicks: number }>("short_links", `code=eq.${code}&select=url,expires_at,clicks`);
  const row = rows[0];
  if (!row || new Date(row.expires_at) <= now) return null;
  // Best effort: a failed count never blocks the redirect.
  await dbUpdate("short_links", `code=eq.${code}`, { clicks: row.clicks + 1, last_clicked_at: now.toISOString() }).catch(() => undefined);
  return row.url;
}
