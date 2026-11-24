/**
 * Texts people send back to our VoIP.ms number (WEB-043): STOP, START, HELP and anything else.
 * VoIP.ms calls our /api/sms/voipms URL for each one. Server only.
 */
import { dbDelete, dbInsert, dbInsertIgnore, dbUpdate } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { displayPhone, normalisePhone, sendSmsVoipms } from "@/lib/sms";

export type InboundKind = "stop" | "start" | "help" | "reply";

const STOP_WORDS = new Set(["STOP", "STOPALL", "UNSUBSCRIBE", "CANCEL", "END", "QUIT"]);
const START_WORDS = new Set(["START", "UNSTOP"]);
const HELP_WORDS = new Set(["HELP", "INFO"]);

/** Carrier rule: the keyword is the whole message, any case, ignoring punctuation around it. */
export function classifyInbound(message: string): InboundKind {
  const word = message.trim().replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "").toUpperCase();
  if (STOP_WORDS.has(word)) return "stop";
  if (START_WORDS.has(word)) return "start";
  if (HELP_WORDS.has(word)) return "help";
  return "reply";
}

export const STOP_REPLY = "Bookfront: You're unsubscribed and won't get more texts from this number. Reply START to opt back in.";
export const START_REPLY = "Bookfront: You're opted back in to booking texts. Reply STOP to opt out.";
export const HELP_REPLY = "Bookfront: Booking texts for a demo shop. Questions: hello@bookfront.ca. Reply STOP to opt out.";

export async function handleInbound(from: string, message: string): Promise<{ kind: InboundKind; ok: boolean }> {
  const phone = normalisePhone(from);
  if (!phone) return { kind: "reply", ok: false };
  const kind = classifyInbound(message);
  const enc = encodeURIComponent;
  const log = (logKind: string, body: string, ok = true, error: string | null = null) =>
    dbInsert("sms_log", { kind: logKind, to_phone: phone, body, provider: "voipms", ok, error }).catch((err) => console.error("[inbound] sms_log failed", err));

  await log(`inbound_${kind}`, message.slice(0, 500));

  if (kind === "stop") {
    await dbInsertIgnore("sms_optouts", { phone }, "phone");
    await dbUpdate("demo_bookings", `phone=eq.${enc(phone)}`, { sms_consent: false, updated_at: new Date().toISOString() }).catch(() => undefined);
    const sent = await sendSmsVoipms(phone, STOP_REPLY);
    await log("stop_reply", STOP_REPLY, sent.ok, sent.error ?? null);
  } else if (kind === "start") {
    await dbDelete("sms_optouts", `phone=eq.${enc(phone)}`);
    // An explicit START is a fresh opt-in for the bookings they still have coming up.
    await dbUpdate("demo_bookings", `phone=eq.${enc(phone)}&status=neq.cancelled&starts_at=gt.${enc(new Date().toISOString())}`, {
      sms_consent: true,
      sms_consent_at: new Date().toISOString(),
    }).catch(() => undefined);
    const sent = await sendSmsVoipms(phone, START_REPLY);
    await log("start_reply", START_REPLY, sent.ok, sent.error ?? null);
  } else if (kind === "help") {
    const sent = await sendSmsVoipms(phone, HELP_REPLY);
    await log("help_reply", HELP_REPLY, sent.ok, sent.error ?? null);
  } else {
    // A real reply: forward it so a person sees it (the portal also forwards texts to email).
    await sendEmail({
      to: notifyRecipients(),
      subject: `Text reply from ${displayPhone(phone)}`,
      text: `${displayPhone(phone)} texted the demo-shop number:\n\n${message.slice(0, 500)}`,
    }).catch(() => undefined);
  }
  return { kind, ok: true };
}
