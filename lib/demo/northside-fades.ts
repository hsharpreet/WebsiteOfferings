import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo of the Booking system for a barbershop, in the style of a real prospect's design but with
 * nothing real in it (P10): the shop, the barber, the address, the reviews and the phone are made up
 * (555 range reserved for fiction). Bookings made here are not real. Do not copy real client details
 * (lib/clients/*) into this file.
 */
export const northsideFades: TenantSite = {
  slug: "northside-fades",
  name: "Northside Fades Barbershop",
  wordmark: "Northside Fades",
  kind: "barbershop",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 2, open: h(10), close: h(19) },
    { weekday: 3, open: h(10), close: h(19) },
    { weekday: 4, open: h(10), close: h(20) },
    { weekday: 5, open: h(10), close: h(20) },
    { weekday: 6, open: h(9), close: h(17) },
  ],
  closedDates: ["2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    { id: "fresh-fade", name: "Fresh fade", durationMin: 45, bufferMin: 0, priceCents: 4000, blurb: "Skin, low or mid fade, blended clean and lined up." },
    { id: "fade-beard", name: "Fade + beard", durationMin: 60, bufferMin: 5, priceCents: 5500, blurb: "A fresh fade with a shaped, lined and oiled beard." },
    { id: "beard", name: "Beard trim & shape", durationMin: 20, bufferMin: 0, priceCents: 2000, blurb: "Shape, line-up and beard oil." },
    { id: "shave", name: "Hot-towel shave", durationMin: 30, bufferMin: 5, priceCents: 3500, blurb: "Straight razor, two hot towels, cold finish." },
    { id: "lineup", name: "Line-up / edge-up", durationMin: 15, bufferMin: 0, priceCents: 1500, blurb: "Crisp hairline and edges between cuts." },
    { id: "kids", name: "Kids fade", durationMin: 30, bufferMin: 0, priceCents: 2500, blurb: "For 12 and under. Patience included." },
  ],
  staff: [
    {
      id: "barber",
      name: "Alex",
      role: "Barber",
      bio: "A sample name. Fades, beards and straight-razor shaves.",
      serviceIds: ["fresh-fade", "fade-beard", "beard", "shave", "lineup", "kids"],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Look good. Feel good. Book in a minute.",
      subheadline: "Fresh fades, sharp beard work and hot-towel shaves, with online booking that takes under a minute.",
      ctaLabel: "Book your chair",
    },
    about: {
      body: "Northside Fades is a sample barbershop. Clean fades, lined beards and a proper hot-towel shave, by appointment or walk-in when a chair is free. Every name, price and review on this page is made up to show what your own booking website could look like.",
    },
    reviews: {
      items: [
        { name: "Dominic R.", text: "Cleanest fade I have had in the city. Booked the night before and was in and out.", rating: 5 },
        { name: "Tyler M.", text: "Beard shape and a hot-towel shave. Felt like a full reset.", rating: 5 },
        { name: "Priya S.", text: "Took my son for his first real cut. Patient, sharp, and he wants to go back.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Do you take walk-ins?", a: "Yes, when a chair is free. Booking online guarantees your time." },
        { q: "How do I move or cancel my booking?", a: "Use the link in your confirmation text or email. Please give 4 hours' notice." },
        { q: "How do I pay?", a: "Tap, debit, credit or cash in the shop. Nothing is charged online." },
        { q: "Is this a real shop?", a: "No, it is a demo. Bookings made here are not real." },
      ],
    },
    contact: {
      address: "100 Example St NW, Calgary, AB",
      phone: "(403) 555-0148",
      mapQuery: "Calgary, AB",
    },
  },
};
