/**
 * Sends a plain-text email through Resend. Server only.
 * `EMAIL_FROM` must be an address on a domain verified in Resend (bookfront.ca).
 * Returns false instead of throwing, so callers decide what a failed email means.
 */
export interface OutgoingEmail {
  to: string[];
  subject: string;
  text: string;
  replyTo?: string;
  /** Files to attach (Resend takes base64 content). */
  attachments?: { filename: string; content: string }[];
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
        from: process.env.EMAIL_FROM || "Bookfront <onboarding@resend.dev>",
        to: email.to,
        subject: email.subject,
        text: email.text,
        ...(email.replyTo ? { reply_to: email.replyTo } : {}),
        ...(email.attachments?.length ? { attachments: email.attachments } : {}),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) console.error("[email] resend failed", res.status, await res.text());
    return res.ok;
  } catch (err) {
    console.error("[email] resend unreachable", err);
    return false;
  }
}
