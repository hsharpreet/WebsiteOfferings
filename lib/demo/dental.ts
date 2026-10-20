import type { TenantSite } from "@/lib/site/types";

const h = (hours: number, minutes = 0) => hours * 60 + minutes;

/**
 * Demo tenant for a dental office — shows the glass template works across verticals.
 * All data is fictional. Phone uses the 555-01xx range reserved for fiction.
 */
export const brentwoodDental: TenantSite = {
  slug: "brentwood-dental",
  name: "Brentwood Dental Centre",
  wordmark: "Brentwood Dental",
  kind: "dental",
  timezone: "America/Edmonton",
  theme: "glass",
  isDemo: true,
  hours: [
    { weekday: 1, open: h(8), close: h(17) },
    { weekday: 2, open: h(8), close: h(17) },
    { weekday: 3, open: h(8), close: h(19) },
    { weekday: 4, open: h(8), close: h(17) },
    { weekday: 5, open: h(8), close: h(16) },
    { weekday: 6, open: h(9), close: h(14) },
  ],
  closedDates: ["2026-11-11", "2026-12-25", "2026-12-26", "2027-01-01"],
  services: [
    {
      id: "checkup",
      name: "Checkup + clean",
      durationMin: 60,
      bufferMin: 10,
      priceCents: 18000,
      blurb: "Full exam, X-rays and a professional clean. Most insurance plans cover this twice a year.",
    },
    {
      id: "whitening",
      name: "Teeth whitening",
      durationMin: 90,
      bufferMin: 10,
      priceCents: 35000,
      blurb: "In-chair whitening with take-home trays. Results in one visit.",
    },
    {
      id: "filling",
      name: "Tooth filling",
      durationMin: 60,
      bufferMin: 10,
      priceCents: 22000,
      blurb: "Tooth-coloured composite resin. Price varies by size — we confirm before we start.",
    },
    {
      id: "emergency",
      name: "Emergency exam",
      durationMin: 45,
      bufferMin: 15,
      priceCents: 12000,
      blurb: "Toothache, chipped tooth or swelling — we'll see you the same day.",
    },
    {
      id: "consult",
      name: "New patient consult",
      durationMin: 45,
      bufferMin: 10,
      priceCents: 0,
      blurb: "Free 45-minute visit to meet the team, review your history and build a care plan.",
    },
  ],
  staff: [
    {
      id: "dr-chen",
      name: "Dr. Michelle Chen",
      role: "General Dentist",
      bio: "15 years of general and cosmetic dentistry in Calgary. Gentle technique, zero judgment.",
      serviceIds: ["checkup", "whitening", "filling", "emergency", "consult"],
    },
    {
      id: "dr-patel",
      name: "Dr. Rohan Patel",
      role: "General Dentist",
      bio: "Focused on anxious patients and complex restorations. Sedation dentistry available.",
      serviceIds: ["checkup", "filling", "emergency", "consult"],
      hours: [
        { weekday: 1, open: h(10), close: h(17) },
        { weekday: 3, open: h(8), close: h(19) },
        { weekday: 4, open: h(8), close: h(17) },
        { weekday: 6, open: h(9), close: h(14) },
      ],
    },
  ],
  content: {
    version: 1,
    hero: {
      headline: "A calm, modern dental practice",
      subheadline:
        "Accepting new patients in Brentwood, Calgary. Book your checkup online in under a minute — no phone tag.",
      ctaLabel: "Book appointment",
    },
    about: {
      body: "Brentwood Dental Centre is a two-dentist practice focused on making dental care feel less like a chore. We run on time, explain what we're doing and send you away with a clear plan, not a surprise bill.",
    },
    reviews: {
      items: [
        {
          name: "Sample review",
          text: "Dr. Chen noticed a crack my last dentist missed for two years. I was in and out in an hour with a proper fix. Worth switching.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "I hadn't been to a dentist in six years. No lecture, just a plan. Already booked my follow-up.",
          rating: 5,
        },
        {
          name: "Sample review",
          text: "Emergency on a Friday afternoon — they fit me in by 3 pm. Tooth fixed, pain gone. Can't thank them enough.",
          rating: 5,
        },
      ],
    },
    faq: {
      items: [
        {
          q: "Are you accepting new patients?",
          a: "Yes. Book a free new-patient consult online — no referral needed.",
        },
        {
          q: "Do you direct-bill insurance?",
          a: "We direct-bill most major Alberta insurance plans. Confirm yours when you book.",
        },
        {
          q: "What if I'm nervous about the dentist?",
          a: "Dr. Patel specialises in anxious patients. Mention it when you book and we'll plan accordingly.",
        },
        {
          q: "How do I cancel or reschedule?",
          a: "Use the link in your confirmation email or text. Please give us 48 hours' notice.",
        },
      ],
    },
    contact: {
      address: "Brentwood, Calgary, Alberta",
      phone: "(403) 555-0187",
      instagram: "brentwooddental",
      mapQuery: "Brentwood, Calgary, AB",
    },
  },
};
