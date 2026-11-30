"use client";

import { BookButton } from "@/components/booking/BookingContext";
import { ScrollFilm } from "@/components/site/ScrollFilm";
import { useLocale } from "@/lib/i18n/context";
import type { ScrollFilmBeat } from "@/lib/site/scroll-film";
import type { TenantSite } from "@/lib/site/types";

interface BarberFilmCopy {
  eyebrow: string;
  badge: string;
  headline: string;
  lead: string;
  scrollHint: string;
  progressLabel: string;
  posterAlt: string;
  beats: ReadonlyArray<ScrollFilmBeat>;
}

const COPY_EN: BarberFilmCopy = {
  eyebrow: "The craft",
  badge: "Scroll film demo · Custom on request",
  headline: "From cold steel to the chair.",
  lead: "Scroll slowly to sweep the studio light across the counter and into the chair.",
  scrollHint: "Scroll to scrub",
  progressLabel: "Barbershop scroll film progress",
  posterAlt:
    "Classic steel barber shears and a brushed brass clipper on a dark stone counter under a warm spotlight, with a leather barber chair behind.",
  beats: [
    {
      eyebrow: "01 · Steel",
      title: "Hand-honed shears on dark stone",
      body: "Balanced blades laid out before every cut — built for clean scissor work and textured crops.",
      start: 0,
      end: 0.38,
    },
    {
      eyebrow: "02 · Brass",
      title: "Weighted clippers, zero rush",
      body: "Close taper blends and crisp line-ups under warm light, never hurried past your booking slot.",
      start: 0.32,
      end: 0.7,
    },
    {
      eyebrow: "03 · The chair",
      title: "Your seat by the lake",
      body: "Pick your barber and time online in under a minute — walk in and sit straight down.",
      start: 0.64,
      end: 1,
    },
  ],
};

const COPY_FR: BarberFilmCopy = {
  eyebrow: "Le savoir-faire",
  badge: "Démo film au défilement · Sur demande",
  headline: "De l'acier froid jusqu'au fauteuil.",
  lead: "Défilez doucement pour balayer la lumière sur le comptoir jusqu'au fauteuil en cuir.",
  scrollHint: "Défilez pour animer",
  progressLabel: "Progression du film de barbier",
  posterAlt:
    "Ciseaux de barbier en acier et tondeuse en laiton sur un comptoir de pierre sombre sous un projecteur chaud, avec un fauteuil de barbier en cuir à l'arrière.",
  beats: [
    {
      eyebrow: "01 · Acier",
      title: "Ciseaux affûtés sur pierre sombre",
      body: "Des lames équilibrées prêtes avant chaque coupe, pour un travail net aux ciseaux.",
      start: 0,
      end: 0.38,
    },
    {
      eyebrow: "02 · Laiton",
      title: "Tondeuse lourde, sans précipitation",
      body: "Dégradés nets et contours précis sous une lumière chaude, à votre rythme.",
      start: 0.32,
      end: 0.7,
    },
    {
      eyebrow: "03 · Le fauteuil",
      title: "Votre place au bord du lac",
      body: "Choisissez votre barbier et votre heure en ligne en moins d'une minute.",
      start: 0.64,
      end: 1,
    },
  ],
};

export const BARBER_FILM_FRAME_COUNT = 60;
export const BARBER_FILM_DESKTOP_PATTERN = "/demo/scroll-film/desktop/frame_{n}.webp";
export const BARBER_FILM_PHONE_PATTERN = "/demo/scroll-film/phone/frame_{n}.webp";

/**
 * Showcase scroll-film scene for `/s/northline-film` (WEB-099 / D-022 A).
 * 60 locally rendered Blender 3D frames (ink/brass palette, commercial-safe, no faces).
 */
export function BarberFilmScene({ site }: { site: TenantSite }) {
  const { locale } = useLocale();
  const copy = locale === "fr" ? COPY_FR : COPY_EN;

  return (
    <ScrollFilm
      eyebrow={copy.eyebrow}
      badge={copy.badge}
      headline={copy.headline}
      lead={copy.lead}
      cta={
        <BookButton className="btn btn-primary">{site.content.hero.ctaLabel}</BookButton>
      }
      desktopPattern={BARBER_FILM_DESKTOP_PATTERN}
      phonePattern={BARBER_FILM_PHONE_PATTERN}
      frameCount={BARBER_FILM_FRAME_COUNT}
      stillFrameIndex={0}
      posterAlt={copy.posterAlt}
      beats={copy.beats}
      scrollHint={copy.scrollHint}
      progressLabel={copy.progressLabel}
    />
  );
}
