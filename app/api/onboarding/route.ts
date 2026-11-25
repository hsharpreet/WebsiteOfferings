import { NextResponse, type NextRequest } from "next/server";
import { dbInsert, isDbConfigured } from "@/lib/db";
import { notifyRecipients, sendEmail } from "@/lib/email";
import { buildOnboardingEmail, cleanOnboarding, onboardingProblems, type PaidContext } from "@/lib/onboarding-details";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { buildDetailsReceivedEmail } from "@/lib/customer-emails";
import { buildSignupRecord, customerSubject, paidTeamTotalFromMetadata, signupLines, type PaidSession } from "@/lib/signup-notify";

/**
 * The customer's build details (team, hours, services) after payment. We email them to
 * ourselves in one message. When the customer arrives from the payment page, the Stripe session
 * id ties the details to the paid sign-up; the session is read from Stripe, never trusted as sent.
 */
export async function POST(req: NextRequest) {
  if (!allowRequest(`onboarding:${clientIp(req.headers)}`, 6, 10 * 60 * 1000)) {
    return NextResponse.json({ error: "too_many" }, { status: 429 });
  }

  const raw = await req.text();
  if (raw.length > 60_000) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }

  const details = cleanOnboarding(body);
  const problems = onboardingProblems(details);
  if (problems.length > 0) return NextResponse.json({ error: "incomplete", problems }, { status: 400 });

  const paid: PaidContext = {};
  let ownerName = "";
  const sessionId = typeof body.sessionId === "string" && /^cs_[A-Za-z0-9_]{10,200}$/.test(body.sessionId) ? body.sessionId : "";
  if (sessionId && isStripeConfigured()) {
    try {
      const session = await getStripe().checkout.sessions.retrieve(sessionId);
      if (session.payment_status === "paid" || session.status === "complete") {
        paid.stripeSession = session.id;
        paid.paidBusinessName = session.metadata?.business_name ?? "";
        paid.paidEmail = session.customer_details?.email ?? session.customer_email ?? "";
        paid.test = !session.livemode;
        const record = buildSignupRecord(session as unknown as PaidSession);
        paid.signupLines = signupLines(record);
        ownerName = record.owner_name;
        paid.subject = customerSubject(record);
        paid.paidTeamCount = paidTeamTotalFromMetadata(session.metadata);
      }
    } catch {
      // An unknown session id just means the details arrive unmatched.
    }
  }

  const { subject, text } = buildOnboardingEmail(details, paid);
  // Emailed to us and kept in the database (table `onboarding_details`); one of the two is enough.
  const [sent, saved] = await Promise.all([
    sendEmail({ to: notifyRecipients(), subject, text, replyTo: details.email }),
    isDbConfigured()
      ? dbInsert("onboarding_details", { stripe_session: paid.stripeSession ?? null, business_name: details.businessName, email: details.email, details })
          .then(() => true)
          .catch((err) => {
            console.error("[onboarding] details not saved", err);
            return false;
          })
      : Promise.resolve(false),
  ]);
  if (!sent && !saved) {
    console.error("[onboarding] details not delivered", details.businessName);
    return NextResponse.json({ error: "not_sent" }, { status: 502 });
  }
  // The customer's own copy, only for a paid sign-up and only to the address that paid. Anyone can
  // post to this route, so we never email an address a stranger typed. Best effort.
  if (paid.stripeSession && paid.paidEmail) {
    const receipt = buildDetailsReceivedEmail(details.businessName, details.team.length, paid.test, ownerName);
    await sendEmail({ to: [paid.paidEmail], subject: receipt.subject, text: receipt.text, replyTo: "hello@bookfront.ca" });
  }
  return NextResponse.json({ ok: true });
}
