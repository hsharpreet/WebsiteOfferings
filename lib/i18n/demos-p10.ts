import type { Locale } from "@/lib/i18n/types";

/** P10 /demos copy: three equal product tiles, the combo, and the custom design add-on. Prices are passed in from lib/pricing. */
export interface DemosP10Copy {
  products: {
    website: { tag: string; name: string; tileBadge: string; tileDesc: string };
    booking: { tag: string; name: string; means: string; may: string[]; tileBadge: string; tileDesc: string };
    ai: { tag: string; name: string; means: string; may: string[]; openCta: string; liveCta: string };
  };
  /** "{setup} setup + {monthly} a month" with the prices already formatted. */
  build: (setup: string, monthly: string) => string;
  codeNote: (code: string) => string;
  combo: {
    tag: string;
    name: string;
    lead: string;
    exampleTitle: string;
    buildTitle: string;
    /** "Custom Website {a} + Booking system {b}" */
    sum: (website: string, booking: string) => string;
    minus: (pct: number) => string;
    total: string;
    setup: string;
    monthly: string;
  };
  design: { title: string; lead: string; quoted: string };
}

const en: DemosP10Copy = {
  products: {
    website: {
      tag: "Product 1",
      name: "Custom Website",
      tileBadge: "Pet supply shop",
      tileDesc: "Products, prices, hours and a Google map. French version too.",
    },
    booking: {
      tag: "Product 2",
      name: "Booking system",
      means: "Online booking on its own: clients pick a service, a person and a time on the hours you choose, and get reminders so fewer forget.",
      may: ["Online booking for your services, hours and team", "Confirmation and reminder emails and texts", "Bookings in your phone calendar", "No double bookings, ever"],
      tileBadge: "Barbershop",
      tileDesc: "Services, a barber, online booking and reminder texts",
    },
    ai: {
      tag: "Product 3",
      name: "Custom AI Receptionist",
      means: "Answers your phone on the hours you choose, books, moves and cancels appointments, and texts clients back.",
      may: ["Phone bookings and text replies included", "Trained on your services, prices and hours", "Up to several calls at once", "You can listen to any call"],
      openCta: "Hear the Custom AI Receptionist →",
      liveCta: "Try the live booking demo →",
    },
  },
  build: (setup, monthly) => `${setup} setup + ${monthly} a month`,
  codeNote: (code) => `With code ${code}`,
  combo: {
    tag: "Combo",
    name: "Custom Website + Booking",
    lead: "Your website and online booking built together. You get everything in both products, and a combo discount on top.",
    exampleTitle: "Example: a massage studio",
    buildTitle: "How the price is built",
    sum: (website, booking) => `Custom Website ${website} + Booking system ${booking}`,
    minus: (pct) => `− ${pct}% combo discount`,
    total: "Total",
    setup: "Setup",
    monthly: "Monthly",
  },
  design: {
    title: "Custom design add-on",
    lead: "The same Custom Website with scroll scenes, motion and video-style effects, so it stands out on a phone. Available with or without booking.",
    quoted: "Quoted on request",
  },
};

const fr: DemosP10Copy = {
  products: {
    website: {
      tag: "Produit 1",
      name: "Site Web sur mesure",
      tileBadge: "Animalerie",
      tileDesc: "Produits, prix, heures et carte Google. Version française aussi.",
    },
    booking: {
      tag: "Produit 2",
      name: "Système de réservation",
      means: "La réservation en ligne seule : vos clients choisissent un service, une personne et une heure selon vos heures, et reçoivent des rappels.",
      may: ["Réservation en ligne pour vos services, heures et équipe", "Courriels et textos de confirmation et de rappel", "Rendez-vous dans le calendrier de votre téléphone", "Aucune double réservation"],
      tileBadge: "Salon de barbier",
      tileDesc: "Services, un barbier, réservation en ligne et textos de rappel",
    },
    ai: {
      tag: "Produit 3",
      name: "Réceptionniste IA sur mesure",
      means: "Répond à votre téléphone aux heures que vous choisissez, prend, déplace et annule les rendez-vous, et répond par texto.",
      may: ["Réservations par téléphone et réponses par texto incluses", "Formée sur vos services, prix et heures", "Plusieurs appels à la fois", "Vous pouvez écouter chaque appel"],
      openCta: "Écouter la réceptionniste IA →",
      liveCta: "Essayer la démo de réservation →",
    },
  },
  build: (setup, monthly) => `${setup} de mise en place + ${monthly} par mois`,
  codeNote: (code) => `Avec le code ${code}`,
  combo: {
    tag: "Combo",
    name: "Site Web + Réservation",
    lead: "Votre site et la réservation en ligne, conçus ensemble. Vous avez tout des deux produits, avec un rabais combo en plus.",
    exampleTitle: "Exemple : un studio de massage",
    buildTitle: "Comment le prix est établi",
    sum: (website, booking) => `Site Web ${website} + Système de réservation ${booking}`,
    minus: (pct) => `− ${pct} % de rabais combo`,
    total: "Total",
    setup: "Mise en place",
    monthly: "Mensuel",
  },
  design: {
    title: "Option design sur mesure",
    lead: "Le même site avec des scènes au défilement, du mouvement et des effets vidéo, pour se démarquer sur un téléphone. Avec ou sans réservation.",
    quoted: "Sur devis",
  },
};

const es: DemosP10Copy = {
  products: {
    website: {
      tag: "Producto 1",
      name: "Sitio web a medida",
      tileBadge: "Tienda de mascotas",
      tileDesc: "Productos, precios, horario y mapa de Google. También en francés.",
    },
    booking: {
      tag: "Producto 2",
      name: "Sistema de reservas",
      means: "Reservas en línea por sí solas: los clientes eligen servicio, persona y hora, y reciben recordatorios.",
      may: ["Reservas en línea para sus servicios, horario y equipo", "Correos y textos de confirmación y recordatorio", "Citas en el calendario del teléfono", "Sin reservas dobles"],
      tileBadge: "Barbería",
      tileDesc: "Servicios, un barbero, reservas en línea y textos de recordatorio",
    },
    ai: {
      tag: "Producto 3",
      name: "Recepcionista de IA a medida",
      means: "Contesta su teléfono en el horario que elija, agenda, mueve y cancela citas, y responde por texto.",
      may: ["Reservas por teléfono y respuestas por texto incluidas", "Entrenada con sus servicios, precios y horario", "Varias llamadas a la vez", "Puede escuchar cada llamada"],
      openCta: "Escuchar la recepcionista de IA →",
      liveCta: "Probar la demo de reservas →",
    },
  },
  build: (setup, monthly) => `${setup} de configuración + ${monthly} al mes`,
  codeNote: (code) => `Con el código ${code}`,
  combo: {
    tag: "Combo",
    name: "Sitio web + Reservas",
    lead: "Su sitio y las reservas en línea, hechos juntos. Incluye todo de ambos productos, con un descuento combo.",
    exampleTitle: "Ejemplo: un estudio de masajes",
    buildTitle: "Cómo se arma el precio",
    sum: (website, booking) => `Sitio web ${website} + Sistema de reservas ${booking}`,
    minus: (pct) => `− ${pct}% de descuento combo`,
    total: "Total",
    setup: "Configuración",
    monthly: "Mensual",
  },
  design: {
    title: "Complemento de diseño a medida",
    lead: "El mismo sitio con escenas al desplazarse, movimiento y efectos de video. Con o sin reservas.",
    quoted: "Cotizado a pedido",
  },
};

export const demosP10Copy: Record<Locale, DemosP10Copy> = { en, fr, es };
