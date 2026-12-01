import type { TenantSite } from "@/lib/site/types";
import { larkhillChiro } from "@/lib/demo/chiropractor";

/**
 * Larkhill Chiropractic in French (WEB-106): the same demo clinic, to show a bilingual booking flow.
 * Same hours, prices and address as the English demo; only the words change.
 */
export const larkhillChiroFr: TenantSite = {
  ...larkhillChiro,
  slug: "larkhill-chiro-fr",
  name: "Clinique chiropratique Larkhill",
  services: [
    { id: "new-patient", name: "Nouveau patient, 45 min", durationMin: 45, bufferMin: 15, priceCents: 13500, blurb: "Votre première visite : une discussion, un examen et un premier ajustement si cela vous convient." },
    { id: "returning", name: "Patient connu, ajustement, 20 min", durationMin: 20, bufferMin: 10, priceCents: 6500, blurb: "Une visite régulière pour les patients que nous avons déjà vus." },
    { id: "returning-extended", name: "Patient connu, visite prolongée, 30 min", durationMin: 30, bufferMin: 10, priceCents: 8500, blurb: "Ajustement et plus de temps pour le travail des tissus mous." },
    { id: "re-exam", name: "Patient connu, réévaluation, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "Un point sur votre évolution et un plan mis à jour." },
    { id: "new-child", name: "Nouveau patient, enfant (moins de 12 ans), 30 min", durationMin: 30, bufferMin: 10, priceCents: 9000, blurb: "Une première visite en douceur pour les enfants, avec un parent dans la pièce." },
  ],
  staff: [
    { id: "amara", name: "Dre Amara", role: "Chiropraticienne", bio: "Un nom d'exemple. Douze ans de pratique, surtout auprès des travailleurs de bureau et des coureurs.", serviceIds: ["new-patient", "returning", "returning-extended", "re-exam", "new-child"] },
    { id: "jordan", name: "Dr Jordan", role: "Chiropraticien", bio: "Un nom d'exemple. Soins familiaux et blessures sportives, calme et clair sur le plan de soins.", serviceIds: ["new-patient", "returning", "returning-extended", "re-exam", "new-child"] },
  ],
  content: {
    ...larkhillChiro.content,
    hero: {
      headline: "Des soins chiropratiques pour bouger librement.",
      subheadline: "Une clinique chaleureuse à Lethbridge avec deux chiropraticiens, des soirées le mercredi et une réservation en ligne qui prend une minute.",
      ctaLabel: "Réserver une visite",
    },
    about: {
      body: "Larkhill est une petite clinique de la 4e Avenue Sud avec deux salles de soins. Chaque première visite commence par un temps d'échange, pour que vous connaissiez le plan et le coût avant de commencer. Nous ne poussons jamais un forfait, et vous pouvez réserver votre prochaine visite en ligne quand cela vous convient.",
    },
    reviews: {
      items: [
        { name: "Karen T.", text: "J'ai réservé sur mon téléphone à l'heure du dîner et j'étais là le lendemain matin. Simple, chaleureux, sans pression.", rating: 5 },
        { name: "Marcus P.", text: "Dr Jordan m'a bien expliqué le plan et le coût de chaque visite dès le départ.", rating: 5 },
        { name: "Elena V.", text: "Nous y amenons notre fils. Il n'est plus nerveux, et les rappels facilitent tout.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Ai-je besoin d'une recommandation?", a: "Non. Vous pouvez réserver directement en ligne ou par téléphone." },
        { q: "Puis-je facturer mon assurance?", a: "Il s'agit d'une clinique d'exemple, donc non. Une vraie clinique expliquerait ici la facturation directe et les reçus." },
        { q: "Comment dois-je m'habiller?", a: "Des vêtements confortables dans lesquels vous pouvez bouger. Votre première visite dure environ 45 minutes." },
        { q: "Y a-t-il du stationnement?", a: "Stationnement gratuit derrière l'édifice et sur la 4e Avenue Sud." },
      ],
    },
  },
  simple: {
    ...larkhillChiro.simple!,
    lang: "fr",
    altLangHref: "/s/larkhill-chiro",
    eyebrow: "Clinique chiropratique à Lethbridge, AB",
    servicesTitle: "Visites et tarifs",
    highlights: [
      { title: "Réservez en une minute", body: "Choisissez une visite, un chiropraticien et une heure. Jour ou nuit." },
      { title: "Rappels envoyés pour vous", body: "Une confirmation maintenant et un rappel la veille." },
      { title: "Nouveaux patients et patients connus", body: "Dites-nous lequel vous êtes. C'est tout ce que nous demandons." },
    ],
  },
};
