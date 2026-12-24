/**
 * Decides what to offer a business on the first call (a website, the AI receptionist, or both),
 * scores it three ways, and writes the short script the caller reads from the card. Pure: no network.
 * Spoken prices come from lib/pricing. Nothing in this file types a dollar amount.
 */
import type { SiteReport, SiteVerdict } from "@/lib/leads/analyse";
import {
  BOOKING_MONTHLY,
  BOOKING_SETUP,
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CANCEL,
  CHRISTMAS_PREPAID_MONTHS,
  CUSTOM_PRICING_TEXT,
  EXTRAS,
  MONTHLY_PROMO,
  PACKS,
  PLAN_NAMES,
  PREPAID_YEAR,
  PRICING,
  PROMO_CODES,
  RENEWAL,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
  computeQuote,
  launchPrice,
  money,
} from "@/lib/pricing";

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
 * The call, in order, for one business. Stored on the lead when it is checked.
 * The /leads panel reads `callBrief` live so the name and pointer stay current.
 */
export function callScript(name: string, report: Pick<SiteReport, "verdict">, advice: OfferAdvice, openingLine: string): string[] {
  return briefLines(callBrief({
    name,
    city: "",
    verdict: report.verdict,
    offer: advice.offer,
    openingLine,
    pointers: [],
    rating: null,
    reviews: null,
    onlineBooking: undefined,
    unchecked: report.verdict === "unchecked",
  }));
}

// ── What to say on this lead (WEB-068). Words from the cold-call research. ──

export const CALL_BRIEF_IDS = ["before", "opening", "busy", "apologies", "objections", "next", "rules"] as const;
export type CallBriefId = (typeof CALL_BRIEF_IDS)[number];

export interface CallBriefBlock {
  label: string;
  lines: string[];
}

export interface CallBriefSection {
  id: CallBriefId;
  title: string;
  lines: string[];
  blocks: CallBriefBlock[];
}

/**
 * AI-first opener (WEB-168, research 2026-12-23). Site claims only: "during the hours you choose",
 * the simultaneous-call count from lib/pricing. Never 24/7, never "never miss a call". Online booking comes with the AI receptionist.
 */
export const AI_FIRST_OPENER: string[] = [
  "Hi, is this the owner? I'm Harpreet from Bookfront, calling about a service we offer to local businesses.",
  "When you're out on a job or with a customer and the phone rings, what happens to that call?",
  `We set up a Custom AI Receptionist that answers your phone during the hours you choose, takes up to ${AI.simultaneousCalls} calls at once, and books people in.`,
  "Online booking is included with it, so customers can book on the phone or on your site.",
  "Would it help if I sent a short sample call?",
];

export interface CallBriefInput {
  /** Call track (WEB-168). `ai_first` adds the AI receptionist opener to the Opening part. */
  track?: "ai_first" | "booking_first";
  name: string;
  city: string;
  verdict: string;
  offer?: Offer;
  openingLine: string;
  pointers: string[];
  rating: number | null;
  reviews: number | null;
  onlineBooking?: boolean;
  unchecked?: boolean;
}

const atOnce = `${AI.simultaneousCalls} calls at once`;

function localPlace(city: string): string {
  return /calgary/i.test(city) ? "Calgary" : "Alberta";
}

function shopName(name: string): string {
  const trimmed = name.trim();
  return trimmed || "this shop";
}

/** One true thing about this lead: their opening line, else the first pointer. */
export function leadPointer(input: Pick<CallBriefInput, "name" | "openingLine" | "pointers" | "verdict" | "onlineBooking" | "unchecked">): string {
  const spoken = input.openingLine.trim();
  if (spoken) return spoken;
  const extra = input.pointers.map((p) => p.trim()).find(Boolean);
  if (extra) return extra;
  return siteFact(input);
}

function siteFact(input: Pick<CallBriefInput, "verdict" | "onlineBooking" | "unchecked">): string {
  if (input.unchecked || input.verdict === "unchecked") return "We could not read the site. Open it before you talk about it.";
  if (input.verdict === "none") return "No website on the Google listing.";
  if (input.verdict === "social_only") return "The listing link is a social page or a booking app, not their own site.";
  if (input.verdict === "broken") return "The website link did not open on the check. Look yourself before you say that.";
  if (input.verdict === "outdated") return "The site is hard to use on a phone, and online booking was not found.";
  if (input.onlineBooking === true) return "The check found online booking.";
  if (input.onlineBooking === false) return "The check found no online booking.";
  return "Open their website before you describe it.";
}

