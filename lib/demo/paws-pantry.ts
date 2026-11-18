import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo of the plain "Website" plan: a pet supply shop with no online booking.
 * The shop, the people, the reviews and the address are made up.
 * Phone uses the 555 range reserved for fiction.
 */
export const pawsPantry: TenantSite = {
  slug: "paws-pantry",
  name: "Paws & Pantry Pet Supply",
  wordmark: "Paws & Pantry",
  kind: "other",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(10), close: h(19) },
    { weekday: 2, open: h(10), close: h(19) },
    { weekday: 3, open: h(10), close: h(19) },
    { weekday: 4, open: h(10), close: h(20) },
    { weekday: 5, open: h(10), close: h(20) },
    { weekday: 6, open: h(9), close: h(18) },
    { weekday: 0, open: h(11), close: h(17) },
  ],
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    { id: "food", name: "Dog and cat food", durationMin: 0, bufferMin: 0, priceCents: 1899, blurb: "Kibble, wet food and raw from Canadian makers. Ask us to order a bag in." },
    { id: "treats", name: "Treats and chews", durationMin: 0, bufferMin: 0, priceCents: 399, blurb: "Single-ingredient treats, dental chews and a bakery shelf." },
    { id: "toys", name: "Toys and beds", durationMin: 0, bufferMin: 0, priceCents: 899, blurb: "Tough toys for chewers, puzzle feeders and washable beds." },
    { id: "walk", name: "Leashes and coats", durationMin: 0, bufferMin: 0, priceCents: 1499, blurb: "Harnesses fitted in store, and winter coats for Calgary cold." },
    { id: "small", name: "Small pets and birds", durationMin: 0, bufferMin: 0, priceCents: 599, blurb: "Hay, bedding, seed and cages for rabbits, guinea pigs and birds." },
    { id: "wash", name: "Self-serve dog wash", durationMin: 0, bufferMin: 0, priceCents: 1500, blurb: "Raised tub, warm water, shampoo, towels and a dryer. No appointment." },
  ],
  staff: [],
  content: {
    version: 1,
    hero: {
      headline: "Good food and good things for the pets you love.",
      subheadline: "A neighbourhood pet shop in Kensington with the food your pet already likes, a self-serve dog wash, and people who know the shelves.",
      ctaLabel: "Call the shop",
    },
    about: {
      body: "Paws & Pantry has been on the corner of 10th Street since 2014. We carry food from Canadian makers, stock the brands vets ask for, and will order in what we do not have. Dogs are welcome inside, and there is always a water bowl by the door.",
    },
    reviews: {
      items: [
        { name: "Priya S.", text: "They ordered my cat's special food in two days and called me when it arrived. Lovely people.", rating: 5 },
        { name: "Mark D.", text: "The dog wash saves my bathroom every spring. Clean, warm and the towels are free.", rating: 5 },
        { name: "Hannah L.", text: "Fitted a harness for our puppy and showed us how to put it on. No pressure to buy.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Can you order a food you do not carry?", a: "Yes. Call or come in and we will order it, usually within a week. We call you when it arrives." },
        { q: "Do I need to book the dog wash?", a: "No. Walk in any time we are open. The last wash starts 45 minutes before closing." },
        { q: "Can I bring my dog inside?", a: "Please do. Leashed dogs are always welcome." },
        { q: "Do you deliver?", a: "We deliver food in Kensington and Hillhurst on Thursdays for orders over $60." },
      ],
    },
    contact: {
      address: "1120 Kensington Rd NW, Calgary, AB",
      phone: "(403) 555-0148",
      instagram: "pawspantryyyc",
      mapQuery: "Kensington Rd NW, Calgary, AB",
    },
  },
  simple: {
    accent: "#e2622b",
    tint: "#fff4ea",
    ink: "#2b1d14",
    glyph: "paw",
    booking: false,
    eyebrow: "Pet supplies in Kensington, Calgary",
    servicesTitle: "What you will find in store",
    pricesFrom: true,
    altLangHref: "/s/paws-pantry-fr",
    email: "hello@pawspantry.example",
    highlights: [
      { title: "Canadian food brands", body: "Over 40 brands, and we order in what you need." },
      { title: "Self-serve dog wash", body: "Walk in, wash, dry and go. Towels included." },
      { title: "Dogs welcome inside", body: "Bring them along. Treats at the till." },
    ],
  },
};
