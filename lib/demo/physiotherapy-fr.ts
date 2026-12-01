import type { TenantSite } from "@/lib/site/types";
import { ridgewayPhysio } from "@/lib/demo/physiotherapy";

/**
 * Ridgeway Physiotherapy in French (WEB-107): the same demo clinic, to show a bilingual booking flow.
 * Same hours, prices and address as the English demo; only the words change.
 */
export const ridgewayPhysioFr: TenantSite = {
  ...ridgewayPhysio,
  slug: "ridgeway-physio-fr",
  name: "Physiothérapie Ridgeway",
  services: [
    { id: "initial-assessment", name: "Évaluation initiale, 60 min", durationMin: 60, bufferMin: 15, priceCents: 13000, blurb: "Votre première visite : une discussion, une évaluation manuelle et un plan clair avant de repartir." },
    { id: "follow-up", name: "Visite de suivi, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "Une séance de traitement pour les patients que nous avons déjà évalués." },
    { id: "follow-up-extended", name: "Visite de suivi prolongée, 45 min", durationMin: 45, bufferMin: 10, priceCents: 12000, blurb: "Un suivi avec plus de temps pour le travail manuel et les exercices." },
    { id: "reassessment", name: "Réévaluation, 30 min", durationMin: 30, bufferMin: 10, priceCents: 9500, blurb: "Un point sur votre progression et un plan mis à jour." },
  ],
  staff: [
    { id: "priya", name: "Priya", role: "Physiothérapeute", bio: "Un nom d'exemple. Dix ans de pratique, surtout en sport et en retour à l'activité.", serviceIds: ["initial-assessment", "follow-up", "follow-up-extended", "reassessment"] },
    { id: "daniel", name: "Daniel", role: "Physiothérapeute", bio: "Un nom d'exemple. Tensions liées au travail de bureau, calme et clair sur le plan de soins.", serviceIds: ["initial-assessment", "follow-up", "follow-up-extended", "reassessment"] },
  ],
  content: {
    ...ridgewayPhysio.content,
    hero: {
      headline: "De la physiothérapie pour reprendre vos activités.",
      subheadline: "Une clinique chaleureuse à Red Deer avec deux physiothérapeutes, des soirées le mercredi et une réservation en ligne qui prend une minute.",
      ctaLabel: "Réserver une visite",
    },
    about: {
      body: "Ridgeway est une petite clinique de l'avenue Gaetz avec une salle de soins pour chaque physiothérapeute et un espace d'exercices lumineux. Chaque évaluation initiale commence par un temps d'échange, pour que vous connaissiez le plan et le coût avant de commencer. Nous ne poussons jamais un forfait, et vous pouvez réserver votre prochaine visite en ligne quand cela vous convient.",
    },
    reviews: {
      items: [
        { name: "Sandra K.", text: "J'ai réservé sur mon téléphone à l'heure du dîner et j'étais là deux jours plus tard. Plan clair, équipe chaleureuse, sans pression.", rating: 5 },
        { name: "Tyler M.", text: "Priya m'a dit dès le départ le coût de chaque visite et m'a donné des exercices adaptés à ma semaine.", rating: 5 },
        { name: "Anika R.", text: "Grâce à la facturation directe, je n'ai rien payé au comptoir. Les rappels aident à ne pas manquer un rendez-vous.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Ai-je besoin d'une recommandation?", a: "Non. En Alberta, vous pouvez réserver la physiothérapie directement, en ligne ou par téléphone." },
        { q: "Facturez-vous directement mon assurance?", a: "Une vraie clinique indiquerait ici quels régimes d'assurance maladie complémentaire elle facture directement et comment fonctionnent les reçus. Il s'agit d'une clinique d'exemple, donc aucune facturation n'a lieu." },
        { q: "Comment dois-je m'habiller?", a: "Des vêtements confortables dans lesquels vous pouvez bouger, et un short ou un débardeur pour un genou ou une épaule. Votre première visite dure environ une heure." },
        { q: "Y a-t-il du stationnement?", a: "Stationnement gratuit derrière l'édifice et sur l'avenue Gaetz." },
      ],
    },
  },
  simple: {
    ...ridgewayPhysio.simple!,
    lang: "fr",
    altLangHref: "/s/ridgeway-physio",
    eyebrow: "Clinique de physiothérapie à Red Deer, AB",
    servicesTitle: "Visites et tarifs",
    highlights: [
      { title: "Réservez en une minute", body: "Choisissez une visite, un physiothérapeute et une heure. Jour ou nuit." },
      { title: "Rappels envoyés pour vous", body: "Une confirmation maintenant et un rappel la veille." },
      { title: "Évaluation ou suivi", body: "Dites-nous ce dont vous avez besoin. C'est tout ce que nous demandons." },
    ],
  },
};
