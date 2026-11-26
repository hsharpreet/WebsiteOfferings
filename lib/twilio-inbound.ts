/**
 * WEB-012: texts people send back to Bookfront's toll-free number. Signature check, keyword
 * handling, and the email that carries a reply to the owner. Server only.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { dbInsert, dbSelect, isDbConfigured } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { normalisePhone } from "@/lib/sms";
import { BOOKFRONT_HELP_REPLY, BOOKFRONT_STOP_REPLY } from "@/lib/sms-templates";
import { requestNumber } from "@/lib/signup-sms";

/** Twilio's X-Twilio-Signature: base64 HMAC-SHA1 of the full URL plus every POST field (sorted by name) as name+value. */
export function twilioSignature(authToken: string, url: string, params: Record<string, string>): string {
  const data = Object.keys(params).sort().reduce((acc, k) => acc + k + params[k], url);
  return createHmac("sha1", authToken).update(data).digest("base64");
}

export function validTwilioSignature(authToken: string, url: string, params: Record<string, string>, given: string | null): boolean {
  if (!given) return false;
  const a = Buffer.from(twilioSignature(authToken, url, params));
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

export type Keyword = "stop" | "start" | "help" | null;

/** Twilio's standard English keywords (case-insensitive, whole message). */
export function keywordOf(body: string): Keyword {
  const w = body.trim().toUpperCase();
  if (["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"].includes(w)) return "stop";
  if (["START", "YES", "UNSTOP"].includes(w)) return "start";
  if (w === "HELP" || w === "INFO") return "help";
  return null;
}

export const BOOKFRONT_START_REPLY = "Bookfront: You're subscribed again. Msg & data rates may apply. Reply STOP to opt out, HELP for help.";

export function keywordReply(k: Exclude<Keyword, null>): string {
  return k === "stop" ? BOOKFRONT_STOP_REPLY : k === "start" ? BOOKFRONT_START_REPLY : BOOKFRONT_HELP_REPLY;
}

export interface KnownSender {
  name: string;
  number: string;
  email: string;
  business: string;
}

/** Finds the sign-up whose phone matches (newest first). Null when unknown or the database is down. */
export async function findSignupByPhone(from: string): Promise<KnownSender | null> {
  const want = normalisePhone(from);
  if (!want || !isDbConfigured()) return null;
  try {
    const rows = await dbSelect<{ stripe_session: string; email: string; business_name: string; record: { phone?: string; owner_name?: string } }>(
      "signups",
      "select=stripe_session,email,business_name,record&order=created_at.desc&limit=300",
    );
    const hit = rows.find((r) => normalisePhone(r.record?.phone ?? "") === want);
    if (!hit) return null;
    return {
      name: (hit.record.owner_name ?? "").trim() || hit.business_name || "a customer",
      number: requestNumber(hit.stripe_session),
      email: hit.email,
      business: hit.business_name,
    };
  } catch (err) {
    console.error("[sms-inbound] sign-up lookup failed", err);
    return null;
  }
}

export function buildReplyEmail(from: string, body: string, who: KnownSender | null, kind: "reply" | "help" = "reply") {
  const label = who ? `${who.name} (#${who.number})` : `${from} (no matching sign-up)`;
  const head = kind === "help" ? "Text HELP from" : "Text reply from";
  return {
    subject: kind === "help" ? `${head} ${label}` : `${head} ${label}: ${body.replace(/\s+/g, " ").slice(0, 60)}`,
    text: [
      `${head} ${label}: ${body}`,
      "",
      `Phone: ${from}`,
      who?.business ? `Business: ${who.business}` : "",
      who?.email ? `Email: ${who.email} (replying to this email goes to them)` : "Email: not known",
      "",
      "They texted Bookfront's toll-free number. To answer, email or call them.",
    ].filter((l, i, a) => l !== "" || a[i - 1] !== "").join("\n"),
    replyTo: who?.email || undefined,
  };
}

/** Handles one verified inbound text. Returns the text to reply with, or null for no reply. */
export async function handleInboundText(from: string, body: string, messageSid?: string): Promise<{ reply: string | null }> {
  const k = keywordOf(body);
  if (isDbConfigured()) {
    const phone = normalisePhone(from) ?? from.trim();
    await dbInsert("sms_log", {
      kind: k ? `inbound_${k}` : "inbound_reply",
      to_phone: phone,
      body: body.slice(0, 500),
      provider: "twilio",
      twilio_sid: messageSid || null,
      ok: true,
      error: null,
    }).catch((err) => console.error("[sms-inbound] sms_log failed", err));
  }
  // Twilio's own opt-out handling already answers STOP/START/HELP on this number unless it is turned off
  // (then set TWILIO_REPLY_KEYWORDS=1 and we answer). Never both, so no double reply.
  const reply = k && process.env.TWILIO_REPLY_KEYWORDS === "1" ? keywordReply(k) : null;
  if (k === "stop" || k === "start") {
    console.info("[sms-inbound] keyword", k);
    return { reply };
  }
  const who = await findSignupByPhone(from);
  const mail = buildReplyEmail(from, body, who, k === "help" ? "help" : "reply");
  const ok = await sendEmail({ to: notifyRecipients(), subject: mail.subject, text: mail.text, replyTo: mail.replyTo });
  if (!ok) console.error("[sms-inbound] reply email not delivered");
  return { reply };
}
