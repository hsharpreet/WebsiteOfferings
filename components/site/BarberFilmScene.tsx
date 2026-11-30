"use client";

import { BookButton } from "@/components/booking/BookingContext";
import { FollowsYou } from "@/components/site/FollowsYou";
import { ScrollFilm } from "@/components/site/ScrollFilm";
import { useLocale } from "@/lib/i18n/context";
import type { ScrollFilmBeat } from "@/lib/site/scroll-film";
import type { TenantSite } from "@/lib/site/types";

interface BarberChairTurntableCopy {
  eyebrow: string;
  badge: string;
  headline: string;
  lead: string;
  points: ReadonlyArray<string>;
  desktopHint: string;
  touchHint: string;
  posterAlt: string;
}

interface BarberFilmCopy {
  eyebrow: string;
  badge: string;
  headline: string;
  lead: string;
  scrollHint: string;
  progressLabel: string;
  posterAlt: string;
  beats: ReadonlyArray<ScrollFilmBeat>;
  turntable: BarberChairTurntableCopy;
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
  turntable: {
    eyebrow: "Interactive centrepiece",
    badge: "Follows you · Custom on request",
    headline: "The chair turns to meet you.",
    lead: "Move your cursor across the studio — or drag with a thumb on your phone — to inspect the brass-and-leather chair from −60° to +60°.",
    points: [
      "49 studio frames preloaded progressively for instant response",
      "Follows your pointer on desktop, touch-drag and gentle sway on phones",
      "Automatically drops to a single crisp still for reduced motion or data saver",
    ],
    desktopHint: "Move cursor left or right — or drag",
    touchHint: "Drag left or right to turn",
    posterAlt:
      "Vintage espresso-leather and brushed-brass barber chair on a dark studio background, facing forward.",
  },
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
  turntable: {
    eyebrow: "Pièce maîtresse interactive",
    badge: "Vous suit du regard · Sur demande",
    headline: "Le fauteuil tourne vers vous.",
    lead: "Déplacez votre curseur — ou glissez le doigt sur votre téléphone — pour faire pivoter le fauteuil en cuir et laiton de −60° à +60°.",
    points: [
      "49 images studio préchargées progressivement pour une réponse instantanée",
      "Suit le curseur sur ordinateur, glissement tactile et léger balancement sur téléphone",
      "Passe automatiquement à une image fixe si les animations sont réduites",
    ],
    desktopHint: "Déplacez le curseur — ou glissez",
    touchHint: "Glissez à gauche ou à droite",
    posterAlt:
      "Fauteuil de barbier classique en cuir expresso et laiton brossé sur fond sombre, vu de face.",
  },
};

export const BARBER_FILM_FRAME_COUNT = 60;
export const BARBER_FILM_DESKTOP_PATTERN = "/demo/scroll-film/desktop/frame_{n}.webp";
export const BARBER_FILM_PHONE_PATTERN = "/demo/scroll-film/phone/frame_{n}.webp";

export const BARBER_TURNTABLE_FRAME_COUNT = 49;
export const BARBER_TURNTABLE_CENTER_INDEX = 24;
export const BARBER_TURNTABLE_DESKTOP_PATTERN = "/demo/follows-you/desktop/frame_{n}.webp";
export const BARBER_TURNTABLE_PHONE_PATTERN = "/demo/follows-you/phone/frame_{n}.webp";

/**
 * Showcase animated scenes for `/s/northline-film` (WEB-099 Scroll Film + WEB-101 Follows You).
 * Locally rendered Blender 3D frames (ink/brass palette, commercial-safe, no faces, no logos).
 */
export function BarberFilmScene({ site }: { site: TenantSite }) {
  const { locale } = useLocale();
  const copy = locale === "fr" ? COPY_FR : COPY_EN;

  return (
    <>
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
      <FollowsYou
        eyebrow={copy.turntable.eyebrow}
        badge={copy.turntable.badge}
        headline={copy.turntable.headline}
        lead={copy.turntable.lead}
        points={copy.turntable.points}
        cta={
          <BookButton className="btn btn-primary">{site.content.hero.ctaLabel}</BookButton>
        }
        desktopPattern={BARBER_TURNTABLE_DESKTOP_PATTERN}
        phonePattern={BARBER_TURNTABLE_PHONE_PATTERN}
        frameCount={BARBER_TURNTABLE_FRAME_COUNT}
        stillFrameIndex={BARBER_TURNTABLE_CENTER_INDEX}
        posterAlt={copy.turntable.posterAlt}
        desktopHint={copy.turntable.desktopHint}
        touchHint={copy.turntable.touchHint}
        stageBg="#040202"
      />
    </>
  );
}
