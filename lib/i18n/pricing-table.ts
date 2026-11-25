import type { Locale } from "@/lib/i18n/types";

/**
 * Copy for the shared PricingTable (WEB-049): /pricing and the "Pricing table" tab on /leads.
 * Numbers are never written in here; the component passes them in from lib/pricing.
 * Canadian spelling in all three languages.
 */
export interface PricingTableCopy {
  title: string;
  lead: string;
  cad: string;
  promoPrefix: string;
  promoCode: string;
  promoSuffix: (pct: number, months: number) => string;
  recommended: string;
  whatsIncluded: string;
  hideDetails: string;
  seeDemos: string;
  planBarLabel: (name: string) => string;
  plans: { name: string; sub: string; cta: string }[];
  planDetails: {
    basic: (change: string, minDays: number, maxDays: number) => string[];
    booking: (included: number, perMember: number, days: number) => string[];
    ai: (texts: number, base: number, bonus: number, days: number) => string[];
  };
  rows: { setup: string; monthly: string; texts: string; minutes: string; calls: string };
  regularSr: string;
  perMonth: string;
  notIncluded: string;
  texts: { booking: (included: number, perMember: number) => string; ai: (included: number) => string };
  minutes: (base: number, bonus: number) => string;
  calls: (n: number) => string;
  offerEnds: (ends: string) => string;
  yearTwo: (pct: number) => string;
  noLock: string;
  noLockBody: (days: number) => string;
  packsTitle: string;
  packsNote: string;
  packTexts: (size: number, price: string) => string;
  packMinutes: (size: number, price: string) => string;
  customTitle: string;
  customBody: string;
  contact: string;
  callUs: string;
  orderTitle: string;
  orderBody: string;
  orderCta: string;
  orderCtaAi: string;
  orderCtaAiHint: string;
  terms: string;
}

const en: PricingTableCopy = {
  title: "Pick your plan",
  lead: "One-time setup, then a monthly fee. Cancel anytime.",
  cad: "All prices in CAD",
  promoPrefix: "Use code ",
  promoCode: "CHRISTMAS",
  promoSuffix: (pct, months) => `: ${pct}% off setup and monthly fees when you pay ${months} months up front.`,
  recommended: "Recommended",
  whatsIncluded: "What's included",
  hideDetails: "Hide details",
  seeDemos: "See the demos",
  planBarLabel: (name) => `${name} quick actions`,
  plans: [
    { name: "Business Website", sub: "Your business online. No booking.", cta: "Start with a website" },
    { name: "Business Website + Text Reminders", sub: "Clients book online and get text reminders.", cta: "Start with booking" },
    { name: "Custom AI Receptionist", sub: "Answers your calls 24/7 and books for you.", cta: "Get the Custom AI Receptionist" },
  ],
  planDetails: {
    basic: (change, minDays, maxDays) => [
      "Custom-designed website with your services or products, prices, photos and reviews",
      "Opening hours, Google Maps pin and one-tap directions",
      "Tap-to-call, contact details and bilingual website (English and French) free",
      "Free web address, hosting, security and backups",
      `Live in ${minDays} to ${maxDays} business days; changes ${change} each`,
    ],
    booking: (included, perMember, days) => [
      "Everything in Business Website",
      "Online booking set up for your services, hours and team",
      `Confirmation and reminder emails and texts (${included} texts/mo, +${perMember} per extra team member)`,
      "Bookings sync to your phone calendar; two change requests every month",
      `Full refund within ${days} days; cancel anytime after that`,
    ],
    ai: (texts, base, bonus, days) => [
      "Trained on your services, prices, hours and policies; answers calls 24/7",
      "Your own toll-free number, set up and paid for by us",
      "We configure your services, staff, hours, online booking and text reminders",
      `${texts} texts/mo and ${base} AI minutes/mo included (+${bonus} bonus minutes with annual code)`,
      `English, French or Spanish; full refund within ${days} days`,
    ],
  },
  rows: { setup: "One-time setup", monthly: "Monthly fee", texts: "Text messages", minutes: "AI minutes", calls: "Calls at once" },
  regularSr: "Regular price",
  perMonth: "/mo",
  notIncluded: "Not included",
  texts: {
    booking: (included, perMember) => `${included} included, +${perMember} per extra team member`,
    ai: (included) => `${included} included`,
  },
  minutes: (base, bonus) => `${base} included, +${bonus} bonus with code`,
  calls: (n) => `${n} calls at once`,
  offerEnds: (ends) => `Offer ends ${ends}.`,
  yearTwo: (pct) => `Year 2: ${pct}% off when you renew the year.`,
  noLock: "No lock-in: cancel anytime, prorated refund",
  noLockBody: (days) => `Full refund, setup included, in the first ${days} days. After that we charge you to the day you cancel, refund the unused prepaid time and keep the setup fee.`,
  packsTitle: "Add-on packs",
  packsNote: "Flat prices. The promo discount does not apply to packs.",
  packTexts: (size, price) => `${size} extra texts: ${price}`,
  packMinutes: (size, price) => `${size} extra AI minutes: ${price}`,
  customTitle: "Custom requests",
  customBody: "Premium AI, custom agents, animations, video, anything else: contact us for custom pricing.",
  contact: "Contact us",
  callUs: "Call",
  orderTitle: "Ready to order?",
  orderBody: "Pick a plan. Takes a few minutes. Pay by card; Stripe emails your receipt.",
  orderCta: "Start my order",
  orderCtaAi: "Custom AI Receptionist only",
  orderCtaAiHint: "For businesses that already have a website.",
  terms: "Terms",
};

