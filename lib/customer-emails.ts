/**
 * The emails Bookfront sends to a customer: one when they pay, one when we have their build
 * details. Stripe sends the receipt separately. Pure: no network, no env reads.
 */
import { orderedKinds, type SignupRecord } from "@/lib/signup-notify";
import { requestNumber } from "@/lib/signup-sms";
import { AI_RECEPTIONIST as AI, CANCEL, CHRISTMAS_PREPAID_MONTHS, PRICING, PROMO_CODES, matchPromoCodeWord } from "@/lib/pricing";

const SIGN_OFF = [
  "",
  `Questions? Reply to this email or call ${PRICING.phoneDisplay}.`,
  `Prefer to talk to a person? Book a free 15-minute call: ${PRICING.bookCallHref}`,
  "",
  "Harpreet",
  "Bookfront · bookfront.ca",
];

/** Sent when a checkout is paid. `appUrl` has no trailing slash. */
export function buildWelcomeEmail(record: SignupRecord, appUrl: string): { subject: string; text: string } {
  const test = record.mode === "test" ? "[TEST] " : "";
  const name = record.owner_name.trim().split(/\s+/)[0] || "there";
  const kinds = orderedKinds(record.ordered);
  // Only an order that names the AI and no website is AI-only; anything unrecognised gets the website text.
  const website = kinds.website || !kinds.ai;
  const hasAI = kinds.ai;
  const promo = matchPromoCodeWord(record.code);
  const codeLabel = record.code.trim() || promo?.code || "";
  const aiMinutesLine = !hasAI
    ? ""
    : promo
      ? `Included AI minutes: ${AI.baseMinutes} minutes a month + ${AI.bonusMinutes} bonus minutes with ${codeLabel} (${AI.baseMinutes + AI.bonusMinutes} minutes a month).`
      : `Included AI minutes: ${AI.baseMinutes} minutes a month.`;
  const detailsUrl = `${appUrl}/onboarding?session_id=${encodeURIComponent(record.stripe_session)}`;
  const lines = [
    `Hi ${name},`,
    "",
    `Thank you for signing up${record.business_name ? ` ${record.business_name}` : ""} with Bookfront. We have your order and your payment.`,
    "",
    `Your request number: ${requestNumber(record.stripe_session)}`,
    `You ordered: ${record.ordered}`,
    aiMinutesLine,
    `Paid today: ${record.paid_today}`,
    record.first_monthly_charge
      ? kinds.prepaid
        ? `Today you paid your setup and your first ${CHRISTMAS_PREPAID_MONTHS} months (the ${codeLabel || PROMO_CODES.prepaid} prepaid year, ${PRICING.prepaidOffPercent}% off). Your first monthly charge, at the regular price: ${record.first_monthly_charge}. Changed your mind? Cancel within ${CANCEL.days} days and we refund you in full.`
        : promo?.kind === "monthly_50"
          ? `Today you paid ${PRICING.monthlyOffPercent}% off your setup and your first month (${codeLabel}). Your next monthly charge (${PRICING.monthlyOffPercent}% off for your first ${PRICING.promoMonths} months, cancel anytime; then regular price): ${record.first_monthly_charge}. Changed your mind? Cancel within ${CANCEL.days} days and we refund you in full.`
          : `Today you paid your setup and your first month. Your next monthly charge: ${record.first_monthly_charge}. Changed your mind? Cancel within ${CANCEL.days} days and we refund you in full.`
      : "",
    "Your receipt comes in a separate email from our payment provider, Stripe. It may show \"Link\" as the sender. On your card statement the charge has BOOKFRONT in its name.",
    "",
    "What happens next:",
    website
      ? `1. Send us your business details, team, hours, services and prices, if you have not yet: ${detailsUrl} (or reply to this email with them, or book a call and tell us)`
      : "1. We email you within 1 business day to collect your hours, services, prices and the questions callers ask most.",
    website ? "2. We build your website and send you a link to review it." : "2. We set up your Custom AI Receptionist and send you a number to test.",
    "3. You tell us what to change, then we go live.",
    "",
    `You accepted our Terms of Service on ${record.date}: ${appUrl}/terms`,
    `Refund and cancellation policy: ${appUrl}/refund`,
    `What you get and when: ${appUrl}/what-you-get`,
    ...SIGN_OFF,
  ];
  return { subject: `${test}Welcome to Bookfront: we have your order`, text: lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n") };
}

/** Sent when the customer submits the details form. */
export function buildDetailsReceivedEmail(businessName: string, teamCount: number, test = false, ownerName = ""): { subject: string; text: string } {
  const first = ownerName.trim().split(/\s+/)[0];
  const lines = [
    first ? `Hi ${first},` : "Hi,",
    "",
    `We have the details for ${businessName}: ${teamCount} team member${teamCount === 1 ? "" : "s"}, with hours, services and prices.`,
    `We start your build now and email you a link to review it. Standard delivery is ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days from today.`,
    "",
    "Need to change something you sent? Reply to this email with the change.",
    ...SIGN_OFF,
  ];
  return { subject: `${test ? "[TEST] " : ""}We have your details, ${businessName}`, text: lines.join("\n") };
}
