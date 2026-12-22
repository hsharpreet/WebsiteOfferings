import type { Locale } from "@/lib/i18n/types";
import { PROMO_CODES, PROMO_END_TEXT } from "@/lib/pricing";

/**
 * Copy for the shared PricingTable (WEB-049, Run 9b, WEB-114): /pricing and the "Pricing table" tab on /leads.
 * Numbers are never written in here; the component passes them in from lib/pricing.
 * Canadian spelling in all three languages.
 */
export interface PricingTableCopy {
  title: string;
  lead: string;
  cad: string;
  promoPrefix: string;
  promoPrefixAlt: string;
  promoCode: string;
  promoCodeMonthly: string;
  promoCodePrepaid: string;
  promoMid: string;
  promoSuffix: (monthlyPct: number, prepaidPct: number, months: number) => string;
  promoMonthlyDesc: (pct: number, months: number) => string;
  promoPrepaidDesc: (pct: number, months: number) => string;
  promoPricesRise: string;
  priceTagMonthly: (pct: number) => string;
  priceTagPrepaid: (pct: number) => string;
  /** The green label next to the main price: "with CHRISTMAS50". */
  withCode: (code: string) => string;
  bestForLabel: string;
  plans: { name: string; sub: string; bestFor: string; cta: string }[];
  rows: {
    setup: string;
    monthly: string;
    edits: string;
    texts: string;
    minutes: string;
    calls: string;
    extraTexts: string;
    extraMinutes: string;
  };
  regularSr: string;
  perMonth: string;
  notIncluded: string;
  edits: { basic: string; booking: string };
  texts: { booking: (included: number, perMember: number) => string; ai: (included: number) => string };
  minutes: (base: number, bonus: number) => string;
  calls: (n: number) => string;
  packTexts: (size: number, price: string) => string;
  packMinutes: (size: number, price: string) => string;
  packsNote: string;
  offerEnds: (ends: string) => string;
  yearTwo: (pct: number) => string;
  noLock: string;
  noLockBody: (days: number) => string;
  customTitle: string;
  customBody: string;
  contact: string;
  callUs: string;
  seeEverything: string;
  /** P12: three short keyword ticks per plan; the full list sits under "See everything included". */
  keywords: Record<"basic" | "booking" | "ai", [string, string, string]>;
  hideDetails: string;
  includedExtraLabel: string;
}

