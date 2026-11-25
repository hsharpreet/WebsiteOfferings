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
  recommended: string;
  plans: { name: string; sub: string; cta: string }[];
  rows: { setup: string; monthly: string; texts: string; minutes: string; calls: string };
  regularSr: string;
  withChristmas: string;
  perMonth: string;
  notIncluded: string;
  texts: { booking: (included: number, perMember: number) => string; ai: (included: number) => string };
  minutes: (base: number, bonus: number) => string;
  calls: (n: number) => string;
  codeNote: (months: number, ends: string) => string;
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
  terms: string;
}

const en: PricingTableCopy = {
  title: "Pick your plan",
  lead: "One-time setup, then a monthly fee. Cancel anytime.",
  cad: "All prices in CAD",
  recommended: "Recommended",
  plans: [
    { name: "Business Website", sub: "Your business online. No booking.", cta: "Start with a website" },
    { name: "Business Website + Text Reminders", sub: "Clients book online and get text reminders.", cta: "Start with booking" },
    { name: "Custom AI Receptionist", sub: "Answers your calls 24/7 and books for you.", cta: "Get the Custom AI Receptionist" },
  ],
  rows: { setup: "One-time setup", monthly: "Monthly fee", texts: "Text messages", minutes: "AI minutes", calls: "Calls at once" },
  regularSr: "Regular price",
  withChristmas: "with CHRISTMAS",
  perMonth: "/mo",
  notIncluded: "Not included",
  texts: {
    booking: (included, perMember) => `${included} included, +${perMember} per extra team member`,
    ai: (included) => `${included} included`,
  },
  minutes: (base, bonus) => `${base} included, +${bonus} bonus with CHRISTMAS`,
  calls: (n) => `${n} calls at once`,
  codeNote: (months, ends) => `CHRISTMAS price: 60% off when you pay the setup and ${months} months up front. Offer ends ${ends}.`,
  yearTwo: (pct) => `Year 2: ${pct}% off when you renew the year.`,
  noLock: "No lock-in: cancel anytime, prorated refund",
  noLockBody: (days) => `Full refund, setup included, in the first ${days} days. After that we charge you to the day you cancel, refund the unused prepaid time and keep the setup fee.`,
  packsTitle: "Add-on packs",
  packsNote: "Flat prices. The CHRISTMAS discount does not apply to packs.",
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
  terms: "Terms",
};

const fr: PricingTableCopy = {
  title: "Choisissez votre forfait",
  lead: "Une mise en place unique, puis des frais mensuels. Annulez en tout temps.",
  cad: "Tous les prix sont en $ CA",
  recommended: "Recommandé",
  plans: [
    { name: "Site d'entreprise", sub: "Votre entreprise en ligne. Sans réservation.", cta: "Commencer avec un site" },
    { name: "Site d'entreprise + rappels par texto", sub: "Vos clients réservent en ligne et reçoivent des rappels par texto.", cta: "Commencer avec la réservation" },
    { name: "Réceptionniste IA personnalisée", sub: "Répond à vos appels 24 h sur 24 et prend vos rendez-vous.", cta: "Obtenir la Réceptionniste IA personnalisée" },
  ],
  rows: { setup: "Mise en place unique", monthly: "Frais mensuels", texts: "Textos", minutes: "Minutes d'IA", calls: "Appels simultanés" },
  regularSr: "Prix régulier",
  withChristmas: "avec CHRISTMAS",
  perMonth: "/mois",
  notIncluded: "Non inclus",
  texts: {
    booking: (included, perMember) => `${included} inclus, +${perMember} par membre d'équipe en plus`,
    ai: (included) => `${included} inclus`,
  },
  minutes: (base, bonus) => `${base} incluses, +${bonus} en prime avec CHRISTMAS`,
  calls: (n) => `${n} appels à la fois`,
  codeNote: (months, ends) => `Prix CHRISTMAS : 60 % de rabais quand vous payez la mise en place et ${months} mois d'avance. L'offre se termine le ${ends}.`,
  yearTwo: (pct) => `Année 2 : ${pct} % de rabais quand vous renouvelez l'année.`,
  noLock: "Sans engagement : annulez en tout temps, remboursement au prorata",
  noLockBody: (days) => `Remboursement complet, mise en place comprise, pendant les ${days} premiers jours. Ensuite, nous vous facturons jusqu'au jour de l'annulation, remboursons le temps prépayé inutilisé et conservons les frais de mise en place.`,
  packsTitle: "Blocs additionnels",
  packsNote: "Prix fixes. Le rabais CHRISTMAS ne s'applique pas aux blocs.",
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
  terms: "Conditions",
};

const es: PricingTableCopy = {
  title: "Elija su plan",
  lead: "Una configuración única y luego una mensualidad. Cancele cuando quiera.",
  cad: "Todos los precios en CAD",
  recommended: "Recomendado",
  plans: [
    { name: "Sitio para su negocio", sub: "Su negocio en línea. Sin reservas.", cta: "Empezar con un sitio" },
    { name: "Sitio para su negocio + recordatorios por mensaje", sub: "Sus clientes reservan en línea y reciben recordatorios por mensaje.", cta: "Empezar con reservas" },
    { name: "Recepcionista IA personalizada", sub: "Contesta sus llamadas 24/7 y agenda por usted.", cta: "Quiero la Recepcionista IA personalizada" },
  ],
  rows: { setup: "Configuración única", monthly: "Mensualidad", texts: "Mensajes de texto", minutes: "Minutos de IA", calls: "Llamadas a la vez" },
  regularSr: "Precio regular",
  withChristmas: "con CHRISTMAS",
  perMonth: "/mes",
  notIncluded: "No incluido",
  texts: {
    booking: (included, perMember) => `${included} incluidos, +${perMember} por miembro extra del equipo`,
    ai: (included) => `${included} incluidos`,
  },
  minutes: (base, bonus) => `${base} incluidos, +${bonus} de regalo con CHRISTMAS`,
  calls: (n) => `${n} llamadas a la vez`,
  codeNote: (months, ends) => `Precio CHRISTMAS: 60% de descuento al pagar la configuración y ${months} meses por adelantado. La oferta termina el ${ends}.`,
  yearTwo: (pct) => `Año 2: ${pct}% de descuento al renovar el año.`,
  noLock: "Sin permanencia: cancele cuando quiera, reembolso proporcional",
  noLockBody: (days) => `Reembolso completo, configuración incluida, en los primeros ${days} días. Después le cobramos hasta el día en que cancela, devolvemos el tiempo prepagado sin usar y conservamos la configuración.`,
  packsTitle: "Paquetes adicionales",
  packsNote: "Precios fijos. El descuento CHRISTMAS no se aplica a los paquetes.",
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
  terms: "Condiciones",
};

export const pricingTableCopy: Record<Locale, PricingTableCopy> = { en, fr, es };
