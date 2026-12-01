import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo of the "Website with booking" plan in the simple look: a physiotherapy clinic (WEB-107).
 * The clinic, the physiotherapists, the prices and the reviews are made up; bookings are not real.
 * Phone uses the 555 range reserved for fiction.
 *
 * Privacy: booking collects only name, phone and email. The reason for the visit is the service
 * picked ("Initial assessment" or "Follow-up visit"). No health details are asked anywhere.
 */
export const ridgewayPhysio: TenantSite = {
  slug: "ridgeway-physio",
  name: "Ridgeway Physiotherapy",
  wordmark: "Ridgeway",
  kind: "other",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(7, 30), close: h(18) },
    { weekday: 2, open: h(7, 30), close: h(18) },
    { weekday: 3, open: h(9), close: h(19) },
    { weekday: 4, open: h(7, 30), close: h(18) },
    { weekday: 5, open: h(7, 30), close: h(15) },
  ],
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    { id: "initial-assessment", name: "Initial assessment, 60 min", durationMin: 60, bufferMin: 15, priceCents: 13000, blurb: "Your first visit: time to talk, a hands-on assessment and a plan you understand before you leave." },
    { id: "follow-up", name: "Follow-up visit, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "A regular treatment visit for patients we have already assessed." },
    { id: "follow-up-extended", name: "Follow-up visit, extended, 45 min", durationMin: 45, bufferMin: 10, priceCents: 12000, blurb: "A follow-up with extra time for hands-on work and exercises." },
    { id: "reassessment", name: "Reassessment, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "A check on your progress and an updated plan." },
  ],
  staff: [
    { id: "priya", name: "Priya", role: "Physiotherapist", bio: "A sample name. Ten years in practice, with a focus on sports and return to activity.", serviceIds: ["initial-assessment", "follow-up", "follow-up-extended", "reassessment"] },
    { id: "daniel", name: "Daniel", role: "Physiotherapist", bio: "A sample name. Work and desk-life strain, calm and clear about the plan.", serviceIds: ["initial-assessment", "follow-up", "follow-up-extended", "reassessment"] },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Physiotherapy that gets you back to it.",
      subheadline: "A friendly clinic in Red Deer with two physiotherapists, evening hours on Wednesdays and online booking that takes a minute.",
      ctaLabel: "Book a visit",
    },
    about: {
      body: "Ridgeway is a small clinic on Gaetz Avenue with a treatment room for each physiotherapist and a bright exercise area. Every initial assessment starts with time to talk, so you know the plan and the cost before we begin. We never push a package, and you can book your next visit online whenever it suits you.",
    },
    reviews: {
      items: [
        { name: "Sandra K.", text: "Booked on my phone during lunch and was in two days later. Clear plan, friendly team, no hard sell.", rating: 5 },
        { name: "Tyler M.", text: "Priya told me up front what each visit costs and gave me exercises that fit my week.", rating: 5 },
        { name: "Anika R.", text: "Direct billing meant I paid nothing at the desk. The reminders make it easy to keep appointments.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Do I need a referral?", a: "No. In Alberta you can book physiotherapy directly, online or by phone." },
        { q: "Do you direct bill my insurance?", a: "A real clinic would say here which extended health plans it direct bills, and how receipts work. This is a sample clinic, so no billing happens." },
        { q: "What should I wear?", a: "Comfortable clothes you can move in, and shorts or a tank top if we are working on a knee or shoulder. Your first visit takes about an hour." },
        { q: "Is there parking?", a: "Free parking behind the building and on Gaetz Avenue." },
      ],
    },
    contact: {
      address: "5120 Gaetz Ave, Red Deer, AB",
      phone: "(403) 555-0173",
      instagram: "ridgewayphysio",
      mapQuery: "Gaetz Ave, Red Deer, AB",
    },
  },
  simple: {
    accent: "#2f6b4f",
    tint: "#eef6f1",
    ink: "#14271e",
    glyph: "leaf",
    booking: true,
    eyebrow: "Physiotherapy clinic in Red Deer, AB",
    servicesTitle: "Visits and prices",
    email: "hello@ridgeway-physio.example",
    altLangHref: "/s/ridgeway-physio-fr",
    highlights: [
      { title: "Book in a minute", body: "Pick a visit, a physiotherapist and a time. Day or night." },
      { title: "Reminders sent for you", body: "A confirmation now and a reminder the day before." },
      { title: "Assessment or follow-up", body: "Tell us which one you need. That is all we ask." },
    ],
  },
};
