import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo of the "Website with booking" plan in the simple look: a massage studio.
 * The studio, the therapists, the prices and the reviews are made up; bookings are not real.
 * Phone uses the 555 range reserved for fiction.
 */
export const stillwater: TenantSite = {
  slug: "stillwater",
  name: "Stillwater Massage Studio",
  wordmark: "Stillwater",
  kind: "other",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(9), close: h(19) },
    { weekday: 2, open: h(9), close: h(19) },
    { weekday: 3, open: h(9), close: h(20) },
    { weekday: 4, open: h(9), close: h(20) },
    { weekday: 5, open: h(9), close: h(17) },
    { weekday: 6, open: h(10), close: h(16) },
  ],
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    { id: "relax-60", name: "Relaxation massage, 60 min", durationMin: 60, bufferMin: 15, priceCents: 11000, blurb: "Slow, full-body work to switch off. Our most booked visit." },
    { id: "deep-60", name: "Deep tissue, 60 min", durationMin: 60, bufferMin: 15, priceCents: 12000, blurb: "Firm pressure for tight shoulders, back and legs." },
    { id: "relax-90", name: "Relaxation massage, 90 min", durationMin: 90, bufferMin: 15, priceCents: 15500, blurb: "The full hour and a half, with extra time for neck and feet." },
    { id: "prenatal", name: "Prenatal massage, 60 min", durationMin: 60, bufferMin: 15, priceCents: 11500, blurb: "Side-lying, with pillows to keep you comfortable." },
    { id: "express", name: "Express, 30 min", durationMin: 30, bufferMin: 10, priceCents: 6500, blurb: "One area, done well. Good on a lunch break." },
  ],
  staff: [
    { id: "maya", name: "Maya", role: "Massage therapist", bio: "A sample name. Ten years of deep tissue and sports work.", serviceIds: ["relax-60", "deep-60", "relax-90", "express"] },
    { id: "ethan", name: "Ethan", role: "Massage therapist", bio: "A sample name. Prenatal and relaxation, calm and unhurried.", serviceIds: ["relax-60", "relax-90", "prenatal", "express"] },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Unhurried massage in a quiet room.",
      subheadline: "A small studio in Inglewood with two therapists, warm tables and online booking that takes a minute.",
      ctaLabel: "Book a massage",
    },
    about: {
      body: "Stillwater is two treatment rooms above a bookshop on 9th Avenue. We keep the schedule loose so nobody is rushed in or out, and every visit starts with a short chat about what you need that day. Tea is on before and after.",
    },
    reviews: {
      items: [
        { name: "Claire B.", text: "Booked at 11 pm from my phone, got a reminder the day before. The massage itself was the best I have had in Calgary.", rating: 5 },
        { name: "Daniel R.", text: "Maya found the knot in my shoulder that three other places missed.", rating: 5 },
        { name: "Sofia M.", text: "Ethan made the prenatal massage so comfortable. I have booked again for next month.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Can I bill my insurance?", a: "This is a sample studio, so no. A real studio would explain direct billing here." },
        { q: "How early should I arrive?", a: "Five minutes is plenty. Your time starts when you are on the table." },
        { q: "What if I need to cancel?", a: "Use the link in your confirmation, or call us. Please give us 24 hours if you can." },
        { q: "Is there parking?", a: "Free two-hour street parking on 9th Avenue and 12th Street." },
      ],
    },
    contact: {
      address: "1302 9 Ave SE, Calgary, AB",
      phone: "(403) 555-0172",
      instagram: "stillwatermassageyyc",
      mapQuery: "9 Ave SE, Inglewood, Calgary, AB",
    },
  },
  simple: {
    accent: "#2f6f62",
    tint: "#eef5f2",
    ink: "#14231f",
    glyph: "leaf",
    booking: true,
    eyebrow: "Massage studio in Inglewood, Calgary",
    servicesTitle: "Treatments and prices",
    email: "hello@stillwater.example",
    highlights: [
      { title: "Book in a minute", body: "Pick a treatment, a therapist and a time. Day or night." },
      { title: "Reminders sent for you", body: "A confirmation now and a reminder the day before." },
      { title: "Two quiet rooms", body: "Small on purpose, so nobody is rushed." },
    ],
  },
};
