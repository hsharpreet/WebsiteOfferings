/**
 * Decides what to offer a business on the first call (a website, the AI receptionist, or both)
 * and writes the short script the caller reads from the card. Pure: no network.
 * Prices come from lib/pricing so a script never quotes a price the website does not show.
 */
import { AI_RECEPTIONIST as AI, PRICING, money } from "@/lib/pricing";
import type { SiteReport, SiteVerdict } from "@/lib/leads/analyse";

export type Offer = "website" | "ai_receptionist" | "both";

export const OFFER_LABEL: Record<Offer, string> = {
  website: "Offer: website",
  ai_receptionist: "Offer: AI receptionist",
  both: "Offer: website + AI receptionist",
};

export interface OfferAdvice {
  offer: Offer;
  /** One sentence the caller can read to understand why. */
  why: string;
}

/** A business with this many Google reviews is busy enough that calls go unanswered. */
const BUSY_REVIEWS = 60;

export function recommendOffer(report: Pick<SiteReport, "verdict" | "onlineBooking" | "unchecked">, reviews: number | null): OfferAdvice {
  const busy = (reviews ?? 0) >= BUSY_REVIEWS;
  if (report.unchecked) {
    return { offer: "both", why: "We could not read their website, so look at it first. If it is good and takes bookings, lead with the AI receptionist. If it is old or has no booking, lead with the website." };
  }
  const noSite: Partial<Record<SiteVerdict, string>> = {
    none: "They have no website",
    social_only: "They have no website of their own",
    broken: "Their website is not working",
    outdated: "Their website is old",
  };
  const reason = noSite[report.verdict];
  if (reason) {
    return busy
      ? { offer: "both", why: `${reason}, and with ${reviews} Google reviews they are busy enough to miss calls. Lead with the website and mention the AI receptionist.` }
      : { offer: "website", why: `${reason}. Lead with the website. Leave the AI receptionist for a later call.` };
  }
  if (report.verdict === "basic") {
    return report.onlineBooking
      ? { offer: "ai_receptionist", why: "Their website is simple but it already takes bookings. Ask about missed calls and lead with the AI receptionist." }
      : { offer: busy ? "both" : "website", why: `Their website works but clients cannot book on it.${busy ? ` With ${reviews} Google reviews they are also busy enough to miss calls.` : ""} Lead with online booking and reminder texts.` };
  }
  return { offer: "ai_receptionist", why: "Their website is in good shape, so do not offer a new one. Lead with the AI receptionist: who answers the phone when they are with a client or closed?" };
}

const websitePrice = () => `${money(PRICING.setupLaunch)} to set up and ${money(PRICING.monthlyLaunch)} a month for the first ${PRICING.launchMonths} months with the Christmas offer (regular ${money(PRICING.setupRegular)} and ${money(PRICING.monthlyRegular)} a month). The first month after going live is free.`;
const aiPrice = () => `${money(AI.setupLaunch)} to set up and ${money(AI.launchMonthly)} a month for the first ${PRICING.launchMonths} months with the Christmas offer (regular ${money(AI.setupFee)} and ${money(AI.regularMonthly)} a month), with ${AI.includedMinutes} minutes of calls included.`;

/** The price line for an offer, as a caller would say it. */
export function priceLine(offer: Offer): string {
  if (offer === "website") return `Website: ${websitePrice()}`;
  if (offer === "ai_receptionist") return `AI receptionist: ${aiPrice()}`;
  return `Website: ${websitePrice()} AI receptionist: ${aiPrice()} It is ${AI.bundleOffPercent}% cheaper each month with a website.`;
}

/**
 * The call, in order, for one business. `openingLine` is the line already on the card.
 * Every bullet is something to say or ask; the caller does not need the Playbook tab open.
 */
export function callScript(name: string, report: Pick<SiteReport, "verdict" | "onlineBooking">, advice: OfferAdvice, openingLine: string): string[] {
  const ask: Record<Offer, string> = {
    website: "Ask: \"How do most of your clients book with you right now?\" Then listen.",
    ai_receptionist: "Ask: \"What happens to calls when you are with a client, or after you close?\" Then listen.",
    both: "Ask: \"How do most of your clients book with you right now, and what happens to calls when you are with a client?\" Then listen.",
  };
  const pitch: Record<Offer, string> = {
    website: "Say: \"We build websites for local businesses with online booking and reminder texts built in. We do all the work and look after it, so there is no software for you to learn.\"",
    ai_receptionist: "Say: \"Your website is good, so I am not calling about that. We set up a phone line answered by AI, day and night. It books, moves and cancels appointments and answers questions about prices and hours, and it tells callers it is automated.\"",
    both: "Say: \"We build websites for local businesses with online booking and reminder texts built in, and we can add a phone line answered by AI that books appointments when you cannot pick up. We do all the work.\"",
  };
  const proof: Record<Offer, string> = {
    website: "Offer the demo: \"Can I text or email you a link? You can book a pretend appointment and see the reminder texts.\" The link is bookfront.ca/demo-shop.",
    ai_receptionist: "Offer proof: \"You can hear it yourself. Call (855) 772-2650, that is our own line and the same AI answers it.\"",
    both: "Offer the demo: \"Can I send you a link? You can book a pretend appointment, and you can call (855) 772-2650 to hear the AI answer.\" The link is bookfront.ca/demo-shop.",
  };
  const objection: Record<SiteVerdict, string> = {
    none: "If they say \"my clients find me by word of mouth\": \"That is the best kind. A website is for the people who hear about you and look you up before they call.\"",
    social_only: "If they say \"I use Instagram / a booking app\": \"Those work well. A website of your own shows only you, and it is what Google shows when people search your name.\"",
    broken: "If they say \"my website works\": do not argue. \"It may be my phone. I will check again and email you what I saw.\" Ask for the email address.",
    outdated: "If they say \"I already have a website\": \"You do. Can clients book on it from a phone, and does it remind them by text? That is the part we add. You keep your address.\"",
    basic: "If they say \"I already have a website\": \"You do, and it looks fine. Can clients book on it, and does it remind them by text? That is the part we add.\"",
    modern: "If they say \"I answer my own phone\": \"Most owners do. It is for the calls that come in while you are with a client, at lunch or after hours.\"",
  };
  return [
    `Open: "Hi, this is [your name] from Bookfront, a Canadian company here in Alberta. Am I speaking with the owner or manager of ${name}? Do you have one minute?"`,
    `Why them: "${openingLine}"`,
    ask[advice.offer],
    pitch[advice.offer],
    `Price, only if they ask. ${priceLine(advice.offer)}`,
    proof[advice.offer],
    objection[report.verdict],
    "Close: \"Would a 15-minute call with our founder, Harpreet, be useful? I can book it now.\" Then set the status and write what they said in Notes.",
  ];
}
