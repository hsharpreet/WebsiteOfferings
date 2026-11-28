/**
 * Shapes for one tenant's public site.
 * Mirrors docs/04-data-model.md: hours, services and staff come from their own tables;
 * `content` is the `sites.content` JSONB (v1). Until Supabase is wired (week 1-2),
 * the demo tenant in lib/demo supplies these objects directly.
 */

import type { PaletteId } from "./palettes";

/** 0 = Sunday ... 6 = Saturday, matching availability_rules.weekday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Minutes after local midnight, e.g. 9:30 am = 570 */
export type Minutes = number;

export interface OpeningWindow {
  weekday: Weekday;
  open: Minutes;
  close: Minutes;
}

export interface Service {
  id: string;
  name: string;
  durationMin: number;
  bufferMin: number;
  priceCents: number | null;
  /** Short line under the name; AI-written from the wizard in production */
  blurb?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio?: string;
  photoUrl?: string | null;
  serviceIds: string[];
  /** Personal hours; falls back to shop hours when omitted */
  hours?: OpeningWindow[];
}

export interface SiteContent {
  version: 1;
  hero: { headline: string; subheadline: string; ctaLabel: string };
  about: { body: string };
  reviews: { items: { name: string; text: string; rating: number }[] };
  faq: { items: { q: string; a: string }[] };
  contact: { address: string; phone: string; instagram?: string; mapQuery: string };
}

export interface TenantSite {
  slug: string;
  name: string;
  /** Short form used in the wordmark when the name is long */
  wordmark: string;
  kind: "barbershop" | "salon" | "dental" | "nail_studio" | "auto_detailing" | "real_estate" | "other";
  timezone: string;
  theme: "glass";
  isDemo: boolean;
  hours: OpeningWindow[];
  /** ISO local dates (YYYY-MM-DD) the shop is closed, e.g. statutory holidays */
  closedDates: string[];
  services: Service[];
  staff: StaffMember[];
  /** Slot grid in minutes (5, 10, 15, 20, 30 or 60). Defaults to 15. Used by the /book page. */
  slotStepMin?: number;
  content: SiteContent;
  /**
   * Set for the plain, lightly-styled template (the $49 "Website" look, no scroll scenes).
   * Absent = the animated template the first five demos use.
   */
  simple?: SimpleLook;
  /** Colour preset chosen at intake (docs/playbook/INTAKE.md section 2). Informational for now. */
  palette?: PaletteId;
  /** The client's Cal.com event link; the Book button opens it in a new tab. */
  bookingUrl?: string;
  /** Public phone in E.164, e.g. +14035550123. */
  phoneE164?: string;
  /** True once the client is paid and live, so the page can be found on Google. Absent = noindex. */
  indexable?: boolean;
  /** Name shown as the sender of booking texts. The number itself stays in server config. */
  smsSenderName?: string;
}

/** Colours and a few words for the simple template. */
export interface SimpleLook {
  /** Main brand colour (buttons, links), as a CSS colour. */
  accent: string;
  /** A soft background tint for alternate sections. */
  tint: string;
  /** Dark ink for headings. */
  ink: string;
  /** False = no online booking: the page offers call, email and directions instead. */
  booking: boolean;
  /** Short line above the headline, e.g. "Pet supplies in Kensington". */
  eyebrow: string;
  /** Heading of the services/products section. */
  servicesTitle: string;
  /** Three short highlights shown under the hero. */
  highlights: { title: string; body: string }[];
  /** Optional email shown in the contact section. */
  email?: string;
  /** The drawing in the hero card. */
  glyph: "paw" | "leaf";
  /** Prices are "from" amounts (products) rather than fixed service prices. */
  pricesFrom?: boolean;
  /** Language of the template's own words (buttons, headings). Defaults to English. */
  lang?: "en" | "fr";
  /** The same demo in the other language, linked from the header. */
  altLangHref?: string;
}
