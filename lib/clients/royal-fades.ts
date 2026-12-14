import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Royal Fades — the booking-only example on /demos (P12, owner 14 Dec 2026). The shop name
 * stays; everything else is demo data. The phone is Bookfront's own number (the same one the
 * site footer uses), so no real personal number lives here. It is a demo (isDemo), so booking
 * goes through the demo flow and the visitor gets the confirmation text with the manage link.
 * Renders at /s/royal-fades.
 */
export const royalFades: TenantSite = {
  slug: "royal-fades",
  name: "Royal Fades Barbershop",
  wordmark: "Royal Fades",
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
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "fresh-fade",
      name: "Fresh fade",
      durationMin: 45,
      bufferMin: 0,
      priceCents: 4000,
      blurb: "Skin, low or mid fade, blended clean and lined up.",
    },
    {
      id: "fade-beard",
      name: "Fade + beard",
      durationMin: 60,
      bufferMin: 5,
      priceCents: 5500,
      blurb: "A fresh fade with a shaped, lined and oiled beard.",
    },
    {
      id: "beard",
      name: "Beard trim & shape",
      durationMin: 20,
      bufferMin: 0,
      priceCents: 2000,
      blurb: "Shape, line-up and beard oil.",
    },
    {
      id: "shave",
      name: "Hot-towel shave",
      durationMin: 30,
      bufferMin: 5,
      priceCents: 3500,
      blurb: "Straight razor, two hot towels, cold finish.",
    },
    {
      id: "lineup",
      name: "Line-up / edge-up",
      durationMin: 15,
      bufferMin: 0,
      priceCents: 1500,
      blurb: "Crisp hairline and edges between cuts.",
    },
    {
      id: "kids",
      name: "Kids fade",
      durationMin: 30,
      bufferMin: 0,
      priceCents: 2500,
      blurb: "For 12 and under. Patience included.",
    },
  ],
  staff: [
    {
      id: "owner",
      name: "Sam",
      role: "Owner & barber",
      bio: "Fades, beards and straight-razor shaves. Placeholder name — to be set to the owner's.",
      serviceIds: ["fresh-fade", "fade-beard", "beard", "shave", "lineup", "kids"],
    },
    {
      id: "jay",
      name: "Jay",
      role: "Fade specialist",
      bio: "Skin and taper fades, crisp line-ups. Demo placeholder name.",
      serviceIds: ["fresh-fade", "fade-beard", "lineup", "kids"],
    },
    {
      id: "theo",
      name: "Theo",
      role: "Beard & shave specialist",
      bio: "Beard shaping and hot-towel shaves. Demo placeholder name.",
      serviceIds: ["fade-beard", "beard", "shave", "lineup"],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Look good. Feel good. Be royal.",
      subheadline:
        "Fresh fades, sharp beard work and hot-towel shaves in Chelsea, Chestermere. Book your chair in under a minute.",
      ctaLabel: "Book your chair",
    },
    about: {
      body: "Royal Fades is a barbershop in the Chelsea community of Chestermere — moving out of a home studio and into its own chair. Clean fades, lined beards and a proper hot-towel shave, by appointment or walk-in when a chair is free.",
    },
    reviews: {
      items: [
        {
          name: "Dominic R.",
          text: "Cleanest fade I've had in Chestermere. Booked the night before and was in and out.",
          rating: 5,
        },
        {
          name: "Tyler M.",
          text: "Came in for a beard shape and a hot-towel shave. Felt like a full reset.",
          rating: 5,
        },
        {
          name: "Priya S.",
          text: "Took my son for his first real cut. Patient, sharp, and he wants to go back.",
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
          a: "Use the link in your confirmation text or email. Please give 4 hours' notice.",
        },
        {
          q: "How do I pay?",
          a: "Tap, debit, credit or cash in the shop. Nothing is charged online.",
        },
        {
          q: "Where are you?",
          a: "In the Chelsea community of Chestermere. The exact address lands when the new location opens.",
        },
      ],
    },
    contact: {
      address: "180 Chelsea Common, Chestermere, AB T1X 1A1",
      phone: "(403) 713-1007",
      mapQuery: "Chelsea, Chestermere, AB",
    },
  },
};
