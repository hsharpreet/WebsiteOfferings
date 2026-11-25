import { AI_RECEPTIONIST as AI, AI_TILE, CANCEL, CHRISTMAS_PREPAID_MONTHS as MONTHS, CUSTOM_PRICING_TEXT, PACKS, PREPAID_YEAR, PRICING, SMS_ALLOWANCE, money } from "@/lib/pricing";

/**
 * What a Bookfront caller says, shown on the "Playbook: what to say" tab of /leads (WEB-057).
 * Short lines a caller can read at a glance (about 12 words each). Prices come from lib/pricing so
 * this never drifts from the website. English only: callers work in English.
 */
export interface PlaybookSection {
  title: string;
  /** Short bullet lines. A line may be a question and its answer (`q` is shown above it). */
  items: { q?: string; lines: string[] }[];
}

const m = (n: number) => money(n);

export const PLAYBOOK: PlaybookSection[] = [
  {
    title: "Before you dial",
    items: [
      {
        lines: [
          "Open their card: it says what to offer.",
          "Look at their website and Google listing first.",
          "Card says \"Custom AI Receptionist\"? Their site is fine. Talk about missed calls.",
          "The talking points can be wrong. Check before you say them.",
          "Call Monday to Friday, 9:30 to 11:30 or 1:30 to 4.",
          "Be brief and kind. Stop when they say no.",
        ],
      },
    ],
  },
  {
    title: "The call",
    items: [
      { q: "1. Who you are", lines: [
        "\"Hi, I'm [name] from Bookfront, an Alberta company.\"",
        "\"This call may be recorded for quality and training.\" Always say it.",
        "\"Am I speaking with the owner or manager? Got one minute?\"",
      ] },
      { q: "2. Why them", lines: ["Read the opening line on their card. It is true about them."] },
      { q: "3. What we do", lines: [
        "\"We build websites with online booking and text reminders.\"",
        "\"We do all the work. You learn no software.\"",
      ] },
      { q: "4. One question", lines: [
        "\"How do most clients book with you today?\" Then listen.",
        "If by phone: \"What happens to calls when you're with a client?\"",
      ] },
      { q: "5. Next step", lines: [
        "\"Can I text you a link to a demo? Try booking a pretend appointment.\"",
        "Or: \"Book 15 minutes with our founder, Harpreet.\"",
        "Demo: bookfront.ca/demo-shop. Examples: bookfront.ca/demos.",
      ] },
      { q: "6. Write it down", lines: ["Set the status, add Notes, set a follow-up date. Do it before the next call."] },
    ],
  },
  {
    title: "The price, in one line",
    items: [
      { q: "Say this if they ask", lines: [
        `"Websites start at ${m(PRICING.basicSetupRegular)} to set up, then ${m(PRICING.basicMonthlyRegular)} a month."`,
        `"Until Christmas it's ${PRICING.launchOffPercent}% off when you pay the year: ${m(PREPAID_YEAR.basic)} today."`,
        `"Cancel in ${CANCEL.days} days and you get everything back."`,
      ] },
      { q: "Quick facts", lines: [
        `Website with booking: ${m(PRICING.setupRegular)} setup, then ${m(PRICING.monthlyRegular)} a month. ${m(PREPAID_YEAR.booking)} with CHRISTMAS.`,
        `Custom AI Receptionist: ${m(AI_TILE.setup)} setup, then ${m(AI_TILE.monthly)} a month. ${m(PREPAID_YEAR.aiAlone)} with CHRISTMAS.`,
        `AI includes booking, ${SMS_ALLOWANCE.included} texts, and ${AI.baseMinutes} minutes a month (+${AI.bonusMinutes} bonus with CHRISTMAS).`,
        `More minutes: ${PACKS.minutes.size} for ${m(PACKS.minutes.price)}. More texts: ${PACKS.texts.size} for ${m(PACKS.texts.price)}.`,
        `Premium AI, custom agents, animations, video: ${CUSTOM_PRICING_TEXT.toLowerCase()}. Hand to Harpreet.`,
        `Ready in ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days. No contract.`,
        "Full table is on the Pricing table tab. All prices in CAD.",
      ] },
      { q: "Cancelling", lines: [
        `Within ${CANCEL.days} days: full refund, setup included.`,
        "After that: cancel anytime. We charge to the cancel day.",
        "Unused prepaid time is refunded. The setup fee is kept.",
      ] },
      { q: "Never quote anything else", lines: ["Not on the pricing page? Say \"I'll have Harpreet confirm that.\""] },
    ],
  },
  {
    title: "Questions they ask",
    items: [
      { q: "\"I already have a website.\"", lines: [
        "\"Great. Can clients book on it, with text reminders?\"",
        "\"Most sites can't. We can move you over and keep your address.\"",
        "Modern site with booking? Talk about the Custom AI Receptionist instead.",
      ] },
      { q: "\"I use Booksy / Fresha / Square.\"", lines: [
        "\"Those work well. They also list you beside your competitors.\"",
        "\"Your own site shows only you. Google shows it when people search your name.\"",
        "Don't argue. Offer the demo.",
      ] },
      { q: "\"I get clients from Instagram or word of mouth.\"", lines: [
        "\"That's the best kind. Those people look you up before they call.\"",
        "\"Right now they only find the map listing.\"",
      ] },
      { q: "\"How much is it?\"", lines: ["Use the one-line price above. Then offer the demo."] },
      { q: "\"Is it WordPress? Do I update it?\"", lines: [
        "\"No. We build it and look after it.\"",
        "\"Want a change? Tell us. Two a month with booking.\"",
      ] },
      { q: "\"Is this a scam?\"", lines: [
        "\"Fair question. We're Tru Agentic AI Inc., a registered Canadian company.\"",
        "\"Prices and refund policy are on bookfront.ca. You pay by card through Stripe.\"",
      ] },
      { q: "\"Will the AI sound like a robot?\"", lines: [
        `"Hear it yourself: call ${PRICING.phoneDisplay}. It's our own line."`,
        "\"It tells callers it's automated, and takes a message when needed.\"",
      ] },
      { q: "\"Can you do Google ads or ranking?\"", lines: [
        "\"We can run ads. The price depends on your budget.\"",
        "\"We never promise a ranking. Be careful with anyone who does.\"",
      ] },
      { q: "\"Send me an email.\"", lines: ["Get the address, add to Notes, set Call back with a date. Harpreet sends it."] },
      { q: "A question you can't answer", lines: [
        "\"Good question. Harpreet will get back to you today.\"",
        "Write the question in Notes.",
      ] },
    ],
  },
  {
    title: "What never to say",
    items: [
      {
        lines: [
          "Never promise more bookings, a ranking, or new clients.",
          "Never say their site is bad. Say what you saw: \"it didn't open on my phone\".",
          "Never say you are calling from Google.",
          "Never take a card number. They sign up at bookfront.ca/request.",
          "\"Don't call again\"? Say \"Of course, sorry.\" Set Do not call again.",
        ],
      },
    ],
  },
  {
    title: "What each status means",
    items: [
      { q: "No answer", lines: ["Voicemail or no pick-up. One voicemail only. Try twice more on other days."] },
      { q: "Call back", lines: ["They asked for another time or an email. Always set the date."] },
      { q: "Interested", lines: ["They want a demo, a call or a quote. Write exactly what. Harpreet follows up today."] },
      { q: "Not interested", lines: ["A polite no. Write the reason if they gave one."] },
      { q: "Do not call again", lines: ["They asked not to be called. Permanent."] },
      { q: "Signed up", lines: [`They became a customer. (CHRISTMAS: setup + ${MONTHS} months.)`] },
    ],
  },
];
