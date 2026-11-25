/**
 * Decides what to offer a business on the first call (a website, the AI receptionist, or both),
 * scores it three ways, and writes the short script the caller reads from the card. Pure: no network.
 * Prices are never written here: the card shows them in its own price box, from lib/pricing.
 */
import type { SiteReport, SiteVerdict } from "@/lib/leads/analyse";

export type Offer = "website" | "ai_receptionist" | "both";

export const OFFER_LABEL: Record<Offer, string> = {
  website: "Offer: website",
  ai_receptionist: "Offer: Custom AI Receptionist",
  both: "Offer: website + Custom AI Receptionist",
};

export interface OfferAdvice {
  offer: Offer;
  /** One sentence the caller can read to understand why. */
  why: string;
}

/** A business with this many Google reviews is busy enough that calls go unanswered. */
const BUSY_REVIEWS = 60;

type OfferReport = Pick<SiteReport, "verdict" | "onlineBooking" | "unchecked">;

export function recommendOffer(report: OfferReport, reviews: number | null): OfferAdvice {
  const busy = (reviews ?? 0) >= BUSY_REVIEWS;
  if (report.unchecked) {
    return { offer: "both", why: "We could not read their website, so look at it first. If it is good and takes bookings, lead with the Custom AI Receptionist. If it is old or has no booking, lead with the website." };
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
      ? { offer: "both", why: `${reason}, and with ${reviews} Google reviews they are busy enough to miss calls. Lead with the website and mention the Custom AI Receptionist.` }
      : { offer: "website", why: `${reason}. Lead with the website. Leave the Custom AI Receptionist for a later call.` };
  }
  if (report.verdict === "basic") {
    return report.onlineBooking
      ? { offer: "ai_receptionist", why: "Their website is simple but it already takes bookings. Ask about missed calls and lead with the Custom AI Receptionist." }
      : { offer: busy ? "both" : "website", why: `Their website works but clients cannot book on it.${busy ? ` With ${reviews} Google reviews they are also busy enough to miss calls.` : ""} Lead with online booking and reminder texts.` };
  }
  return { offer: "ai_receptionist", why: "Their website is in good shape, so do not offer a new one. Lead with the Custom AI Receptionist: who answers the phone when they are with a client or closed?" };
}

// ── Three scores, each out of 100, each with its reason ───────────────

export interface Score {
  /** 0 to 100, or null when we could not tell. */
  value: number | null;
  why: string;
}

export interface LeadScores {
  /** How good their website is today. */
  website: Score;
  /** How likely they are to want a new website from us. */
  newWebsite: Score;
  /** How likely they are to want an AI receptionist. */
  ai: Score;
}

const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

/** How much each kind of business depends on the phone. First match wins. */
const PHONE_NEED: [RegExp, number, string][] = [
  [/dental|dentist|physio|chiro|clinic/i, 75, "Clinics take most bookings by phone and the front desk gets busy."],
  [/auto repair|mechanic|garage/i, 70, "People phone a garage for quotes and drop-off times."],
  [/clean|landscap|plumb|electric|roof|paint/i, 65, "The owner is usually out on a job when the phone rings."],
  [/tattoo/i, 40, "Most tattoo clients book by message or Instagram, not by phone."],
  [/barber|salon|spa|massage|lash|brow|nail|groom|detail/i, 60, "Appointment business: their hands are busy when clients call."],
];

const AI_QUALITY: Record<string, number> = { poor: 15, dated: 35, plain: 55, good: 75, excellent: 90 };
const VERDICT_QUALITY: Record<SiteVerdict, number> = { none: 0, social_only: 10, broken: 5, unchecked: 50, outdated: 30, basic: 55, modern: 80 };
const VERDICT_WORDS: Record<SiteVerdict, string> = {
  none: "They have no website.",
  social_only: "They have a social page or booking app, not a website of their own.",
  broken: "The address on their Google listing does not open.",
  unchecked: "We could not read their website.",
  outdated: "It works but it is old.",
  basic: "It works but there is little on it.",
  modern: "It is current and clients can use it.",
};

