import type { Locale } from "@/lib/i18n/types";
import type { TenantSite } from "@/lib/site/types";

interface CopyBits {
  hero: { headline: string; subheadline: string; ctaLabel: string };
  about: string;
  services: Record<string, { name: string; blurb: string }>;
  staff: Record<string, { role: string; bio: string }>;
  reviews: { text: string }[];
  faq: { q: string; a: string }[];
  sampleReview: string;
}

const northlineFr: CopyBits = {
  hero: {
    headline: "Des coupes nettes au bord du lac",
    subheadline:
      "Un salon de trois chaises à Chestermere. Réservez en ligne en moins d'une minute, ou entrez quand une chaise est libre.",
    ctaLabel: "Réserver une coupe",
  },
  about:
    "Northline est un salon de quartier : trois chaises, un bon café et des barbiers qui se souviennent de votre coupe. L'horaire est honnête : une coupe de 30 minutes prend 30 minutes.",
  services: {
    cut: { name: "Coupe", blurb: "Tondeuse ou ciseaux, finie par un rasage de nuque à la serviette chaude." },
    fade: { name: "Dégradé à la peau", blurb: "Fondu jusqu'à la peau, avec la ligne." },
    "cut-beard": { name: "Coupe et barbe", blurb: "N'importe quelle coupe, plus une barbe dessinée, lignée et huilée." },
    beard: { name: "Taille de barbe", blurb: "Forme, ligne et huile à barbe." },
    shave: { name: "Rasage à la serviette chaude", blurb: "Rasoir droit, deux serviettes chaudes, finition froide." },
    kids: { name: "Coupe enfant", blurb: "Pour 12 ans et moins. La patience est comprise." },
  },
  staff: {
    marcus: { role: "Propriétaire", bio: "Dégradés. Il coupe à Chestermere depuis onze ans." },
    priya: { role: "Barbière", bio: "Travail aux ciseaux et coupes plus longues. Demandez-lui les crops texturés." },
    jon: { role: "Barbier", bio: "Barbes et rasages au rasoir. Mains calmes, bonne musique." },
  },
  reviews: [
    { text: "Réservé à 20 h pour le lendemain matin, assis à l'heure et sorti en une demi-heure. Le meilleur dégradé que j'aie eu en Alberta." },
    { text: "Priya a coupé ce que je voulais, pas ce qu'elle avait envie de couper. Rare." },
    { text: "J'ai amené mon fils pour sa première vraie coupe. Marcus en a fait un jeu et il veut revenir." },
  ],
  faq: [
    { q: "Acceptez-vous les sans rendez-vous?", a: "Oui, quand une chaise est libre. Réserver en ligne garantit votre heure." },
    { q: "Comment déplacer ou annuler?", a: "Utilisez le lien dans le texto ou le courriel de confirmation. Merci de nous aviser 4 heures d'avance." },
    { q: "Comment paie-t-on?", a: "Carte, débit ou comptant au salon. Rien à payer en ligne." },
    { q: "Y a-t-il du stationnement?", a: "Stationnement gratuit juste devant la porte." },
  ],
  sampleReview: "Avis exemple",
};

const velvetEs: CopyBits = {
  hero: {
    headline: "Uñas bien hechas, siempre",
    subheadline:
      "Estudio de uñas solo con cita en St. Albert. Reserve manicura en gel, pedicura y nail art en menos de un minuto.",
    ctaLabel: "Reservar",
  },
  about:
    "Velvet Nail Studio es un espacio tranquilo, solo con cita, en St. Albert. Usamos gel de grado profesional, desinfectamos todo entre clientes y damos a cada juego el tiempo que merece.",
  services: {
    "classic-mani": { name: "Manicura clásica", blurb: "Forma, limpieza, cutícula y el color que elija." },
    "gel-mani": { name: "Manicura en gel", blurb: "Esmalte en gel de larga duración. Sin descascararse hasta tres semanas." },
    "classic-pedi": { name: "Pedicura clásica", blurb: "Remojo, exfoliación, forma y color. Incluye un masaje corto." },
    "gel-pedi": { name: "Pedicura en gel", blurb: "Todo lo de la pedicura clásica, más esmalte en gel." },
    "nail-art": { name: "Nail art", blurb: "Complemento: líneas, flores, cromo y foil. Se reserva con cualquier servicio." },
    extensions: { name: "Extensiones", blurb: "Extensiones de gel duro, con la forma y el largo que prefiera." },
  },
  staff: {
    nina: { role: "Dueña y técnica", bio: "Especialista en gel y formas limpias. Reserve con ella para extensiones y arte." },
    sara: { role: "Técnica de uñas", bio: "Manos rápidas y un esmalte parejo. Ideal si quiere una cita esta misma semana." },
  },
  reviews: [
    { text: "Las extensiones de Nina duraron cinco semanas sin levantarse. He probado cuatro estudios y es la única en quien confío." },
    { text: "Reservé una pedicura en gel a medianoche y recibí un recordatorio esa mañana. La cita empezó a la hora." },
    { text: "Llevé a mi hija por primera vez. Sara tuvo mucha paciencia. Las dos salimos con las uñas perfectas." },
  ],
  faq: [
    { q: "¿Aceptan gente sin cita?", a: "Solo con cita. Reserve en línea: a menudo hay lugar el mismo día." },
    { q: "¿Cuánto tarda quitar el gel?", a: "Sume 20 minutos a su reserva si hay que retirar gel. Escríbalo al reservar." },
    { q: "¿Qué nail art hacen?", a: "Líneas, flores, cromo y foil. Mande una foto al reservar y lo confirmamos." },
    { q: "¿Tienen tarjetas de regalo?", a: "Sí. Pídala en el estudio o menciónelo al reservar." },
  ],
  sampleReview: "Reseña de ejemplo",
};

function apply(site: TenantSite, copy: CopyBits): TenantSite {
  return {
    ...site,
    services: site.services.map((service) => {
      const next = copy.services[service.id];
      return next ? { ...service, name: next.name, blurb: next.blurb } : service;
    }),
    staff: site.staff.map((member) => {
      const next = copy.staff[member.id];
      return next ? { ...member, role: next.role, bio: next.bio } : member;
    }),
    content: {
      ...site.content,
      hero: copy.hero,
      about: { body: copy.about },
      reviews: {
        items: site.content.reviews.items.map((item, index) => ({
          ...item,
          name: copy.sampleReview,
          text: copy.reviews[index]?.text ?? item.text,
        })),
      },
      faq: {
        items: site.content.faq.items.map((item, index) => copy.faq[index] ?? item),
      },
    },
  };
}

export function demoHasLocale(slug: string, locale: Locale): boolean {
  if (locale === "en") return true;
  if (locale === "fr" && (slug === "northline" || slug === "northline-film")) return true;
  if (locale === "es" && slug === "velvet-nails") return true;
  return false;
}

export function localizeDemo(site: TenantSite, locale: Locale): TenantSite {
  if (locale === "fr" && (site.slug === "northline" || site.slug === "northline-film")) return apply(site, northlineFr);
  if (locale === "es" && site.slug === "velvet-nails") return apply(site, velvetEs);
  return site;
}