const fr: PricingTableCopy = {
  title: "Choisissez votre forfait",
  lead: "Une mise en place unique, puis des frais mensuels. Annulez en tout temps.",
  cad: "Tous les prix sont en $ CA",
  promoPrefix: "Utilisez le code ",
  promoCode: "CHRISTMAS",
  promoSuffix: (pct, months) => ` : ${pct} % de rabais sur la mise en place et les frais mensuels quand vous payez ${months} mois d'avance.`,
  recommended: "Recommandé",
  whatsIncluded: "Ce qui est inclus",
  hideDetails: "Masquer les détails",
  seeDemos: "Voir les démos",
  planBarLabel: (name) => `Actions pour ${name}`,
  plans: [
    { name: "Site d'entreprise", sub: "Votre entreprise en ligne. Sans réservation.", cta: "Commencer avec un site" },
    { name: "Site d'entreprise + rappels par texto", sub: "Vos clients réservent en ligne et reçoivent des rappels par texto.", cta: "Commencer avec la réservation" },
    { name: "Réceptionniste IA personnalisée", sub: "Répond à vos appels 24 h sur 24 et prend vos rendez-vous.", cta: "Obtenir la Réceptionniste IA personnalisée" },
  ],
  planDetails: {
    basic: (change, minDays, maxDays) => [
      "Site conçu sur mesure avec vos services ou produits, prix, photos et avis",
      "Heures d'ouverture, épingle Google Maps et itinéraire en un geste",
      "Appel en un geste, coordonnées et site bilingue (français et anglais) gratuit",
      "Adresse web gratuite, hébergement, sécurité et sauvegardes",
      `En ligne en ${minDays} à ${maxDays} jours ouvrables; chaque changement coûte ${change}`,
    ],
    booking: (included, perMember, days) => [
      "Tout ce qui est inclus dans Site d'entreprise",
      "Réservation en ligne configurée pour vos services, vos heures et votre équipe",
      `Courriels et textos de confirmation et de rappel (${included} textos/mois, +${perMember} par membre en plus)`,
      "Rendez-vous dans votre calendrier; deux demandes de changement chaque mois",
      `Remboursement complet pendant ${days} jours; annulez en tout temps ensuite`,
    ],
    ai: (texts, base, bonus, days) => [
      "Formée sur vos services, prix, heures et politiques; répond aux appels 24 h sur 24",
      "Votre propre numéro sans frais, installé et payé par nous",
      "Nous configurons vos services, votre équipe, vos heures, la réservation en ligne et les rappels par texto",
      `${texts} textos/mois et ${base} minutes d'IA/mois inclus (+${bonus} minutes en prime avec le code annuel)`,
      `Français, anglais ou espagnol; remboursement complet pendant ${days} jours`,
    ],
  },
  rows: { setup: "Mise en place unique", monthly: "Frais mensuels", texts: "Textos", minutes: "Minutes d'IA", calls: "Appels simultanés" },
  regularSr: "Prix régulier",
  perMonth: "/mois",
  notIncluded: "Non inclus",
  texts: {
    booking: (included, perMember) => `${included} inclus, +${perMember} par membre d'équipe en plus`,
    ai: (included) => `${included} inclus`,
  },
  minutes: (base, bonus) => `${base} incluses, +${bonus} en prime avec code`,
  calls: (n) => `${n} appels à la fois`,
  offerEnds: (ends) => `L'offre se termine le ${ends}.`,
  yearTwo: (pct) => `Année 2 : ${pct} % de rabais quand vous renouvelez l'année.`,
  noLock: "Sans engagement : annulez en tout temps, remboursement au prorata",
  noLockBody: (days) => `Remboursement complet, mise en place comprise, pendant les ${days} premiers jours. Ensuite, nous vous facturons jusqu'au jour de l'annulation, remboursons le temps prépayé inutilisé et conservons les frais de mise en place.`,
  packsTitle: "Blocs additionnels",
  packsNote: "Prix fixes. Le rabais promotionnel ne s'applique pas aux blocs.",
  packTexts: (size, price) => `${size} textos de plus : ${price}`,
  packMinutes: (size, price) => `${size} minutes d'IA de plus : ${price}`,
  customTitle: "Demandes sur mesure",
  customBody: "IA Premium, agents sur mesure, animations, vidéo, tout autre besoin : communiquez avec nous pour un prix sur mesure.",
  contact: "Nous joindre",
  callUs: "Appelez le",
  orderTitle: "Prêt à commander?",
  orderBody: "Choisissez un forfait. Quelques minutes suffisent. Payez par carte; Stripe vous envoie le reçu par courriel.",
  orderCta: "Commencer ma commande",
  orderCtaAi: "Réceptionniste IA personnalisée seulement",
  orderCtaAiHint: "Pour les entreprises qui ont déjà un site web.",
  terms: "Conditions",
};