function askLine(offer: Offer | undefined, verdict: string): string {
  if (offer === "ai_receptionist" || verdict === "modern") {
    return "Ask: what happens to calls when you're with a client, or after you close? Then wait.";
  }
  return "Ask: how do most of your clients book with you right now? Then wait.";
}

function pitchLine(offer: Offer | undefined): string {
  if (offer === "ai_receptionist") {
    return `If they say go ahead: a Custom AI Receptionist answers on the hours you choose, books, texts back, and takes ${atOnce}.`;
  }
  if (offer === "both") {
    return `If they say go ahead: a website with online booking, and a Custom AI Receptionist for missed calls. It takes ${atOnce}.`;
  }
  return "If they say go ahead: we set up the website, online booking and reminder texts, and we look after it.";
}

function bundle(plan: "website_basic" | "website"): { setup: string; monthly: string } {
  const quote = computeQuote({ plan, addons: ["ai_receptionist"], delivery: "standard", code: "", now: 0 });
  return { setup: money(quote.dueNowRegular), monthly: money(quote.monthlyRegular) };
}

function websitePriceLines(): string[] {
  return [
    `${PLAN_NAMES.basic}: ${money(PRICING.basicSetupRegular)} to set up, then ${money(PRICING.basicMonthlyRegular)} a month.`,
    `Booking system on its own: ${money(BOOKING_SETUP)} setup, then ${money(BOOKING_MONTHLY)} a month. ${SMS_ALLOWANCE.included} texts included.`,
    `Website + Booking: ${money(PRICING.setupRegular)} setup and ${money(PRICING.monthlyRegular)} a month at list, ${money(PRICING.setupBundled)} and ${money(PRICING.monthlyBundled)} with the ${AI.bundleOffPercent}% bundle discount.`,
    `Extra team member: ${money(TEAM_MEMBERS.setupFee)} setup and ${money(TEAM_MEMBERS.monthly)} a month each.`,
    `${PROMO_CODES.monthly} is ${PRICING.monthlyOffPercent}% off setup and monthly for ${PRICING.promoMonths} months, cancel anytime: ${money(PRICING.basicSetupMonthlyPromo)} + ${money(PRICING.basicMonthlyMonthlyPromo)}/mo (${money(MONTHLY_PROMO.basic)} today), or ${money(PRICING.setupMonthlyPromo)} + ${money(PRICING.monthlyMonthlyPromo)}/mo (${money(MONTHLY_PROMO.booking)} today) with booking.`,
    `${PROMO_CODES.prepaid} is ${PRICING.prepaidOffPercent}% off when you pay ${CHRISTMAS_PREPAID_MONTHS} months up front: ${money(PREPAID_YEAR.basic)} today for the website, or ${money(PREPAID_YEAR.booking)} today with booking.`,
    `Year 2 paid up front is ${RENEWAL.offPercent}% off. Full refund within ${CANCEL.days} days. Then cancel anytime.`,
  ];
}

function aiPriceLines(): string[] {
  const basic = bundle("website_basic");
  const booking = bundle("website");
  return [
    `${PLAN_NAMES.ai}: ${money(AI_TILE.setup)} setup, then ${money(AI_TILE.monthly)} a month.`,
    `Includes phone bookings, ${AI_TILE.texts} texts, and ${AI.baseMinutes} minutes. ${atOnce}.`,
    `${PROMO_CODES.monthly} (monthly, cancel anytime): ${money(launchPrice(AI_TILE.setup, 50))} setup + ${money(launchPrice(AI_TILE.monthly, 50))}/mo (${money(MONTHLY_PROMO.aiAlone)} today), plus ${AI.bonusMinutes} bonus minutes (${AI.christmasMinutes} in all).`,
    `${PROMO_CODES.prepaid} (paid for the year): ${money(PREPAID_YEAR.aiAlone)} today, plus ${AI.bonusMinutes} bonus minutes (${AI.christmasMinutes} in all).`,
    `Two or more products take an extra ${AI.bundleOffPercent}% off setup and monthly. With the Custom Website: ${basic.setup} setup and ${basic.monthly} a month.`,
    `With the website and booking: ${booking.setup} setup and ${booking.monthly} a month.`,
    `Same ${CANCEL.days}-day full refund, less use over ${CANCEL.freeMinutes} minutes or ${CANCEL.freeTexts} texts.`,
  ];
}

