import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo tenant for a nail studio — shows the glass template works for beauty/nail verticals.
 * All data is fictional. Phone uses the 555-01xx range reserved for fiction.
 */
export const velvetNails: TenantSite = {
  slug: "velvet-nails",
  name: "Velvet Nail Studio",
  wordmark: "Velvet Nails",
  kind: "nail_studio",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 2, open: h(9), close: h(18) },
    { weekday: 3, open: h(9), close: h(18) },
    { weekday: 4, open: h(9), close: h(18) },
    { weekday: 5, open: h(9), close: h(20) },
    { weekday: 6, open: h(9), close: h(20) },
    { weekday: 0, open: h(10), close: h(16) },
  ],
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "classic-mani",
      name: "Classic manicure",
      durationMin: 30,
      bufferMin: 5,
      priceCents: 3000,
      blurb: "Shape, clean, cuticle care and colour of your choice.",
    },
    {
      id: "gel-mani",
      name: "Gel manicure",
      durationMin: 45,
      bufferMin: 5,
      priceCents: 5000,
      blurb: "Long-lasting gel polish. Chip-free for up to three weeks.",
    },
    {
      id: "classic-pedi",
      name: "Classic pedicure",
      durationMin: 45,
      bufferMin: 5,
      priceCents: 4500,
      blurb: "Soak, exfoliate, shape and colour. Includes a short massage.",
    },
    {
      id: "gel-pedi",
      name: "Gel pedicure",
      durationMin: 60,
      bufferMin: 5,
      priceCents: 6500,
      blurb: "Everything in the classic pedicure plus gel polish.",
    },
    {
      id: "nail-art",
      name: "Nail art",
      durationMin: 30,
      bufferMin: 0,
      priceCents: 2000,
      blurb: "Add-on: minimalist lines, florals, chrome and foils. Book with any service.",
    },
    {
      id: "extensions",
      name: "Nail extensions",
      durationMin: 90,
      bufferMin: 10,
      priceCents: 9000,
      blurb: "Hard gel extensions shaped and finished to your preferred length.",
    },
  ],
  staff: [
    {
      id: "nina",
      name: "Nina",
      role: "Owner & Nail Tech",
      bio: "Gel specialist with a love for clean, editorial shapes. Book her for extensions and art.",
      serviceIds: ["classic-mani", "gel-mani", "classic-pedi", "gel-pedi", "nail-art", "extensions"],
    },
    {
      id: "sara",
      name: "Sara",
      role: "Nail Tech",
      bio: "Quick hands, perfect polish. Great for same-week appointments.",
      serviceIds: ["classic-mani", "gel-mani", "classic-pedi", "gel-pedi", "nail-art"],
      hours: [
        { weekday: 3, open: h(10), close: h(18) },
        { weekday: 4, open: h(10), close: h(18) },
        { weekday: 5, open: h(10), close: h(20) },
        { weekday: 6, open: h(9), close: h(20) },
        { weekday: 0, open: h(10), close: h(16) },
      ],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Nails done right, every time",
      subheadline:
        "St. Albert's appointment-only nail studio. Book gel manicures, pedicures and nail art online in under a minute.",
      ctaLabel: "Book now",
    },
    about: {
      body: "Velvet Nail Studio is a calm, appointment-only space in St. Albert. We use professional-grade gel products, sanitise everything between clients and give every set the time it deserves — no rush, no shortcuts.",
    },
    reviews: {
      items: [
        {
          name: "Sample review",
          text: "Nina's extensions lasted five weeks without lifting. I've tried four studios and she's the only one I trust.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Booked a gel pedi online at midnight, got a reminder the morning of. Appointment started exactly on time.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Brought my daughter for the first time. Sara was so patient with her. We both left with perfect nails.",
          rating: 5,
        },
      ],
    },
    faq: {
      items: [
        {
          q: "Do you take walk-ins?",
          a: "We're appointment-only. Book online — same-day slots are often available.",
        },
        {
          q: "How long does gel removal take?",
          a: "Add 20 minutes to your booking if you need gel soaked off. Note it when you book.",
        },
        {
          q: "What nail art do you offer?",
          a: "Minimalist lines, florals, chrome and foils. Send an inspo photo when you book and we'll confirm.",
        },
        {
          q: "Do you offer gift cards?",
          a: "Yes — ask at the studio or mention it when you book.",
        },
      ],
    },
    contact: {
      address: "St. Albert, Alberta",
      phone: "(780) 555-0234",
      instagram: "velvetnailstudio",
      mapQuery: "St. Albert, AB",
    },
  },
};
