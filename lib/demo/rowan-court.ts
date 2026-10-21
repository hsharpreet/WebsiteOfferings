import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Sample townhome launch. Plans, prices, and the street are made up.
 * It is not Collection on 27, and nothing on the page is for sale.
 * Phone uses the 555 range reserved for fiction.
 */
export const rowanCourt: TenantSite = {
  slug: "rowan-court",
  name: "Rowan Court Towns",
  wordmark: "Rowan Court",
  kind: "real_estate",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 2, open: h(12), close: h(18) },
    { weekday: 3, open: h(12), close: h(18) },
    { weekday: 4, open: h(12), close: h(19) },
    { weekday: 5, open: h(11), close: h(18) },
    { weekday: 6, open: h(11), close: h(17) },
    { weekday: 0, open: h(12), close: h(16) },
  ],
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "showing",
      name: "Private showing",
      durationMin: 45,
      bufferMin: 15,
      priceCents: null,
      blurb: "A sample visit. These homes are not for sale.",
    },
    {
      id: "plans",
      name: "Plan walkthrough",
      durationMin: 30,
      bufferMin: 10,
      priceCents: null,
      blurb: "Look through the three sample plans.",
    },
    {
      id: "second",
      name: "Second visit",
      durationMin: 30,
      bufferMin: 10,
      priceCents: null,
      blurb: "Come back with someone else. Still a sample.",
    },
  ],
  staff: [
    {
      id: "alex",
      name: "Alex",
      role: "Advisor",
      bio: "A sample name. Not a licensed agent.",
      serviceIds: ["showing", "plans", "second"],
    },
    {
      id: "jordan",
      name: "Jordan",
      role: "Advisor",
      bio: "A sample name. Not a licensed agent.",
      serviceIds: ["showing", "plans", "second"],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Townhomes, drawn as a sample.",
      subheadline: "Three made-up plans on a made-up street in Edmonton. Book a showing to try the page. Nothing here is for sale.",
      ctaLabel: "Book a showing",
    },
    about: {
      body: "Rowan Court is a demo of a townhome launch page. The plans, the prices, and the address are samples. It is not a real project, and it is not an offering of homes. A sales site in this shape would list real plans only after a lawyer and the builder say the words are allowed.",
    },
    reviews: {
      items: [
        { name: "Sample review", text: "The showing was easy to book from my phone.", rating: 5 },
        { name: "Sample review", text: "Clear plans, and no one pretended the prices were final.", rating: 5 },
        { name: "Sample review", text: "I knew it was a sample before I arrived.", rating: 4 },
      ],
    },
    faq: {
      items: [
        { q: "Are these homes for sale?", a: "No. Rowan Court is a Bookfront demo. Prices and plans are invented." },
        { q: "Where is it?", a: "The address is a sample. The map opens on Edmonton, not a real lot." },
        { q: "Who do I call?", a: "The number on this page is 555-0148, a fictional line. It does not ring a person." },
      ],
    },
    contact: {
      address: "100 Sample Road, Edmonton, AB",
      phone: "555-0148",
      mapQuery: "Edmonton, Alberta",
    },
  },
};
