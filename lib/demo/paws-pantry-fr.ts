import type { TenantSite } from "@/lib/site/types";
import { pawsPantry } from "@/lib/demo/paws-pantry";

/**
 * Paws & Pantry in French (Harry, 2026-11-18): the same demo shop, to show a bilingual website.
 * Same hours, prices and address as the English demo; only the words change.
 */
export const pawsPantryFr: TenantSite = {
  ...pawsPantry,
  slug: "paws-pantry-fr",
  name: "Paws & Pantry, boutique pour animaux",
  services: [
    { id: "food", name: "Nourriture pour chiens et chats", durationMin: 0, bufferMin: 0, priceCents: 1899, blurb: "Croquettes, nourriture humide et crue de fabricants canadiens. Demandez-nous de commander un sac." },
    { id: "treats", name: "Gâteries et os à mâcher", durationMin: 0, bufferMin: 0, priceCents: 399, blurb: "Gâteries à un seul ingrédient, os dentaires et une tablette de biscuits." },
    { id: "toys", name: "Jouets et lits", durationMin: 0, bufferMin: 0, priceCents: 899, blurb: "Jouets solides pour les mâcheurs, distributeurs-casse-tête et lits lavables." },
    { id: "walk", name: "Laisses et manteaux", durationMin: 0, bufferMin: 0, priceCents: 1499, blurb: "Harnais ajustés en magasin, et manteaux d'hiver pour le froid de Calgary." },
    { id: "small", name: "Petits animaux et oiseaux", durationMin: 0, bufferMin: 0, priceCents: 599, blurb: "Foin, litière, graines et cages pour lapins, cochons d'Inde et oiseaux." },
    { id: "wash", name: "Lave-chien libre-service", durationMin: 0, bufferMin: 0, priceCents: 1500, blurb: "Bain surélevé, eau chaude, shampoing, serviettes et séchoir. Sans rendez-vous." },
  ],
  content: {
    ...pawsPantry.content,
    hero: {
      headline: "De la bonne nourriture et de belles choses pour les animaux que vous aimez.",
      subheadline: "Une animalerie de quartier à Kensington, avec la nourriture que votre animal aime déjà, un lave-chien libre-service et des gens qui connaissent leurs tablettes.",
      ctaLabel: "Appeler la boutique",
    },
    about: {
      body: "Paws & Pantry est au coin de la 10e Rue depuis 2014. Nous offrons la nourriture de fabricants canadiens, les marques que les vétérinaires recommandent, et nous commandons ce que nous n'avons pas. Les chiens sont les bienvenus à l'intérieur, et il y a toujours un bol d'eau près de la porte.",
    },
    reviews: {
      items: [
        { name: "Priya S.", text: "Ils ont commandé la nourriture spéciale de mon chat en deux jours et m'ont appelée à son arrivée. Des gens adorables.", rating: 5 },
        { name: "Mark D.", text: "Le lave-chien sauve ma salle de bain chaque printemps. Propre, chaud, et les serviettes sont gratuites.", rating: 5 },
        { name: "Hannah L.", text: "Ils ont ajusté un harnais pour notre chiot et nous ont montré comment le mettre. Aucune pression pour acheter.", rating: 5 },
      ],
    },
    faq: {
      items: [
        { q: "Pouvez-vous commander une nourriture que vous n'avez pas?", a: "Oui. Appelez ou passez et nous la commandons, habituellement en moins d'une semaine. Nous vous appelons à son arrivée." },
        { q: "Faut-il réserver le lave-chien?", a: "Non. Venez quand nous sommes ouverts. Le dernier lavage commence 45 minutes avant la fermeture." },
        { q: "Puis-je entrer avec mon chien?", a: "Bien sûr. Les chiens en laisse sont toujours les bienvenus." },
        { q: "Faites-vous la livraison?", a: "Nous livrons la nourriture à Kensington et Hillhurst le jeudi pour les commandes de plus de 60 $." },
      ],
    },
  },
  simple: {
    ...pawsPantry.simple!,
    lang: "fr",
    altLangHref: "/s/paws-pantry",
    eyebrow: "Animalerie à Kensington, Calgary",
    servicesTitle: "Ce que vous trouverez en magasin",
    highlights: [
      { title: "Marques canadiennes", body: "Plus de 40 marques, et nous commandons ce qu'il vous faut." },
      { title: "Lave-chien libre-service", body: "Entrez, lavez, séchez et repartez. Serviettes incluses." },
      { title: "Chiens bienvenus", body: "Amenez-les. Des gâteries vous attendent à la caisse." },
    ],
  },
};
