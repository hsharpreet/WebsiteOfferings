import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import { buildSignupEmail, buildSignupRecord, type PaidSession } from "@/lib/signup-notify";
import { dbInsertIgnore, isDbConfigured } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { buildWelcomeEmail } from "@/lib/customer-emails";

/**
 * Stripe calls this when a checkout is paid. We tell ourselves about the new customer two ways:
 * an email (Resend) and a row for the tracker spreadsheet (SIGNUP_WEBHOOK_URL, an n8n webhook).
 * Nothing is trusted until the Stripe signature is verified against STRIPE_WEBHOOK_SECRET.
 * Stripe retries on a non-2xx answer, so we answer 500 only when every channel failed.
 */

async function sendToTracker(record: unknown): Promise<boolean> {
  const url = process.env.SIGNUP_WEBHOOK_URL;
  if (!url) return false;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });
  if (!res.ok) console.error("[webhook] tracker failed", res.status);
  return res.ok;
}

/** Our own copy of the sign-up (table `signups`). Stripe may deliver an event twice; the second insert is ignored. */
async function saveSignup(record: ReturnType<typeof buildSignupRecord>): Promise<boolean> {
  if (!isDbConfigured()) return false;
  try {
    await dbInsertIgnore(
      "signups",
      { stripe_session: record.stripe_session, mode: record.mode, business_name: record.business_name, email: record.email, record },
      "stripe_session",
    );
    return true;
  } catch (err) {
    console.error("[webhook] sign-up not saved", err);
    return false;
  }
}

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: "not_configured" }, { status: 501 });

  const signature = req.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "no_signature" }, { status: 400 });

  let event;
  try {
    event = getStripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") return NextResponse.json({ received: true });

  const record = buildSignupRecord(event.data.object as unknown as PaidSession);
  const { subject, text } = buildSignupEmail(record);
  const results = await Promise.allSettled([sendEmail({ to: notifyRecipients(), subject, text, replyTo: record.email || undefined }), sendToTracker(record), saveSignup(record)]);
  const anyOk = results.some((r) => r.status === "fulfilled" && r.value);
  if (!anyOk) {
    console.error("[webhook] sign-up not delivered anywhere", record.stripe_session);
    return NextResponse.json({ error: "notify_failed" }, { status: 500 });
  }
  // The customer's own confirmation, from us. Stripe sends the receipt. Best effort.
  if (record.email) {
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
    const welcome = buildWelcomeEmail(record, appUrl);
    await sendEmail({ to: [record.email], subject: welcome.subject, text: welcome.text, replyTo: "hello@bookfront.ca" });
  }
  return NextResponse.json({ received: true });
}