const en: PricingTableCopy = {
  title: "Compare plans",
  lead: "One-time setup, then a monthly fee. Cancel anytime.",
  cad: "All prices in CAD",
  promoPrefix: "Use ",
  promoPrefixAlt: "Or use ",
  promoCode: PROMO_CODES.monthly,
  promoCodeMonthly: PROMO_CODES.monthly,
  promoCodePrepaid: PROMO_CODES.prepaid,
  promoMid: " or ",
  promoSuffix: (monthlyPct, prepaidPct, months) => `: ${monthlyPct}% off monthly for ${months} months (cancel anytime), or ${prepaidPct}% off when you pay ${months} months up front.`,
  promoMonthlyDesc: (pct, months) => `(${pct}% off setup & first ${months} monthly payments, cancel anytime)`,
  promoPrepaidDesc: (pct, months) => `(${pct}% off setup & ${months} months paid up front)`,
  promoPricesRise: `Launch prices end ${PROMO_END_TEXT.en.monthDay}. Prices go up on ${PROMO_END_TEXT.en.rises}.`,
  priceTagMonthly: (pct) => `${pct}% off monthly`,
  priceTagPrepaid: (pct) => `${pct}% off prepaid yr`,
  withCode: (code) => `with ${code}`,
  bestForLabel: "Best for:",
  plans: [
    { name: "Custom Website", sub: "Your business online. No booking.", bestFor: "trades, cleaners, photographers and shops with a few calls a day and no bookings. Busy phone? See the AI Receptionist.", cta: "Start with this plan" },
    { name: "Booking system", sub: "Clients book online and get text reminders. On its own or with a website.", bestFor: "nail salons, barbers, hairstylists and spas with many short appointments.", cta: "Start with this plan" },
    { name: "Custom AI Receptionist", sub: "Answers your calls on the hours you choose, books appointments and texts confirmations.", bestFor: "dentists, clinics, physio and specialty shops where clients call with questions.", cta: "Start with this plan" },
  ],
  rows: {
    setup: "One-time setup",
    monthly: "Monthly fee",
    edits: "Monthly edits",
    texts: "Text messages",
    minutes: "AI minutes",
    calls: "Calls at once",
    extraTexts: "Extra texts pack",
    extraMinutes: "Extra AI minutes pack",
  },
  regularSr: "Regular price",
  perMonth: "/mo",
  notIncluded: "Not included",
  edits: {
    basic: "1 small edit a month included",
    booking: "2 change requests a month",
  },
  texts: {
    booking: (included, perMember) => `${included} included, +${perMember} per extra team member`,
    ai: (included) => `${included} included`,
  },
  minutes: (base, bonus) => `${base} included, +${bonus} bonus with code`,
  calls: (n) => `${n} calls at once`,
  packTexts: (size, price) => `+${size} for ${price}`,
  packMinutes: (size, price) => `+${size} for ${price}`,
  packsNote: "Packs are flat prices; the promo discount doesn't apply.",
  offerEnds: (ends) => `Offer ends ${ends}.`,
  yearTwo: (pct) => `Year 2: ${pct}% off when you renew the year.`,
  noLock: "No lock-in: cancel anytime, prorated refund",
  noLockBody: (days) => `Full refund, setup included, in the first ${days} days. After that we charge you to the day you cancel, refund the unused prepaid time and keep the setup fee.`,
  customTitle: "Custom requests",
  customBody: "Need something else? Premium AI voice, custom agents, animations, a hero video… Tell us and we'll quote it.",
  contact: "Contact us",
  callUs: "Talk to us:",
  seeEverything: "Details",
  keywords: {
    basic: ["Custom design", "Hosting & security", "1 edit a month"],
    booking: ["Online booking", "Text reminders", "500 texts/mo"],
    ai: ["Answers calls", "Books & moves", "500 texts/mo"],
  },
  hideDetails: "Hide details",
  includedExtraLabel: "Also included",
};

