import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo tenant for an auto detailing shop — shows the glass template works for trades/automotive.
 * All data is fictional. Phone uses the 555-01xx range reserved for fiction.
 */
export const apexAuto: TenantSite = {
  slug: "apex-auto",
  name: "Apex Auto Detailing",
  wordmark: "Apex Auto",
  kind: "auto_detailing",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(8), close: h(18) },
    { weekday: 2, open: h(8), close: h(18) },
    { weekday: 3, open: h(8), close: h(18) },
    { weekday: 4, open: h(8), close: h(18) },
    { weekday: 5, open: h(8), close: h(18) },
    { weekday: 6, open: h(9), close: h(17) },
  ],
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "express-wash",
      name: "Express wash",
      durationMin: 60,
      bufferMin: 15,
      priceCents: 5000,
      blurb: "Exterior hand wash, windows, tires and a quick vacuum.",
    },
    {
      id: "interior-clean",
      name: "Interior deep clean",
      durationMin: 180,
      bufferMin: 30,
      priceCents: 18000,
      blurb: "Full interior extraction, leather or fabric clean, glass and trim.",
    },
    {
      id: "full-detail",
      name: "Full detail",
      durationMin: 300,
      bufferMin: 30,
      priceCents: 28000,
      blurb: "Complete interior deep clean plus machine polish and carnauba wax.",
    },
    {
      id: "paint-correction",
      name: "Paint correction",
      durationMin: 480,
      bufferMin: 60,
      priceCents: 80000,
      blurb: "Multi-stage machine polish to remove swirls, scratches and oxidation.",
    },
    {
      id: "ceramic-coating",
      name: "Ceramic coating",
      durationMin: 480,
      bufferMin: 60,
      priceCents: 150000,
      blurb: "Professional-grade nano-ceramic. Three to five years of hydrophobic protection.",
    },
    {
      id: "engine-bay",
      name: "Engine bay clean",
      durationMin: 90,
      bufferMin: 30,
      priceCents: 12000,
      blurb: "Safe degreasing, rinse and dry. Can be added to any service.",
    },
  ],
  staff: [
    {
      id: "derek",
      name: "Derek",
      role: "Owner & Lead Detailer",
      bio: "Paint correction and ceramic coating specialist. Six years in the detail bay.",
      serviceIds: ["express-wash", "interior-clean", "full-detail", "paint-correction", "ceramic-coating", "engine-bay"],
    },
    {
      id: "cal",
      name: "Cal",
      role: "Detailer",
      bio: "Fast and thorough on interiors and washes. Handles weekday drop-offs.",
      serviceIds: ["express-wash", "interior-clean", "full-detail", "engine-bay"],
      hours: [
        { weekday: 1, open: h(8), close: h(17) },
        { weekday: 2, open: h(8), close: h(17) },
        { weekday: 3, open: h(8), close: h(17) },
        { weekday: 4, open: h(8), close: h(17) },
      ],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "Your car, showroom ready",
      subheadline:
        "Red Deer's trusted detail shop. Book paint correction, ceramic coatings and full details online. Drop-off or mobile available.",
      ctaLabel: "Book a detail",
    },
    about: {
      body: "Apex Auto Detailing is a two-bay shop in Red Deer focused on paint protection and paint correction. We take one or two cars a day so every vehicle gets the full attention it deserves — no assembly-line shortcuts.",
    },
    reviews: {
      items: [
        {
          name: "Sample review",
          text: "Derek removed a year's worth of swirl marks I thought were permanent. The paint looks better than when I bought it.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Booked a ceramic coating for my truck. Derek walked me through every step. Worth every penny.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Cal turned around an interior deep clean in three hours. Dog hair, mud, everything gone. Unreal.",
          rating: 5,
        },
      ],
    },
    faq: {
      items: [
        {
          q: "How long does a full detail take?",
          a: "Usually 4–6 hours depending on vehicle size and condition. We'll give you a realistic time when you book.",
        },
        {
          q: "Do you offer mobile detailing?",
          a: "Yes — mobile is available within 30 km of Red Deer for interior cleans and washes. Mention it when you book.",
        },
        {
          q: "Is ceramic coating worth it?",
          a: "If you want to wash less often and keep the paint protected for years, yes. Book a free consult first.",
        },
        {
          q: "Can I wait at the shop?",
          a: "For express washes, yes. For anything over an hour we recommend dropping off — we'll text when it's ready.",
        },
      ],
    },
    contact: {
      address: "Red Deer, Alberta",
      phone: "(403) 555-0319",
      instagram: "apexautodetailing",
      mapQuery: "Red Deer, AB",
    },
  },
};