function extraPriceLines(): string[] {
  return [
    `Extra texts: ${money(PACKS.texts.price)} per ${PACKS.texts.size}. Extra minutes: ${money(PACKS.minutes.price)} per ${PACKS.minutes.size}. Never discounted.`,
    `Priority build: ${money(PRICING.priorityFee)} flat (${PRICING.priorityDays} business days). Usual build is ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} days.`,
    `.ca domain from ${money(EXTRAS.managedDomainMonthly)} a month. Custom logo from ${money(EXTRAS.logoDesign)}.`,
    `${CUSTOM_PRICING_TEXT} for Premium AI, custom agents, animations, or a hero video.`,
    "Full table is on bookfront.ca/pricing. Canadian dollars, before GST.",
  ];
}

function priceBlocks(offer: Offer | undefined): CallBriefBlock[] {
  const website = { label: offer === "ai_receptionist" ? "If they ask about a website" : "Website or booking", lines: websitePriceLines() };
  const ai = { label: offer === "website" ? "If they ask about the Custom AI Receptionist" : "Custom AI Receptionist", lines: aiPriceLines() };
  const extras = { label: "Extras", lines: extraPriceLines() };
  if (offer === "ai_receptionist") return [ai, website, extras];
  if (offer === "website") return [website, ai, extras];
  return [website, ai, extras];
}

const notInterested: CallBriefBlock = {
  label: "Not interested",
  lines: [
    "Fair enough. I appreciate you telling me straight.",
    "Just so I don't call again for no reason: is booking and the phone already sorted, or is this a bad time?",
    "If they say no again: no problem at all. Thanks for your time. Have a great day.",
    "Log it: set Not interested. Set Do not call again only if they asked not to be called.",
  ],
};