const es: PricingTableCopy = {
  title: "Elija su plan",
  lead: "Una configuración única y luego una mensualidad. Cancele cuando quiera.",
  cad: "Todos los precios en CAD",
  promoPrefix: "Use el código ",
  promoCode: "CHRISTMAS",
  promoSuffix: (pct, months) => `: ${pct}% de descuento en la configuración y mensualidades al pagar ${months} meses por adelantado.`,
  recommended: "Recomendado",
  whatsIncluded: "Qué incluye",
  hideDetails: "Ocultar detalles",
  seeDemos: "Ver las demos",
  planBarLabel: (name) => `Acciones para ${name}`,
  plans: [
    { name: "Sitio para su negocio", sub: "Su negocio en línea. Sin reservas.", cta: "Empezar con un sitio" },
    { name: "Sitio para su negocio + recordatorios por mensaje", sub: "Sus clientes reservan en línea y reciben recordatorios por mensaje.", cta: "Empezar con reservas" },
    { name: "Recepcionista IA personalizada", sub: "Contesta sus llamadas 24/7 y agenda por usted.", cta: "Quiero la Recepcionista IA personalizada" },
  ],
  planDetails: {
    basic: (change, minDays, maxDays) => [
      "Sitio diseñado a medida con sus servicios o productos, precios, fotos y reseñas",
      "Horario, pin en Google Maps e indicaciones en un toque",
      "Llamada en un toque, datos de contacto y sitio bilingüe (inglés y francés) gratis",
      "Dirección web gratis, alojamiento, seguridad y copias de respaldo",
      `En línea en ${minDays} a ${maxDays} días hábiles; cada cambio cuesta ${change}`,
    ],
    booking: (included, perMember, days) => [
      "Todo lo incluido en Sitio para su negocio",
      "Reservas en línea configuradas para sus servicios, horarios y equipo",
      `Correos y mensajes de confirmación y recordatorio (${included} mensajes/mes, +${perMember} por miembro extra)`,
      "Citas en su calendario del teléfono; dos solicitudes de cambio al mes",
      `Reembolso completo en ${days} días; cancele cuando quiera después`,
    ],
    ai: (texts, base, bonus, days) => [
      "Entrenada con sus servicios, precios, horarios y políticas; contesta llamadas 24/7",
      "Su propio número gratuito, configurado y pagado por nosotros",
      "Configuramos sus servicios, personal, horarios, reservas en línea y recordatorios por mensaje",
      `${texts} mensajes/mes y ${base} minutos de IA/mes incluidos (+${bonus} minutos de regalo con código anual)`,
      `Español, inglés o francés; reembolso completo en ${days} días`,
    ],
  },
  rows: { setup: "Configuración única", monthly: "Mensualidad", texts: "Mensajes de texto", minutes: "Minutos de IA", calls: "Llamadas a la vez" },
  regularSr: "Precio regular",
  perMonth: "/mes",
  notIncluded: "No incluido",
  texts: {
    booking: (included, perMember) => `${included} incluidos, +${perMember} por miembro extra del equipo`,
    ai: (included) => `${included} incluidos`,
  },
  minutes: (base, bonus) => `${base} incluidos, +${bonus} de regalo con código`,
  calls: (n) => `${n} llamadas a la vez`,
  offerEnds: (ends) => `La oferta termina el ${ends}.`,
  yearTwo: (pct) => `Año 2: ${pct}% de descuento al renovar el año.`,
  noLock: "Sin permanencia: cancele cuando quiera, reembolso proporcional",
  noLockBody: (days) => `Reembolso completo, configuración incluida, en los primeros ${days} días. Después le cobramos hasta el día en que cancela, devolvemos el tiempo prepagado sin usar y conservamos la configuración.`,
  packsTitle: "Paquetes adicionales",
  packsNote: "Precios fijos. El descuento promocional no se aplica a los paquetes.",
  packTexts: (size, price) => `${size} mensajes de más: ${price}`,
  packMinutes: (size, price) => `${size} minutos de IA de más: ${price}`,
  customTitle: "Pedidos a medida",
  customBody: "IA Premium, agentes a medida, animaciones, video, cualquier otra cosa: contáctenos para un precio a medida.",
  contact: "Contáctenos",
  callUs: "Llame al",
  orderTitle: "¿Listo para pedir?",
  orderBody: "Elija un plan. Toma unos minutos. Pague con tarjeta; Stripe le envía el recibo por correo.",
  orderCta: "Empezar mi pedido",
  orderCtaAi: "Solo la Recepcionista IA personalizada",
  orderCtaAiHint: "Para negocios que ya tienen un sitio web.",
  terms: "Condiciones",
};

export const pricingTableCopy: Record<Locale, PricingTableCopy> = { en, fr, es };
