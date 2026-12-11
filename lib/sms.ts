/**
 * Sends a text from Bookfront's own toll-free number through Twilio (REST over fetch). Server only.
 * Only Canadian and US numbers are accepted, so a public form can never be used to text
 * expensive international destinations.
 */

import { scrubText } from "@/lib/observability/scrub";

/** "(403) 555-0199", "403.555.0199", "+1 403 555 0199" -> "+14035550199". Null when not a Canada/US number. */
export function normalisePhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  const ten = digits.length === 11 && digits.startsWith("1") ? digits.slice(1) : digits;
  // North American numbers: area code and exchange both start 2-9.
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(ten)) return null;
  // Premium-rate and special area codes we never text.
  if (/^(900|976|911|411|555)/.test(ten)) return null;
  return `+1${ten}`;
}

/** "+14035550199" -> "(403) 555-0199" */
export function displayPhone(e164: string): string {
  const m = /^\+1(\d{3})(\d{3})(\d{4})$/.exec(e164);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : e164;
}

export interface SmsResult {
  ok: boolean;
  sid?: string;
  /** Twilio's error code as text, e.g. "21610" when the person has replied STOP. */
  error?: string;
}

export function isSmsConfigured(): boolean {
  return Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
}

export async function sendSms(to: string, body: string, fromOverride?: string): Promise<SmsResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  // When a caller passes an explicit sender (e.g. a client shop), never silently fall back to Bookfront's 855.
  const from = fromOverride !== undefined ? fromOverride.trim() : process.env.TWILIO_FROM_NUMBER;
  if (!sid || !token || !from) return { ok: false, error: "not_configured" };
  if (!normalisePhone(to)) return { ok: false, error: "bad_number" };
  try {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ To: to, From: from, Body: body }),
      signal: AbortSignal.timeout(8000),
    });
    const json = (await res.json()) as { sid?: string; code?: number; message?: string };
    if (!res.ok) {
      console.error("[sms] twilio refused", res.status, json.code);
      return { ok: false, error: String(json.code ?? res.status) };
    }
    return { ok: true, sid: json.sid };
  } catch (err) {
    console.error("[sms] twilio unreachable", scrubText(String(err)));
    return { ok: false, error: "unreachable" };
  }
}

// ── VoIP.ms (demo-business texts; Bookfront's own texts stay on Twilio) ──
const VOIPMS_URL = "https://voip.ms/api/v1/rest.php";
/** VoIP.ms accepts at most 160 characters per sendSMS call. */
const VOIPMS_MAX = 160;
/**
 * VoIP.ms API timeout (35 s). Measured 6–30 s under load (21–30 s from server and laptop);
 * wait longer instead of aborting early, and never auto-retry a send because a timed-out
 * request may still have sent the text.
 */
export const VOIPMS_TIMEOUT_MS = 35_000;

function isTimeoutError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const e = err as { name?: unknown; code?: unknown; cause?: { name?: unknown; code?: unknown } };
  return (
    e.name === "TimeoutError" ||
    e.name === "AbortError" ||
    e.code === "ETIMEDOUT" ||
    e.cause?.name === "TimeoutError" ||
    e.cause?.code === "ETIMEDOUT"
  );
}

export function isVoipmsConfigured(): boolean {
  return Boolean(process.env.VOIPMS_API_USER && process.env.VOIPMS_API_PASSWORD && process.env.VOIPMS_DID);
}

/** Splits at spaces or newlines into pieces of at most `max` characters. */
export function splitForSms(body: string, max: number = VOIPMS_MAX): string[] {
  const parts: string[] = [];
  let rest = body.trim();
  while (rest.length > max) {
    let cut = Math.max(rest.lastIndexOf(" ", max), rest.lastIndexOf("\n", max));
    if (cut < max / 2) cut = max;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}

/** Sends one text from our VoIP.ms number. Same result shape as sendSms; `sid` is VoIP.ms's message id. */
export async function sendSmsVoipms(to: string, body: string): Promise<SmsResult> {
  const user = process.env.VOIPMS_API_USER;
  const password = process.env.VOIPMS_API_PASSWORD;
  const did = process.env.VOIPMS_DID?.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (!user || !password || !did) return { ok: false, error: "not_configured" };
  const e164 = normalisePhone(to);
  if (!e164) return { ok: false, error: "bad_number" };
  const ids: string[] = [];
  for (const message of splitForSms(body)) {
    try {
      // Multipart on purpose: VoIP.ms answers urlencoded POSTs with a SOAP XML fault.
      const form = new FormData();
      form.set("api_username", user);
      form.set("api_password", password);
      form.set("method", "sendSMS");
      form.set("did", did);
      form.set("dst", e164.slice(2));
      form.set("message", message);
      const res = await fetch(VOIPMS_URL, {
        method: "POST",
        body: form,
        signal: AbortSignal.timeout(VOIPMS_TIMEOUT_MS),
      });
      const text = await res.text();
      let json: { status?: string; sms?: number | string };
      try {
        json = JSON.parse(text) as { status?: string; sms?: number | string };
      } catch {
        console.error("[sms] voipms non-JSON reply", res.status);
        return { ok: false, error: "bad_reply" };
      }
      if (!res.ok || json.status !== "success") {
        console.error("[sms] voipms refused", res.status, json.status);
        return { ok: false, error: json.status ?? String(res.status) };
      }
      ids.push(String(json.sms ?? ""));
    } catch (err) {
      if (isTimeoutError(err)) {
        console.error("[sms] voipms timeout", scrubText(String(err)));
        return { ok: false, error: "sms_timeout" };
      }
      console.error("[sms] voipms unreachable", scrubText(String(err)));
      return { ok: false, error: "unreachable" };
    }
  }
  return { ok: true, sid: ids.join(",") };
}

/** Which demo booking a text belongs to. The 15-minute call stays on Twilio. */
export type DemoAppointmentType = "call_15" | "appt_30";

/**
 * Sender for a demo booking. Chosen by appointment type, never by whether the VoIP.ms keys exist.
 * `call_15` is always Twilio. `appt_30` is always VoIP.ms (the call returns not_configured if the keys are empty).
 */
export function providerForType(type: DemoAppointmentType): "twilio" | "voipms" {
  return type === "appt_30" ? "voipms" : "twilio";
}

export function sendDemoSms(to: string, body: string, type: DemoAppointmentType = "call_15"): Promise<SmsResult> {
  return providerForType(type) === "voipms" ? sendSmsVoipms(to, body) : sendSms(to, body);
}
