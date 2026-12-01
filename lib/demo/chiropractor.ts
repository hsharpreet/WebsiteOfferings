import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo of the "Website with booking" plan in the simple look: a chiropractic clinic (WEB-106).
 * The clinic, the chiropractors, the prices and the reviews are made up; bookings are not real.
 * Phone uses the 555 range reserved for fiction.
 *
 * Privacy: booking collects only name, phone and email. The reason for the visit is the service
 * picked ("New patient" or "Returning patient"). No health details are asked anywhere.
 */
export const larkhillChiro: TenantSite = {
  slug: "larkhill-chiro",
  name: "Larkhill Chiropractic Clinic",
  wordmark: "Larkhill",
  kind: "other",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(8), close: h(18) },
    { weekday: 2, open: h(8), close: h(18) },
    { weekday: 3, open: h(10), close: h(19) },
    { weekday: 4, open: h(8), close: h(18) },
    { weekday: 5, open: h(8), close: h(15) },
    { weekday: 6, open: h(9), close: h(13) },
  ],
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    { id: "new-patient", name: "New patient visit, 45 min", durationMin: 45, bufferMin: 15, priceCents: 13500, blurb: "Your first visit: a chat, an exam and your first adjustment if it suits you." },
    { id: "returning", name: "Returning patient adjustment, 20 min", durationMin: 20, bufferMin: 10, priceCents: 6500, blurb: "A regular visit for patients we have already seen." },
    { id: "returning-extended", name: "Returning patient, extended, 30 min", durationMin: 30, bufferMin: 10, priceCents: 8500, blurb: "Adjustment plus extra time for soft tissue work." },
    { id: "re-exam", name: "Returning patient re-exam, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "A check-in on how things are going and an updated plan." },
    { id: "new-child", name: "New patient, child (under 12), 30 min", durationMin: 30, bufferMin: 10, priceCents: 9000, blurb: "A gentle first visit for kids, with a parent in the room." },
  ],
  staff: [
    { id: "amara", name: "Dr. Amara", role: "Chiropractor", bio: "A sample name. Twelve years in practice, with a focus on desk workers and runners.", serviceIds: ["new-patient", "returning", "returning-extended", "re-exam", "new-child"] },
    { id: "jordan", name: "Dr. Jordan", role: "Chiropractor", bio: "A sample name. Family care and sports injuries, calm and clear about the plan.", serviceIds: ["new-patient", "returning", "returning-extended", "re-exam", "new-child"] },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Chiropractic care that gets you moving.",
      subheadline: "A friendly clinic in Lethbridge with two chiropractors, evening hours on Wednesdays and online booking that takes a minute.",
      ctaLabel: "Book a visit",
    },
    about: {
      body: "Larkhill is a small clinic on 4th Avenue South with two treatment rooms. Every new patient visit starts with time to talk, so you know the plan and the cost before we begin. We never push a package, and you can book your next visit online whenever it suits you.",
    },
    reviews: {
      items: [
        { name: "Karen T.", text: "Booked on my phone during lunch and was in the next morning. Straightforward and friendly, and no hard sell.", rating: 5 },
        { name: "Marcus P.", text: "Dr. Jordan explained the plan clearly and told me up front what each visit costs.", rating: 5 },
        { name: "Elena V.", text: "We bring our son here. He is not nervous anymore, and the reminders make it easy.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Do I need a referral?", a: "No. You can book directly online or by phone." },
        { q: "Can I bill my insurance?", a: "This is a sample clinic, so no. A real clinic would explain direct billing and receipts here." },
        { q: "What should I wear?", a: "Comfortable clothes you can move in. Your first visit takes about 45 minutes." },
        { q: "Is there parking?", a: "Free parking behind the building and on 4th Avenue South." },
      ],
    },
    contact: {
      address: "812 4 Ave S, Lethbridge, AB",
      phone: "(403) 555-0148",
      instagram: "larkhillchiro",
      mapQuery: "4 Ave S, Lethbridge, AB",
    },
  },
  simple: {
    accent: "#2a5f8a",
    tint: "#eef4f9",
    ink: "#13232f",
    glyph: "leaf",
    booking: true,
    eyebrow: "Chiropractic clinic in Lethbridge, AB",
    servicesTitle: "Visits and prices",
    email: "hello@larkhill-chiro.example",
    altLangHref: "/s/larkhill-chiro-fr",
    highlights: [
      { title: "Book in a minute", body: "Pick a visit, a chiropractor and a time. Day or night." },
      { title: "Reminders sent for you", body: "A confirmation now and a reminder the day before." },
      { title: "New and returning patients", body: "Tell us which one you are. That is all we ask." },
    ],
  },
};