export function leadScores(
  report: Pick<SiteReport, "verdict" | "onlineBooking" | "unchecked" | "mobileFriendly" | "onePage">,
  category: string,
  reviews: number | null,
  aiQuality?: string | null,
): LeadScores {
  const n = reviews ?? 0;
  const chain = n > 800;

  // 1. Their website today.
  let website: Score;
  if (report.unchecked) {
    website = { value: null, why: "Not known: the website would not let our tool read it. Open it yourself." };
  } else {
    // The AI reads the words, our own check reads the code. Each sees what the other cannot, so the score is their average.
    let value = aiQuality && AI_QUALITY[aiQuality] !== undefined ? (AI_QUALITY[aiQuality] + VERDICT_QUALITY[report.verdict]) / 2 : VERDICT_QUALITY[report.verdict];
    const notes = [VERDICT_WORDS[report.verdict]];
    if (["outdated", "basic", "modern"].includes(report.verdict)) {
      if (!report.mobileFriendly) { value -= 10; notes.push("Not made for phones."); }
      if (report.onlineBooking) { value += 5; notes.push("Clients can book online."); } else { value -= 5; notes.push("No online booking."); }
      if (report.onePage) notes.push("One page only.");
    }
    website = { value: clamp(value), why: notes.join(" ") };
  }

  // 2. Would they want a new website from us?
  let newWebsite: Score;
  if (website.value === null) {
    newWebsite = { value: null, why: "Not known until you have looked at their website." };
  } else {
    let value = 100 - website.value;
    const notes: string[] = [];
    if (report.verdict === "none" || report.verdict === "social_only") {
      value -= 20;
      notes.push("They have managed without a website so far, so some will say they do not need one.");
    } else if (website.value >= 70) notes.push("Their website is already good. Do not offer a new one.");
    else if (website.value >= 45) notes.push("Their website is fine, so the reason to switch is booking and reminders, not looks.");
    else notes.push("Their website is weak, which is the easiest case to make.");
    if (n >= 5 && n <= 250) { value += 10; notes.push("Small and established: the owner decides."); }
    if (chain) { value -= 30; notes.push("So many reviews suggests a chain or a large business with its own marketing."); }
    if (n === 0) { value -= 10; notes.push("No Google reviews yet, so it may be very new or very small."); }
    newWebsite = { value: clamp(value), why: notes.join(" ") };
  }

  // 3. Would they want an AI receptionist?
  const kind = PHONE_NEED.find(([re]) => re.test(category));
  let value = kind ? kind[1] : 50;
  const notes = [kind ? kind[2] : "We have no view yet on how much this kind of business depends on the phone."];
  if (chain) { value -= 20; notes.push("A business this large usually has front-desk staff."); }
  else if (n >= 250) { value += 15; notes.push(`${n} Google reviews: a very busy business that will miss calls.`); }
  else if (n >= BUSY_REVIEWS) { value += 10; notes.push(`${n} Google reviews: busy enough to miss calls.`); }
  else if (n < 5) { value -= 15; notes.push("Very few Google reviews, so probably few calls."); }
  if (report.onlineBooking && !report.unchecked) { value -= 10; notes.push("Clients can already book online, so fewer calls are about booking."); }
  return { website, newWebsite, ai: { value: clamp(value), why: notes.join(" ") } };
}

/**
 * The call, in order, for one business. `openingLine` is the line already on the card.
 * Every step is something to say or ask. Prices are in the price box beside the script.
 */
export function callScript(name: string, report: Pick<SiteReport, "verdict">, advice: OfferAdvice, openingLine: string): string[] {
  const ask: Record<Offer, string> = {
    website: "Ask: \"How do most of your clients book with you right now?\" Then listen.",
    ai_receptionist: "Ask: \"What happens to calls when you are with a client, or after you close?\" Then listen.",
    both: "Ask: \"How do most of your clients book with you right now, and what happens to calls when you are with a client?\" Then listen.",
  };
  const pitch: Record<Offer, string> = {
    website: "Say: \"We build websites for local businesses with online booking and reminder texts built in. We do all the work and look after it, so there is no software for you to learn.\"",
    ai_receptionist: "Say: \"Your website is good, so I am not calling about that. We set up a phone line answered by AI on the hours you choose. It books, moves and cancels appointments and answers questions about prices and hours, and it tells callers it is automated.\"",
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
    unchecked: "If they say \"I already have a website\": \"You do, and I will look at it properly. Can clients book on it, and does it remind them by text? That is the part we add.\"",
    outdated: "If they say \"I already have a website\": \"You do. Can clients book on it from a phone, and does it remind them by text? That is the part we add. You keep your address.\"",
    basic: "If they say \"I already have a website\": \"You do, and it looks fine. Can clients book on it, and does it remind them by text? That is the part we add.\"",
    modern: "If they say \"I answer my own phone\": \"Most owners do. It is for the calls that come in while you are with a client, at lunch or after hours.\"",
  };
  return [
    `Open: "Hi, this is [your name] from Bookfront, a Canadian company here in Alberta. Am I speaking with the owner or manager of ${name}? Do you have one minute?"`,
    `Why them: "${openingLine}"`,
    ask[advice.offer],
    pitch[advice.offer],
    "Price: only if they ask. Read it from the Prices box on this card.",
    proof[advice.offer],
    objection[report.verdict],
    "Close: \"Would a 15-minute call with our founder, Harpreet, be useful? I can book it now.\" Then set the status and write what they said in Notes.",
  ];
}
