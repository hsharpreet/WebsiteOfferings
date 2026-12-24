import { AI_FIRST_OPENER, callBrief, type CallBriefSection } from "@/lib/leads/offer";
import { CHRISTMAS_PREPAID_MONTHS as MONTHS, PROMO_CODES } from "@/lib/pricing";

/**
 * What a Bookfront caller says, on the "Playbook: what to say" tab of /leads (WEB-057, WEB-068).
 * The seven call parts come from the same builder as the per-lead panel, with a placeholder name.
 * Prices come from lib/pricing. English only: callers work in English.
 */
export interface PlaybookSection {
  title: string;
  /** Short bullet lines. A line may be a question and its answer (`q` is shown above it). */
  items: { q?: string; lines: string[] }[];
}

function toSection(section: CallBriefSection): PlaybookSection {
  const items: PlaybookSection["items"] = [];
  if (section.lines.length) items.push({ lines: section.lines });
  for (const block of section.blocks) items.push({ q: block.label, lines: block.lines });
  if (section.id === "opening") {
    items.unshift({ q: "AI-first leads (dentists, chiropractors, trades): use this opener", lines: [...AI_FIRST_OPENER, "Say only what the site says. Never say 24/7 or \"never miss a call\"."] });
    items.push({ lines: ["Not a Calgary shop? Say here in Alberta, not here in Calgary."] });
  }
  return { title: section.title, items };
}

/** General script. The open lead replaces [Business name] with that shop. */
const general = callBrief({
  name: "[Business name]",
  city: "Calgary",
  verdict: "basic",
  offer: "both",
  openingLine: "[the one true thing on their card]",
  pointers: [],
  rating: null,
  reviews: null,
  onlineBooking: false,
});

export const PLAYBOOK: PlaybookSection[] = [
  ...general.sections.map(toSection),
  {
    title: "What never to say",
    items: [
      {
        lines: [
          "Never promise more bookings, a ranking, or new clients.",
          "Never say their site is bad. Say what you saw.",
          "Never say you are calling from Google.",
          "Never take a card number. They sign up at bookfront.ca/request.",
          "Never say the call is recorded unless you are recording it.",
          "\"Don't call again\"? Apologise, then set Do not call again.",
        ],
      },
    ],
  },
  {
    title: "What each status means",
    items: [
      { q: "No answer", lines: ["Voicemail or no pick-up. One voicemail only. Try twice more on other days."] },
      { q: "Call back", lines: ["They asked for another time or a demo text. Always set the date."] },
      { q: "Interested", lines: ["They want a demo, a call or a quote. Write exactly what. Follow up the same day."] },
      { q: "Not interested", lines: ["A polite no. Write the reason if they gave one."] },
      { q: "Do not call again", lines: ["They asked not to be called. Permanent. Keep it at least 3 years."] },
      { q: "Signed up", lines: [`They became a customer. (${PROMO_CODES.monthly}: 50% monthly · ${PROMO_CODES.prepaid}: setup + ${MONTHS} months prepaid.)`] },
    ],
  },
];
