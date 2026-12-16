/**
 * Sends an email (plain text, plus HTML when given) through Resend. Server only.
 * `EMAIL_FROM` must be an address on a domain verified in Resend (bookfront.ca).
 * Returns false instead of throwing, so callers decide what a failed email means.
 */
import { scrubText } from "@/lib/observability/scrub";
import { PRICING } from "@/lib/pricing";

export interface OutgoingEmail {
  to: string[];
  subject: string;
  text: string;
  /** Optional HTML version; the text part is always sent too. */
  html?: string;
  replyTo?: string;
  /** Overrides EMAIL_FROM for this message. */
  from?: string;
  bcc?: string[];
  /** Files to attach (Resend takes base64 content). */
  attachments?: { filename: string; content: string }[];
}

/** Where the mailing address lives instead of in every email (the About page, Contact section). */
export const CONTACT_DETAILS_URL = "https://bookfront.ca/about#contact";

/**
 * Appends the sender footer to outgoing emails. The street address is not printed: CASL lets the
 * mailing address sit on a web page reached by a clear link in the message, so we link to it.
 * The unsubscribe line is part of each lead email body, not of this footer.
 */
export function appendEmailFooter(text: string): string {
  const body = text.trimEnd();
  return `${body}\n\n--\nBookfront (${PRICING.legalName}) · Contact details: ${CONTACT_DETAILS_URL}`;
}

/** The same footer for the HTML part, placed just before </body> when there is one. */
export function appendEmailFooterHtml(html: string): string {
  const style = "color:#6b655c";
  const footer = `<p style="max-width:600px;margin:12px auto 0;padding:0 20px;font-size:12px;line-height:1.5;${style}">Bookfront (${PRICING.legalName}) · Contact details: <a href="${CONTACT_DETAILS_URL}" style="${style}">${CONTACT_DETAILS_URL}</a></p>`;
  const end = html.lastIndexOf("</body>");
  return end === -1 ? html + footer : html.slice(0, end) + footer + html.slice(end);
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
        ...(email.html ? { html: appendEmailFooterHtml(email.html) } : {}),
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