const fr: PricingTableCopy = {
  title: "Comparez les forfaits",
  lead: "Une mise en place unique, puis des frais mensuels. Annulez en tout temps.",
  cad: "Tous les prix sont en $ CA",
  promoPrefix: "Utilisez ",
  promoPrefixAlt: "Ou utilisez ",
  promoCode: PROMO_CODES.monthly,
  promoCodeMonthly: PROMO_CODES.monthly,
  promoCodePrepaid: PROMO_CODES.prepaid,
  promoMid: " ou ",
  promoSuffix: (monthlyPct, prepaidPct, months) => ` : ${monthlyPct} % de rabais par mois pendant ${months} mois (annulez en tout temps), ou ${prepaidPct} % de rabais en payant ${months} mois d'avance.`,
  promoMonthlyDesc: (pct, months) => `(${pct} % sur la mise en place et les ${months} premiers mois, annulez en tout temps)`,
  promoPrepaidDesc: (pct, months) => `(${pct} % sur la mise en place et ${months} mois payés d'avance)`,
  promoPricesRise: `Les prix de lancement prennent fin le ${PROMO_END_TEXT.fr.monthDay}. Les prix augmentent le ${PROMO_END_TEXT.fr.rises}.`,
  priceTagMonthly: (pct) => `${pct} % mensuel`,
  priceTagPrepaid: (pct) => `${pct} % année prépayée`,
  withCode: (code) => `avec ${code}`,
  bestForLabel: "Idéal pour :",
  plans: [
    { name: "Site Web sur mesure", sub: "Votre entreprise en ligne. Sans réservation.", bestFor: "les gens de métier, le ménage, les photographes et les commerces qui reçoivent quelques appels par jour, sans réservations. Le téléphone sonne sans arrêt? Voyez la Réceptionniste IA.", cta: "Commencer avec ce forfait" },
    { name: "Système de réservation", sub: "Vos clients réservent en ligne et reçoivent des rappels par texto. Seul ou avec un site.", bestFor: "les salons d'ongles, barbiers, coiffeurs et spas qui ont beaucoup de rendez-vous courts.", cta: "Commencer avec ce forfait" },
    { name: "Réceptionniste IA personnalisée", sub: "Répond à vos appels selon les heures que vous choisissez, prend les rendez-vous et envoie des textos de confirmation.", bestFor: "les dentistes, cliniques, physiothérapeutes et commerces spécialisés dont les clients appellent pour poser des questions.", cta: "Commencer avec ce forfait" },
  ],
  rows: {
    setup: "Mise en place unique",
    monthly: "Frais mensuels",
    edits: "Modifications mensuelles",
    texts: "Textos",
    minutes: "Minutes d'IA",
    calls: "Appels simultanés",
    extraTexts: "Bloc de textos en plus",
    extraMinutes: "Bloc de minutes d'IA en plus",
  },
  regularSr: "Prix régulier",
  perMonth: "/mois",
  notIncluded: "Non inclus",
  edits: {
    basic: "1 petite modification par mois incluse",
    booking: "2 demandes de changement par mois",
  },
  texts: {
    booking: (included, perMember) => `${included} inclus, +${perMember} par membre d'équipe en plus`,
    ai: (included) => `${included} inclus`,
  },
  minutes: (base, bonus) => `${base} incluses, +${bonus} en prime avec code`,
  calls: (n) => `${n} appels à la fois`,
  packTexts: (size, price) => `+${size} pour ${price}`,
  packMinutes: (size, price) => `+${size} pour ${price}`,
  packsNote: "Les blocs sont à prix fixe; le rabais promotionnel ne s'applique pas.",
  offerEnds: (ends) => `L'offre se termine le ${ends}.`,
  yearTwo: (pct) => `Année 2 : ${pct} % de rabais quand vous renouvelez l'année.`,
  noLock: "Sans engagement : annulez en tout temps, remboursement au prorata",
  noLockBody: (days) => `Remboursement complet, mise en place comprise, pendant les ${days} premiers jours. Ensuite, nous vous facturons jusqu'au jour de l'annulation, remboursons le temps prépayé inutilisé et conservons les frais de mise en place.`,
  customTitle: "Demandes sur mesure",
  customBody: "Besoin d'autre chose? Voix IA Premium, agents sur mesure, animations, vidéo d'accueil… Dites-le-nous et nous vous ferons un prix.",
  contact: "Nous joindre",
  callUs: "Parlez-nous au :",
  seeEverything: "Détails",
  keywords: {
    basic: ["Design sur mesure", "Hébergement et sécurité", "1 modification par mois"],
    booking: ["Réservation en ligne", "Rappels par texto", "500 textos/mois"],
    ai: ["Répond aux appels", "Réserve et déplace", "500 textos/mois"],
  },
  hideDetails: "Masquer les détails",
  includedExtraLabel: "Aussi inclus",
};

