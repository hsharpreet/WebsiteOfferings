import { NextResponse, type NextRequest } from "next/server";
import { getStripe } from "@/lib/stripe";
import { buildSignupEmail, buildSignupRecord, type PaidSession } from "@/lib/signup-notify";
import { dbInsertIgnoreCreated, isDbConfigured } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { buildWelcomeEmail } from "@/lib/customer-emails";
import { sendSignupThankYouAfterResponse } from "@/lib/signup-sms";

/**
 * Stripe calls this when a checkout is paid. We tell ourselves about the new customer two ways:
 * an email (Resend) and a row for the tracker spreadsheet (SIGNUP_WEBHOOK_URL, an n8n webhook).
 * Nothing is trusted until the Stripe signature is verified against STRIPE_WEBHOOK_SECRET.
 * Stripe retries on a non-2xx answer, so we answer 500 only when every channel failed.
 *
 * WEB-032: only a paid session counts (checkout.session.completed with payment_status "paid" or
 * "no_payment_required", or checkout.session.async_payment_succeeded for delayed methods). The
 * sign-up row is inserted first; emails and the tracker row go out only when that insert created a
 * new row, so a redelivered event (or completed + async_payment_succeeded) notifies once.
 */

const PAID_STATUSES = new Set(["paid", "no_payment_required"]);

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

/**
 * Our own copy of the sign-up (table `signups`, unique on stripe_session).
 * "new" = this delivery created the row; "duplicate" = already handled; "unsaved" = no database or
 * it failed, so we cannot tell and notify anyway (a missed sale is worse than a second email).
 */
async function saveSignup(record: ReturnType<typeof buildSignupRecord>): Promise<"new" | "duplicate" | "unsaved"> {
  if (!isDbConfigured()) return "unsaved";
  try {
    const created = await dbInsertIgnoreCreated(
      "signups",
      { stripe_session: record.stripe_session, mode: record.mode, business_name: record.business_name, email: record.email, record },
      "stripe_session",
    );
    return created ? "new" : "duplicate";
  } catch (err) {
    console.error("[webhook] sign-up not saved", err);
    return "unsaved";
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

  if (event.type === "checkout.session.async_payment_failed") {
    // A delayed payment (e.g. a bank debit) failed: no sale. Stripe emails the customer.
    console.warn("[webhook] async payment failed", event.data.object.id);
    return NextResponse.json({ received: true });
  }
  if (event.type !== "checkout.session.completed" && event.type !== "checkout.session.async_payment_succeeded") {
    return NextResponse.json({ received: true });
  }

  const session = event.data.object;
  if (!PAID_STATUSES.has(session.payment_status)) {
    // Completed but not paid yet (delayed method): async_payment_succeeded follows if it clears.
    console.info("[webhook] checkout not paid yet", session.id, session.payment_status);
    return NextResponse.json({ received: true });
  }

  const record = buildSignupRecord(session as unknown as PaidSession);
  const saved = await saveSignup(record);
  if (saved === "duplicate") return NextResponse.json({ received: true, duplicate: true });

  const { subject, text } = buildSignupEmail(record);
  const results = await Promise.allSettled([sendEmail({ to: notifyRecipients(), subject, text, replyTo: record.email || undefined }), sendToTracker(record)]);
  const anyOk = saved === "new" || results.some((r) => r.status === "fulfilled" && r.value);
  if (!anyOk) {
    console.error("[webhook] sign-up not delivered anywhere", record.stripe_session);
    return NextResponse.json({ error: "notify_failed" }, { status: 500 });
  }
  // WEB-012: thank-you text, only for a sign-up this delivery just created (so once), opt-in only, after we answer Stripe.
  if (saved === "new") sendSignupThankYouAfterResponse(record);
  // The customer's own confirmation, from us. Stripe sends the receipt. Best effort.
  if (record.email) {
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL || "https://bookfront.ca").replace(/\/$/, "");
    const welcome = buildWelcomeEmail(record, appUrl);
    await sendEmail({ to: [record.email], subject: welcome.subject, text: welcome.text, replyTo: "hello@bookfront.ca" });
  }
  return NextResponse.json({ received: true });
}
