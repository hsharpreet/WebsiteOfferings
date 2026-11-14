/**
 * Sends a text from Bookfront's own toll-free number through Twilio (REST over fetch). Server only.
 * Only Canadian and US numbers are accepted, so a public form can never be used to text
 * expensive international destinations.
 */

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

export async function sendSms(to: string, body: string): Promise<SmsResult> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;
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
    });
    const json = (await res.json()) as { sid?: string; code?: number; message?: string };
    if (!res.ok) {
      console.error("[sms] twilio refused", res.status, json.code, json.message);
      return { ok: false, error: String(json.code ?? res.status) };
    }
    return { ok: true, sid: json.sid };
  } catch (err) {
    console.error("[sms] twilio unreachable", err);
    return { ok: false, error: "unreachable" };
  }
}
