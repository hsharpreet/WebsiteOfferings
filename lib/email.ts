/**
 * Sends a plain-text email through Resend. Server only.
 * `EMAIL_FROM` must be an address on a domain verified in Resend (bookfront.ca).
 * Returns false instead of throwing, so callers decide what a failed email means.
 */
import { scrubText } from "@/lib/observability/scrub";
import { MAILING_ADDRESS, PRICING } from "@/lib/pricing";

export interface OutgoingEmail {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
  /** Overrides EMAIL_FROM for this message. */
  from?: string;
  bcc?: string[];
  /** Files to attach (Resend takes base64 content). */
  attachments?: { filename: string; content: string }[];
}

/**
 * Appends the CASL mailing-address footer to outgoing emails when MAILING_ADDRESS is set.
 * When empty, returns `text` untouched (no trailing blank line).
 */
export function appendEmailFooter(text: string, address: string = MAILING_ADDRESS): string {
  const trimmed = address.trim();
  if (!trimmed) return text;
  const body = text.trimEnd();
  return `${body}\n\n--\nBookfront (${PRICING.legalName})\n${trimmed}`;
}

/** Who gets internal notifications (new sign-ups, onboarding details, demo bookings). */
export function notifyRecipients(): string[] {
  return (process.env.SIGNUP_NOTIFY_TO || "hello@bookfront.ca").split(",").map((s) => s.trim()).filter(Boolean);
}

export async function sendEmail(email: OutgoingEmail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key || email.to.length === 0) return false;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: email.from || process.env.EMAIL_FROM || "Bookfront <onboarding@resend.dev>",
        to: email.to,
        ...(email.bcc?.length ? { bcc: email.bcc } : {}),
        subject: email.subject,
        text: appendEmailFooter(email.text),
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.attachments?.length ? { attachments: email.attachments } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    // Status and error name only: Resend's message can quote the recipient's address.
    if (!res.ok) {
      const reply = ((await res.json().catch(() => null)) ?? {}) as { name?: unknown };
      console.error("[email] resend failed", res.status, typeof reply.name === "string" ? scrubText(reply.name) : "");
    }
    return res.ok;
  } catch (err) {
    console.error("[email] resend unreachable", scrubText(String(err)));
    return false;
  }
}
