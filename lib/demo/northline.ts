import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo tenant used for the template preview and sales demos.
 * Everything here is sample content and the page says so (isDemo).
 * Phone uses the 555-01xx range reserved for fiction.
 */
export const northline: TenantSite = {
  slug: "northline",
  name: "Northline Barber Co.",
  wordmark: "Northline",
  kind: "barbershop",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 2, open: h(9), close: h(19) },
    { weekday: 3, open: h(9), close: h(19) },
    { weekday: 4, open: h(9), close: h(20) },
    { weekday: 5, open: h(9), close: h(20) },
    { weekday: 6, open: h(9), close: h(17) },
  ],
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "cut",
      name: "Haircut",
      durationMin: 30,
      bufferMin: 0,
      priceCents: 3500,
      blurb: "Clippers or scissors, finished with a hot-towel neck shave.",
    },
    {
      id: "fade",
      name: "Skin fade",
      durationMin: 45,
      bufferMin: 0,
      priceCents: 4200,
      blurb: "Blended down to the skin, line-up included.",
    },
    {
      id: "cut-beard",
      name: "Cut and beard",
      durationMin: 45,
      bufferMin: 5,
      priceCents: 5200,
      blurb: "Any haircut plus a shaped, lined and oiled beard.",
    },
    {
      id: "beard",
      name: "Beard trim",
      durationMin: 15,
      bufferMin: 0,
      priceCents: 2000,
      blurb: "Shape, line-up and beard oil.",
    },
    {
      id: "shave",
      name: "Hot towel shave",
      durationMin: 30,
      bufferMin: 5,
      priceCents: 3800,
      blurb: "Straight razor, two hot towels, cold finish.",
    },
    {
      id: "kids",
      name: "Kids cut",
      durationMin: 20,
      bufferMin: 0,
      priceCents: 2500,
      blurb: "For 12 and under. Patience included.",
    },
  ],
  staff: [
    {
      id: "marcus",
      name: "Marcus",
      role: "Owner",
      bio: "Fades and tapers. Has cut in Chestermere for eleven years.",
      serviceIds: ["cut", "fade", "cut-beard", "beard", "kids"],
    },
    {
      id: "priya",
      name: "Priya",
      role: "Barber",
      bio: "Scissor work and longer styles. Ask her about textured crops.",
      serviceIds: ["cut", "cut-beard", "beard", "kids"],
      hours: [
        { weekday: 3, open: h(11), close: h(19) },
        { weekday: 4, open: h(11), close: h(20) },
        { weekday: 5, open: h(11), close: h(20) },
        { weekday: 6, open: h(9), close: h(17) },
      ],
    },
    {
      id: "jon",
      name: "Jon",
      role: "Barber",
      bio: "Beards and straight-razor shaves. Calm hands, good playlist.",
      serviceIds: ["cut", "beard", "shave", "cut-beard"],
      hours: [
        { weekday: 2, open: h(9), close: h(17) },
        { weekday: 3, open: h(9), close: h(17) },
        { weekday: 5, open: h(12), close: h(20) },
        { weekday: 6, open: h(9), close: h(17) },
      ],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Sharp cuts by the lake",
      subheadline:
        "A three-chair barbershop in Chestermere. Book online in under a minute, or walk in when a chair is free.",
      ctaLabel: "Book a cut",
    },
    about: {
      body: "Northline is a neighbourhood shop: three chairs, good coffee and barbers who remember how you like it. We keep the schedule honest, so a 30-minute cut takes 30 minutes.",
    },
    reviews: {
      items: [
        {
          name: "Sample review",
          text: "Booked at 8 pm for the next morning, was in the chair on time and out in half an hour. Best fade I've had in Alberta.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Priya listened to what I actually wanted instead of what she wanted to cut. Rare.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Took my son for his first real haircut. Marcus made it fun and he wants to go back.",
          rating: 5,
        },
      ],
    },
    faq: {
      items: [
        {
          q: "Do you take walk-ins?",
          a: "Yes, when a chair is free. Booking online guarantees your time.",
        },
        {
          q: "How do I move or cancel my booking?",
          a: "Use the link in your confirmation text or email. Please give us 4 hours' notice.",
        },
        {
          q: "How do I pay?",
          a: "Tap, debit, credit or cash in the shop. You don't pay anything online.",
        },
        {
          q: "Is there parking?",
          a: "Free parking right outside the door.",
        },
      ],
    },
    contact: {
      address: "Chestermere, Alberta",
      phone: "(403) 555-0142",
      instagram: "northline.barber",
      mapQuery: "Chestermere, AB",
    },
  },
};