/** Seven short parts the caller can read aloud for this lead. */
export function callBrief(input: CallBriefInput): { sections: CallBriefSection[] } {
  const name = shopName(input.name);
  const where = localPlace(input.city);
  const pointer = leadPointer(input);
  const fact = siteFact(input);
  const offer = input.offer;

  const before: CallBriefSection = {
    id: "before",
    title: "Before the call",
    lines: [
      "Time: Monday to Friday, 9:30 to 11:30 or 1:30 to 4, Alberta time.",
      "Business numbers are exempt from the National Do Not Call List. A personal cell? Apologise and stop.",
      fact === pointer ? `${name}: ${fact}` : `${name}: ${fact} Pointer: ${pointer}`,
    ],
    blocks: [],
  };

  const opening: CallBriefSection = {
    id: "opening",
    title: "Opening",
    lines: [],
    blocks: [
      ...(input.track === "ai_first" ? [{ label: "AI receptionist opener (use this first)", lines: AI_FIRST_OPENER }] : []),
      {
        label: "Owner picks up",
        lines: [
          `Hi, I'm Harpreet from Bookfront, here in ${where}.`,
          "I'll be upfront. You weren't expecting my call.",
          `Can I take 25 seconds on why I looked up ${name}? You can tell me if it's worth talking.`,
          "Wait. If they say they're with a client, use the busy branch. Do not pitch.",
          `Then say: ${pointer}`,
          askLine(offer, input.verdict),
          pitchLine(offer),
        ],
      },
      {
        label: "Staff picks up",
        lines: [
          `Hi there. It's Harpreet from Bookfront, here in ${where}.`,
          `Is the owner of ${name} around, or are they with a client right now?`,
        ],
      },
      {
        label: "If staff ask what this is about",
        lines: [
          `Sure. I was looking at ${name}. ${pointer}`,
          "I'm not trying to pull them away from a client. I only need about 30 seconds.",
        ],
      },
      {
        label: "If the owner is out",
        lines: [
          "No problem at all. Who should I ask for when I try back?",
          "When are they usually in the shop without a client?",
          "Write the name and the time in Notes. Set the status to Call back.",
        ],
      },
    ],
  };

  const busy: CallBriefSection = {
    id: "busy",
    title: "If they're busy with a client",
    lines: [
      "Sorry. I'll call back. Go take care of them.",
      "When is better: later today around 4, or tomorrow morning?",
      "Or, only if they say yes, text a one-minute demo to this number if it is a mobile.",
      "Write \"Verbal OK to text demo link\" and the time in Notes. Set Call back.",
    ],
    blocks: [],
  };

  const apologies: CallBriefSection = {
    id: "apologies",
    title: "Apologies and polite exits",
    lines: [],
    blocks: [
      {
        label: "Wrong person",
        lines: [
          `Sorry, I must have the wrong person. Is the owner of ${name} there?`,
          "If not, when is a better time to catch them?",
          "If this number is not the business, apologise and hang up. Do not pitch.",
        ],
      },
      {
        label: "Bad time",
        lines: [
          "Sorry to catch you in the middle of something.",
          "When is better, later today or tomorrow morning?",
          "Do not open with \"Did I catch you at a bad time?\"",
        ],
      },
      notInterested,
      {
        label: "How did you get my number",
        lines: [
          `It's the number on ${name}'s Google listing. That's the one I called.`,
          `I'm Harpreet from Bookfront. The company is ${PRICING.legalName}, here in ${where}.`,
          "Happy to take you off the list if you'd rather I didn't call.",
        ],
      },
      {
        label: "Take me off the list",
        lines: [
          "Of course. Sorry to bother you. I'm taking you off our list right now. Have a great day.",
          "Log it now: set Do not call again, before the next call.",
          "Keep them off the list for at least 3 years. The limit to add them is 14 days. Do it on this call.",
        ],
      },
    ],
  };

  const objections: CallBriefSection = {
    id: "objections",
    title: "Objections",
    lines: ["Give a straight answer. Do not promise more bookings or a Google ranking."],
    blocks: [
      {
        label: offer === "ai_receptionist" || input.verdict === "modern" ? "We already have a website (theirs looks fine)" : "We already have a website",
        lines: offer === "ai_receptionist" || input.verdict === "modern"
          ? [
            "Yeah, it looks good. I'm not trying to sell you a new website.",
            "I'm calling about the phone while you're with a client.",
            `A Custom AI Receptionist answers on the hours you choose, books, and texts confirmations. ${atOnce}.`,
            `You can hear it on our own line, ${PRICING.phoneDisplay}.`,
          ]
          : [
            "You do. I looked before I called.",
            "Can clients book from their phone and get a text reminder?",
            "That's the part we build and look after. You keep your web address.",
            "Want a one-minute demo so you can compare?",
          ],
      },
      notInterested,
      { label: "How much is it", lines: ["Straight answer, then stop talking."] },
      ...priceBlocks(offer),
    ],
  };

  const next: CallBriefSection = {
    id: "next",
    title: "Booking the next step",
    lines: [
      "I don't want to keep you.",
      `Can I text you bookfront.ca/demo-shop to try on a break? Only if they say yes, and only to a mobile.`,
      `To hear the AI, our line is ${PRICING.phoneDisplay}. ${atOnce}.`,
      `Or a 15-minute call so I can show it for ${name}. Tomorrow morning, or Thursday afternoon?`,
      "Write what they agreed in Notes. Set the status before you dial the next shop.",
    ],
    blocks: [],
  };

  const rules: CallBriefSection = {
    id: "rules",
    title: "Rules",
    lines: [],
    blocks: [
      {
        label: "Recording",
        lines: [
          "Say this call may be recorded only if you are actually recording it.",
          "Calling from your cell, with nothing recording? Do not say it.",
          "If they would rather not be recorded, stop the recording or don't record.",
        ],
      },
      {
        label: "Do Not Call List and hours",
        lines: [
          "Calls to business numbers are exempt from the National Do Not Call List. You do not pay to scrub it.",
          `Still register ${PRICING.legalName} for free at lnnte-dncl.gc.ca before you call regularly.`,
          "Allowed hours, their local time: weekdays 9:00 a.m. to 9:30 p.m., weekends 10:00 a.m. to 6:00 p.m.",
          "Our window is shorter: Monday to Friday, 9:30 to 11:30 or 1:30 to 4, Alberta time.",
          `At the start, say your name and Bookfront. If they ask: ${PRICING.contactPhoneDisplay}, ${PRICING.phoneDisplay}, or ${PRICING.email}.`,
          `Call from ${PRICING.contactPhoneDisplay}. Never hide the number.`,
        ],
      },
      {
        label: "Texts, email, and don't call again",
        lines: [
          "Do not text or email unless they clearly say yes on the call.",
          "Write \"Verbal OK to text demo link\" in Notes, with the date and time.",
          "Not recording the call? The safest path is they open bookfront.ca/demo-shop themselves.",
          "Don't call again: apologise, set Do not call again now, and keep that for at least 3 years.",
        ],
      },
    ],
  };

  return { sections: [before, opening, busy, apologies, objections, next, rules] };
}

/** Every spoken line, with its heading, for the copy stored on a new lead. */
export function briefLines(brief: { sections: CallBriefSection[] }): string[] {
  const lines: string[] = [];
  for (const section of brief.sections) {
    for (const line of section.lines) lines.push(`${section.title}: ${line}`);
    for (const block of section.blocks) {
      for (const line of block.lines) lines.push(`${section.title} · ${block.label}: ${line}`);
    }
  }
  return lines;
}