const es: PricingTableCopy = {
  title: "Compare los planes",
  lead: "Una configuración única y luego una mensualidad. Cancele cuando quiera.",
  cad: "Todos los precios en CAD",
  promoPrefix: "Use ",
  promoPrefixAlt: "O use ",
  promoCode: PROMO_CODES.monthly,
  promoCodeMonthly: PROMO_CODES.monthly,
  promoCodePrepaid: PROMO_CODES.prepaid,
  promoMid: " o ",
  promoSuffix: (monthlyPct, prepaidPct, months) => `: ${monthlyPct}% de descuento mensual por ${months} meses (cancele cuando quiera), o ${prepaidPct}% al pagar ${months} meses por adelantado.`,
  promoMonthlyDesc: (pct, months) => `(${pct}% en configuración y primeros ${months} meses, cancele cuando quiera)`,
  promoPrepaidDesc: (pct, months) => `(${pct}% en configuración y ${months} meses pagados por adelantado)`,
  promoPricesRise: `Los precios de lanzamiento terminan el ${PROMO_END_TEXT.es.monthDay}. Los precios suben el ${PROMO_END_TEXT.es.rises}.`,
  priceTagMonthly: (pct) => `${pct}% mensual`,
  priceTagPrepaid: (pct) => `${pct}% año prepagado`,
  withCode: (code) => `con ${code}`,
  bestForLabel: "Ideal para:",
  plans: [
    { name: "Sitio web a medida", sub: "Su negocio en línea. Sin reservas.", bestFor: "oficios, limpieza, fotógrafos y tiendas con pocas llamadas al día y sin reservas. ¿Teléfono muy ocupado? Vea la Recepcionista IA.", cta: "Empezar con este plan" },
    { name: "Sistema de reservas", sub: "Sus clientes reservan en línea y reciben recordatorios por mensaje. Solo o con un sitio.", bestFor: "salones de uñas, barberías, peluquerías y spas con muchas citas cortas.", cta: "Empezar con este plan" },
    { name: "Recepcionista IA personalizada", sub: "Atiende sus llamadas en el horario que usted elija, agenda citas y envía confirmaciones por mensaje.", bestFor: "dentistas, clínicas, fisioterapeutas y negocios especializados donde los clientes llaman con preguntas.", cta: "Empezar con este plan" },
  ],
  rows: {
    setup: "Configuración única",
    monthly: "Mensualidad",
    edits: "Cambios mensuales",
    texts: "Mensajes de texto",
    minutes: "Minutos de IA",
    calls: "Llamadas a la vez",
    extraTexts: "Paquete de mensajes extra",
    extraMinutes: "Paquete de minutos de IA extra",
  },
  regularSr: "Precio regular",
  perMonth: "/mes",
  notIncluded: "No incluido",
  edits: {
    basic: "1 cambio pequeño al mes incluido",
    booking: "2 solicitudes de cambio al mes",
  },
  texts: {
    booking: (included, perMember) => `${included} incluidos, +${perMember} por miembro extra del equipo`,
    ai: (included) => `${included} incluidos`,
  },
  minutes: (base, bonus) => `${base} incluidos, +${bonus} de regalo con código`,
  calls: (n) => `${n} llamadas a la vez`,
  packTexts: (size, price) => `+${size} por ${price}`,
  packMinutes: (size, price) => `+${size} por ${price}`,
  packsNote: "Los paquetes tienen precio fijo; el descuento promocional no aplica.",
  offerEnds: (ends) => `La oferta termina el ${ends}.`,
  yearTwo: (pct) => `Año 2: ${pct}% de descuento al renovar el año.`,
  noLock: "Sin permanencia: cancele cuando quiera, reembolso proporcional",
  noLockBody: (days) => `Reembolso completo, configuración incluida, en los primeros ${days} días. Después le cobramos hasta el día en que cancela, devolvemos el tiempo prepagado sin usar y conservamos la configuración.`,
  customTitle: "Pedidos a medida",
  customBody: "¿Necesita algo más? Voz IA Premium, agentes a medida, animaciones, video de portada… Cuéntenos y le daremos un precio.",
  contact: "Contáctenos",
  callUs: "Hable con nosotros al:",
  seeEverything: "Detalles",
  keywords: {
    basic: ["Diseño a medida", "Alojamiento y seguridad", "1 cambio al mes"],
    booking: ["Reservas en línea", "Recordatorios por texto", "500 textos/mes"],
    ai: ["Contesta llamadas", "Reserva y mueve", "500 textos/mes"],
  },
  hideDetails: "Ocultar detalles",
  includedExtraLabel: "También incluido",
};

export const pricingTableCopy: Record<Locale, PricingTableCopy> = { en, fr, es };
