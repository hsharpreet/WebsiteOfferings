import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST as AI,
  AI_TILE,
  CANCEL,
  CHRISTMAS_PREPAID_MONTHS,
  PRICING,
  PROMO_CODES,
  RENEWAL,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
  AI_COMBO,
  money,
} from "@/lib/pricing";

/**
 * Copy for /what-you-get ("What you get and when"), EN/FR/ES (WEB-065).
 * Every promise and number comes strictly from lib/pricing.ts and existing site copy
 * (Pricing, Services, AI Receptionist, Terms, Refund policy). No new promises.
 */

interface PlanSummary {
  title: string;
  items: string[];
}

interface TimelineStep {
  title: string;
  body: string;
  /** Optional inline link shown after `body` (e.g., details form). */
  linkLabel?: string;
  linkHref?: string;
  afterLink?: string;
}

export interface WhatYouGetCopy {
  title: string;
  lead: string;
  plansTitle: string;
  plansLead: string;
  plans: PlanSummary[];
  seePricingLink: string;
  timelineTitle: string;
  timelineLead: string;
  steps: TimelineStep[];
  carrierNote: string;
  monthlyTitle: string;
  monthlyCoversTitle: string;
  monthlyCovers: string[];
  billingWhenTitle: string;
  billingRegular: string;
  billingChristmas: string;
  billingReceipts: string;
  refundTitle: string;
  refund7Title: string;
  refund7Body: string;
  refund7Timing: string;
  cancelTitle: string;
  cancelBody: string;
  cancelDomain: string;
  readTerms: string;
  readRefund: string;
  reachTitle: string;
  reachLead: string;
  reachEmailLabel: string;
  reachEmailNote: string;
  reachPhoneLabel: string;
  reachCallLabel: string;
  startOrder: string;
  seePricing: string;
}

const en: WhatYouGetCopy = {
  title: "What you get and when",
  lead: "A plain summary of what each plan includes, when your website or Custom AI Receptionist goes live, when you are charged, and how cancellation and refunds work.",
  plansTitle: "What each plan includes",
  plansLead: "All current prices (in CAD, before GST) are on our Pricing page.",
  plans: [
    {
      title: "Custom Website",
      items: [
        "Custom-designed website with your services or products, prices, photos and reviews",
        "Opening hours, Google Maps pin with one-tap directions, Google star rating and tap-to-call",
        "Bilingual or multi-language website: available on request",
        "Hosting, security updates, backups and a free bookfront.ca address (connect your own domain free, or add a managed .ca domain registered in your business's name)",
        "1 small edit a month included (larger or extra changes have a fee)",
        "No online booking or text reminders",
      ],
    },
    {
      title: "Custom Website + Booking",
      items: [
        "Everything in the Custom Website",
        "Online booking with no limit on bookings, set up with your services, hours and team, plus bookings in your Apple, Google or Outlook calendar",
        `Confirmation and reminder emails and texts (${SMS_ALLOWANCE.included} texts/month for your business, +${SMS_ALLOWANCE.perMember} per extra team member; extra texts billed in blocks of ${SMS_ALLOWANCE.blockSize})`,
        `${TEAM_MEMBERS.included} team member included; add extra team members at checkout or later`,
        "Two change requests every month included",
      ],
    },
    {
      title: "Custom AI Receptionist",
      items: [
        "Trained on your business (services, prices, hours and common questions) and answered on the hours you choose on your own toll-free number, set up and paid for by us",
        `Books, moves and cancels appointments, takes messages and sends text confirmations and reminders (${AI_TILE.texts} texts/month included on the standalone plan)`,
        `${AI.baseMinutes} call minutes a month on Standard AI (+${AI.bonusMinutes} bonus minutes a month — ${AI.christmasMinutes} in all — with ${PROMO_CODES.monthly} or ${PROMO_CODES.prepaid}); email alert at 80% used; extra packs of ${AI.extraPackMinutes} minutes available`,
        "Speaks English, French or Spanish and always tells callers it is an automated assistant",
        `Available on its own or added to a website or booking at a lower combined price (${money(AI_COMBO.setup)} setup + ${money(AI_COMBO.monthly)}/mo); the extra 10% bundle discount is only for Website + Booking`,
      ],
    },
  ],
  seePricingLink: "See all prices on the Pricing page",
  timelineTitle: "From order to go-live",
  timelineLead: "What happens after you place your order.",
  steps: [
    {
      title: "Payment today",
      body: `Without a code, you pay the one-time setup and your first month today. With ${PROMO_CODES.monthly}, you pay ${PRICING.monthlyOffPercent}% off setup and your first month today (billed monthly, cancel anytime). With ${PROMO_CODES.prepaid}, you pay ${PRICING.prepaidOffPercent}% off setup and ${CHRISTMAS_PREPAID_MONTHS} months up front. Stripe emails your receipt separately.`,
    },
    {
      title: "Send your details",
      body: "Right after payment, share your business info, team, hours, services and prices on our ",
      linkLabel: "details form",
      linkHref: "/onboarding",
      afterLink:
        " — or email them to us, or book a free 15-minute call and we fill it in with you. For a standalone Custom AI Receptionist, we email you within 1 business day to collect your hours, services, prices and common questions.",
    },
    {
      title: `First version in ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days`,
      body: `Counted from the day Stripe confirms payment and we have your details (Monday to Friday, excluding Canadian statutory holidays). With Priority build, we build your site first — live in about ${PRICING.priorityDays} business days on that same clock.`,
    },
    {
      title: "Review and changes",
      body: "We send you a link to review your website (or a number to test your Custom AI Receptionist). Most of the first draft is produced with AI tools and reviewed by a person before publishing — you check your business name, prices, hours, photos and wording and tell us what to change.",
    },
    {
      title: "Go live",
      body: "Once you approve, we publish your website or turn on your AI phone line, and keep looking after it every month.",
    },
  ],
  carrierNote:
    "Phone carrier verification: texting and the AI phone line need your business to be verified by the phone carriers first. We handle the paperwork, and it is usually ready within 4 weeks, subject to their approval.",
  monthlyTitle: "What is monthly, and when it is charged",
  monthlyCoversTitle: "What your monthly fee covers",
  monthlyCovers: [
    "Website plans: hosting, security updates, backups and your free bookfront.ca address (or your connected/managed domain). The Custom Website plan also includes 1 small edit a month.",
    `Online booking plan: unlimited bookings, email and text reminders (${SMS_ALLOWANCE.included} texts/month + ${SMS_ALLOWANCE.perMember} per extra team member), calendar feed, and two change requests a month.`,
    `Custom AI Receptionist: your toll-free number, monthly maintenance and ${AI.baseMinutes} call minutes a month (${AI.christmasMinutes} with ${PROMO_CODES.monthly} or ${PROMO_CODES.prepaid}).`,
  ],
  billingWhenTitle: "When you are charged",
  billingRegular:
    "Without a code: you pay the one-time setup and your first month on the day you order. Your next monthly fee is charged on the same card one month after your order, then on the same day each month.",
  billingChristmas: `With ${PROMO_CODES.monthly}: ${PRICING.monthlyOffPercent}% off setup and your first ${PRICING.promoMonths} monthly payments (billed monthly, cancel anytime; regular monthly from month ${PRICING.promoMonths + 1}). With ${PROMO_CODES.prepaid}: ${PRICING.prepaidOffPercent}% off setup and ${CHRISTMAS_PREPAID_MONTHS} months paid up front on the day you order, then regular monthly from month ${CHRISTMAS_PREPAID_MONTHS + 1}. With either code, you can renew year 2 up front at ${RENEWAL.offPercent}% off. We remind you before your first year ends.`,
  billingReceipts: "Stripe emails your receipts and invoices. We do not store card numbers.",
  refundTitle: "Refunds and cancellation",
  refund7Title: `${CANCEL.days}-day full refund`,
  refund7Body: `Changed your mind? Cancel within ${CANCEL.days} days of your order and we refund 100% of what you paid — setup included, on every plan (plus your first month or prepaid ${PROMO_CODES.prepaid} year, Priority delivery and any add-ons), no questions asked. The only exception is use beyond ${CANCEL.freeMinutes} AI call minutes or ${CANCEL.freeTexts} text messages, if any.`,
  refund7Timing:
    "We reply within 2 business days. Refunds go back to the card you paid with through Stripe and usually show within 5 to 10 business days.",
  cancelTitle: `After ${CANCEL.days} days: cancel anytime`,
  cancelBody: `There is no contract and no lock-in. Cancel anytime by emailing ${PRICING.email} or calling ${PRICING.phoneDisplay}. On a monthly plan (regular or ${PROMO_CODES.monthly}), future monthly charges stop and nothing more is billed; on a prepaid year (${PROMO_CODES.prepaid}), we charge you up to the day you cancel and refund the unused prepaid months. After ${CANCEL.days} days, the setup fee is kept (along with Priority delivery once started, and extra minutes, extra texts or extra change requests already used). Nothing more is charged after the cancel day, and your service stops that day.`,
  cancelDomain:
    "A .ca domain we register for you is registered in your business's name and stays yours; we transfer it when you ask (free after 12 months as a paying customer, or a one-time transfer fee before 12 months).",
  readTerms: "Read the full Terms",
  readRefund: "Read the Refund policy",
  reachTitle: "How to reach us",
  reachLead: "Questions before or after you order? Reach us whichever way suits you.",
  reachEmailLabel: "Email",
  reachEmailNote: "We usually reply within 1 business day.",
  reachPhoneLabel: "AI receptionist line",
  reachCallLabel: "Book a free 15-minute call",
  startOrder: "Start my order",
  seePricing: "See pricing",
};

const fr: WhatYouGetCopy = {
  title: "Ce que vous obtenez et quand",
  lead: "Un résumé clair de ce que chaque forfait comprend, du délai de mise en ligne, du fonctionnement de la facturation, et des règles d'annulation et de remboursement.",
  plansTitle: "Ce que chaque forfait comprend",
  plansLead: "Tous les prix en vigueur (en $ CA, avant la TPS) sont sur notre page Tarifs.",
  plans: [
    {
      title: "Site Web sur mesure",
      items: [
        "Site conçu sur mesure avec vos services ou produits, vos prix, vos photos et vos avis",
        "Heures d'ouverture, épingle Google Maps avec itinéraire en un geste, note Google et appel en un geste",
        "Site bilingue ou multilingue : sur demande",
        "Hébergement, mises à jour de sécurité, sauvegardes et adresse gratuite sur bookfront.ca (branchez votre domaine gratuitement, ou ajoutez un domaine .ca géré enregistré au nom de votre commerce)",
        "1 petite modification par mois incluse (les changements plus importants ou en plus comportent des frais)",
        "Sans réservation en ligne ni textos de rappel",
      ],
    },
    {
      title: "Site Web sur mesure + réservation",
      items: [
        "Tout ce qui est dans le Site Web sur mesure",
        "Réservation en ligne sans limite de rendez-vous, configurée avec vos services, vos heures et votre équipe, plus les rendez-vous dans votre calendrier Apple, Google ou Outlook",
        `Courriels et textos de confirmation et de rappel (${SMS_ALLOWANCE.included} textos/mois pour votre commerce, +${SMS_ALLOWANCE.perMember} par membre d'équipe en plus; textos supplémentaires facturés par blocs de ${SMS_ALLOWANCE.blockSize})`,
        `${TEAM_MEMBERS.included} membre d'équipe inclus; ajoutez d'autres membres au paiement ou plus tard`,
        "Deux demandes de changement par mois incluses",
      ],
    },
    {
      title: "Réceptionniste IA personnalisée",
      items: [
        "Formée sur votre commerce (services, prix, heures et questions fréquentes), elle répond selon les heures que vous choisissez sur votre propre numéro sans frais, installé et payé par nous",
        `Prend, déplace et annule les rendez-vous, prend les messages et envoie des textos de confirmation et de rappel (${AI_TILE.texts} textos/mois inclus avec le forfait seul)`,
        `${AI.baseMinutes} minutes d'appels par mois avec l'IA Standard (+${AI.bonusMinutes} minutes en prime par mois — ${AI.christmasMinutes} en tout — avec ${PROMO_CODES.monthly} ou ${PROMO_CODES.prepaid}); avis par courriel à 80 % utilisé; blocs de ${AI.extraPackMinutes} minutes supplémentaires offerts`,
        "Parle français, anglais ou espagnol et indique toujours aux appelants qu'elle est une assistante automatisée",
        `Offerte seule ou ajoutée à un site ou à la réservation à un prix combiné plus bas (${money(AI_COMBO.setup)} de mise en place + ${money(AI_COMBO.monthly)}/mois); le rabais de 10 % de plus est réservé au site + réservation`,
      ],
    },
  ],
  seePricingLink: "Voir tous les prix sur la page Tarifs",
  timelineTitle: "De la commande à la mise en ligne",
  timelineLead: "Ce qui se passe après votre commande.",
  steps: [
    {
      title: "Paiement aujourd'hui",
      body: `Sans code, vous payez aujourd'hui la mise en place unique et votre premier mois. Avec ${PROMO_CODES.monthly}, vous payez ${PRICING.monthlyOffPercent} % de rabais sur la mise en place et votre premier mois (facturé chaque mois, annulez en tout temps). Avec ${PROMO_CODES.prepaid}, vous payez ${PRICING.prepaidOffPercent} % de rabais sur la mise en place et ${CHRISTMAS_PREPAID_MONTHS} mois d'avance. Stripe vous envoie votre reçu séparément.`,
    },
    {
      title: "Envoyez vos renseignements",
      body: "Juste après le paiement, indiquez les infos de votre commerce, votre équipe, vos heures, vos services et vos prix sur notre ",
      linkLabel: "formulaire de renseignements",
      linkHref: "/onboarding",
      afterLink:
        " — ou envoyez-les par courriel, ou réservez un appel gratuit de 15 minutes et nous le remplissons avec vous. Pour la Réceptionniste IA personnalisée seule, nous vous écrivons dans un délai de 1 jour ouvrable pour recueillir vos heures, services, prix et questions fréquentes.",
    },
    {
      title: `Première version en ${PRICING.standardDaysMin} à ${PRICING.standardDaysMax} jours ouvrables`,
      body: `À compter du jour où Stripe confirme le paiement et où nous avons vos renseignements (du lundi au vendredi, sauf les jours fériés canadiens). Avec la réalisation prioritaire, nous bâtissons votre site en premier — en ligne en environ ${PRICING.priorityDays} jours ouvrables selon le même calcul.`,
    },
    {
      title: "Vérification et ajustements",
      body: "Nous vous envoyons un lien pour vérifier votre site web (ou un numéro pour tester votre Réceptionniste IA personnalisée). La plus grande partie de la première version est produite avec des outils d'IA puis relue par une personne avant la publication — vous vérifiez le nom du commerce, les prix, les heures, les photos et les textes et nous dites quoi ajuster.",
    },
    {
      title: "Mise en ligne",
      body: "Dès votre feu vert, nous publions votre site ou activons votre ligne IA, et nous nous en occupons chaque mois.",
    },
  ],
  carrierNote:
    "Vérification par les opérateurs téléphoniques : les textos et la ligne téléphonique IA exigent d'abord que votre commerce soit vérifié par les opérateurs. Nous nous occupons des formalités, et c'est habituellement prêt d'ici 4 semaines, sous réserve de leur approbation.",
  monthlyTitle: "Ce qui est mensuel et quand vous êtes facturé",
  monthlyCoversTitle: "Ce que vos frais mensuels couvrent",
  monthlyCovers: [
    "Forfaits de site web : hébergement, mises à jour de sécurité, sauvegardes et adresse gratuite sur bookfront.ca (ou votre domaine branché/géré). Le forfait Site Web sur mesure comprend aussi 1 petite modification par mois.",
    `Forfait avec réservation en ligne : rendez-vous illimités, rappels par courriel et par texto (${SMS_ALLOWANCE.included} textos/mois + ${SMS_ALLOWANCE.perMember} par membre d'équipe en plus), flux de calendrier et deux demandes de changement par mois.`,
    `Réceptionniste IA personnalisée : votre numéro sans frais, l'entretien mensuel et ${AI.baseMinutes} minutes d'appels par mois (${AI.christmasMinutes} avec ${PROMO_CODES.monthly} ou ${PROMO_CODES.prepaid}).`,
  ],
  billingWhenTitle: "Quand les paiements ont lieu",
  billingRegular:
    "Sans code : vous payez la mise en place unique et votre premier mois le jour de la commande. Vos frais mensuels suivants sont prélevés sur la même carte un mois après la commande, puis le même jour chaque mois.",
  billingChristmas: `Avec ${PROMO_CODES.monthly} : ${PRICING.monthlyOffPercent} % de rabais sur la mise en place et vos ${PRICING.promoMonths} premiers paiements mensuels (facturés chaque mois, annulez en tout temps; tarif mensuel régulier dès le ${PRICING.promoMonths + 1}e mois). Avec ${PROMO_CODES.prepaid} : ${PRICING.prepaidOffPercent} % de rabais sur la mise en place et ${CHRISTMAS_PREPAID_MONTHS} mois payés d'avance le jour de la commande, puis tarif mensuel régulier dès le ${CHRISTMAS_PREPAID_MONTHS + 1}e mois. Avec l'un ou l'autre code, vous pouvez renouveler la 2e année d'avance avec ${RENEWAL.offPercent} % de rabais.`,
  billingReceipts: "Stripe vous envoie vos reçus et factures par courriel. Nous ne conservons pas les numéros de carte.",
  refundTitle: "Remboursements et annulation",
  refund7Title: `Remboursement complet sur ${CANCEL.days} jours`,
  refund7Body: `Vous changez d'idée? Annulez dans les ${CANCEL.days} jours suivant votre commande et nous remboursons 100 % de ce que vous avez payé — mise en place comprise, sur tous les forfaits (ainsi que votre premier mois ou votre année ${PROMO_CODES.prepaid} payée d'avance, la livraison prioritaire et les options), sans questions. Nous retenons seulement l'usage au-delà de ${CANCEL.freeMinutes} minutes d'appels IA ou de ${CANCEL.freeTexts} textos, s'il y en a.`,
  refund7Timing:
    "Nous répondons dans les 2 jours ouvrables. Le remboursement retourne sur votre carte par Stripe et paraît habituellement dans les 5 à 10 jours ouvrables.",
  cancelTitle: `Après ${CANCEL.days} jours : annulez en tout temps`,
  cancelBody: `Aucun contrat, aucun engagement. Annulez en tout temps en écrivant à ${PRICING.email} ou en appelant le ${PRICING.phoneDisplay}. Sur un forfait mensuel (régulier ou ${PROMO_CODES.monthly}), les paiements futurs s'arrêtent; sur une année prépayée (${PROMO_CODES.prepaid}), nous vous facturons jusqu'au jour de l'annulation et remboursons les mois prépayés non utilisés. Après ${CANCEL.days} jours, les frais de mise en place sont conservés (ainsi que la livraison prioritaire déjà commencée, et les minutes, textos ou changements supplémentaires déjà utilisés). Rien d'autre n'est facturé après le jour de l'annulation, et votre service s'arrête ce jour-là.`,
  cancelDomain:
    "Un domaine .ca que nous enregistrons pour vous est au nom de votre commerce et vous appartient; nous le transférons sur demande (gratuit après 12 mois comme client payant, ou moyennant des frais uniques de transfert avant 12 mois).",
  readTerms: "Lire les Conditions complètes",
  readRefund: "Lire la Politique de remboursement",
  reachTitle: "Comment nous joindre",
  reachLead: "Des questions avant ou après votre commande? Joignez-nous comme ça vous convient.",
  reachEmailLabel: "Courriel",
  reachEmailNote: "Nous répondons habituellement en 1 jour ouvrable.",
  reachPhoneLabel: "Ligne de la réceptionniste IA",
  reachCallLabel: "Réserver un appel gratuit de 15 minutes",
  startOrder: "Commander",
  seePricing: "Voir les tarifs",
};

const es: WhatYouGetCopy = {
  title: "Qué recibe y cuándo",
  lead: "Un resumen claro de lo que incluye cada plan, cuándo sale en línea su sitio o su Recepcionista IA personalizada, cuándo se cobra, y cómo funcionan la cancelación y los reembolsos.",
  plansTitle: "Qué incluye cada plan",
  plansLead: "Todos los precios vigentes (en CAD, antes del GST) están en nuestra página de Precios.",
  plans: [
    {
      title: "Sitio web a medida",
      items: [
        "Sitio diseñado a medida con sus servicios o productos, precios, fotos y reseñas",
        "Horario, pin de Google Maps con indicaciones en un toque, calificación de Google y llamada con un toque",
        "Sitio bilingüe o multilingüe: a pedido",
        "Alojamiento, actualizaciones de seguridad, copias de respaldo y dirección gratis en bookfront.ca (conecte su propio dominio gratis, o agregue un dominio .ca administrado registrado a nombre de su negocio)",
        "1 cambio pequeño al mes incluido (los cambios más grandes o adicionales tienen un cargo)",
        "Sin reservas en línea ni mensajes de recordatorio",
      ],
    },
    {
      title: "Sitio web a medida + reservas",
      items: [
        "Todo lo del Sitio web a medida",
        "Reservas en línea sin límite de citas, configuradas con sus servicios, horarios y equipo, más las citas en su calendario de Apple, Google u Outlook",
        `Correos y mensajes de confirmación y recordatorio (${SMS_ALLOWANCE.included} mensajes/mes para su negocio, +${SMS_ALLOWANCE.perMember} por cada miembro extra del equipo; mensajes adicionales cobrados en bloques de ${SMS_ALLOWANCE.blockSize})`,
        `${TEAM_MEMBERS.included} miembro del equipo incluido; agregue más miembros al pagar o más adelante`,
        "Dos solicitudes de cambio cada mes incluidas",
      ],
    },
    {
      title: "Recepcionista IA personalizada",
      items: [
        "Entrenada con su negocio (servicios, precios, horarios y preguntas frecuentes), contesta en el horario que usted elija en su propio número gratuito, configurado y pagado por nosotros",
        `Agenda, mueve y cancela citas, toma mensajes y envía mensajes de confirmación y recordatorio (${AI_TILE.texts} mensajes/mes incluidos en el plan solo)`,
        `${AI.baseMinutes} minutos de llamadas al mes con IA Estándar (+${AI.bonusMinutes} minutos de regalo al mes — ${AI.christmasMinutes} en total — con ${PROMO_CODES.monthly} o ${PROMO_CODES.prepaid}); aviso por correo al 80% de uso; paquetes extra de ${AI.extraPackMinutes} minutos disponibles`,
        "Habla español, inglés o francés y siempre informa a quien llama que es una asistente automatizada",
        `Disponible sola o sumada a un sitio o reservas a un precio combinado menor (${money(AI_COMBO.setup)} de configuración + ${money(AI_COMBO.monthly)}/mes); el 10% extra de descuento es solo para sitio + reservas`,
      ],
    },
  ],
  seePricingLink: "Ver todos los precios en la página de Precios",
  timelineTitle: "Del pedido a la publicación",
  timelineLead: "Qué ocurre después de hacer su pedido.",
  steps: [
    {
      title: "Pago hoy",
      body: `Sin código, hoy paga la configuración única y su primer mes. Con ${PROMO_CODES.monthly}, hoy paga ${PRICING.monthlyOffPercent}% de descuento en la configuración y su primer mes (pago mensual, cancele cuando quiera). Con ${PROMO_CODES.prepaid}, paga ${PRICING.prepaidOffPercent}% de descuento en la configuración y ${CHRISTMAS_PREPAID_MONTHS} meses por adelantado. Stripe le envía su recibo por separado.`,
    },
    {
      title: "Envíe sus datos",
      body: "Justo después de pagar, comparta los datos de su negocio, su equipo, horarios, servicios y precios en nuestro ",
      linkLabel: "formulario de datos",
      linkHref: "/onboarding",
      afterLink:
        " — o envíenoslos por correo, o reserve una llamada gratis de 15 minutos y lo llenamos con usted. Para la Recepcionista IA personalizada sola, le escribimos dentro de 1 día hábil para reunir sus horarios, servicios, precios y preguntas frecuentes.",
    },
    {
      title: `Primera versión en ${PRICING.standardDaysMin} a ${PRICING.standardDaysMax} días hábiles`,
      body: `Contados desde el día en que Stripe confirma el pago y tenemos sus datos (lunes a viernes, sin feriados canadienses). Con construcción prioritaria, hacemos su sitio primero — en línea en unos ${PRICING.priorityDays} días hábiles en ese mismo reloj.`,
    },
    {
      title: "Revisión y cambios",
      body: "Le enviamos un enlace para revisar su sitio web (o un número para probar su Recepcionista IA personalizada). La mayor parte del primer borrador se produce con herramientas de IA y una persona lo revisa antes de publicarlo — usted revisa el nombre del negocio, precios, horarios, fotos y textos y nos dice qué cambiar.",
    },
    {
      title: "Salida en línea",
      body: "Cuando usted aprueba, publicamos su sitio o activamos su línea de IA, y lo cuidamos cada mes.",
    },
  ],
  carrierNote:
    "Verificación de compañías telefónicas: los mensajes de texto y la línea telefónica con IA requieren primero que las compañías telefónicas verifiquen su negocio. Nosotros hacemos el trámite, y suele estar listo en un plazo de 4 semanas, sujeto a su aprobación.",
  monthlyTitle: "Qué es mensual y cuándo se cobra",
  monthlyCoversTitle: "Qué cubre su mensualidad",
  monthlyCovers: [
    "Planes de sitio web: alojamiento, actualizaciones de seguridad, copias de respaldo y su dirección gratis en bookfront.ca (o su dominio conectado/administrado). El plan Sitio web a medida incluye además 1 cambio pequeño al mes.",
    `Plan con reservas en línea: citas sin límite, recordatorios por correo y mensaje (${SMS_ALLOWANCE.included} mensajes/mes + ${SMS_ALLOWANCE.perMember} por cada miembro extra del equipo), agenda en su calendario y dos solicitudes de cambio al mes.`,
    `Recepcionista IA personalizada: su número gratuito, mantenimiento mensual y ${AI.baseMinutes} minutos de llamadas al mes (${AI.christmasMinutes} con ${PROMO_CODES.monthly} o ${PROMO_CODES.prepaid}).`,
  ],
  billingWhenTitle: "Cuándo se cobra",
  billingRegular:
    "Sin código: paga la configuración única y su primer mes el día del pedido. Su siguiente mensualidad se cobra en la misma tarjeta un mes después del pedido, y luego el mismo día cada mes.",
  billingChristmas: `Con ${PROMO_CODES.monthly}: ${PRICING.monthlyOffPercent}% de descuento en la configuración y sus primeros ${PRICING.promoMonths} pagos mensuales (pago mensual, cancele cuando quiera; mensualidad regular desde el mes ${PRICING.promoMonths + 1}). Con ${PROMO_CODES.prepaid}: ${PRICING.prepaidOffPercent}% de descuento en la configuración y ${CHRISTMAS_PREPAID_MONTHS} meses pagados por adelantado el día del pedido, y luego mensualidad regular desde el mes ${CHRISTMAS_PREPAID_MONTHS + 1}. Con cualquiera de los dos códigos, puede renovar el año 2 por adelantado con ${RENEWAL.offPercent}% de descuento.`,
  billingReceipts: "Stripe envía sus recibos y facturas por correo. No guardamos números de tarjeta.",
  refundTitle: "Reembolsos y cancelación",
  refund7Title: `Reembolso completo en ${CANCEL.days} días`,
  refund7Body: `¿Cambió de idea? Cancele dentro de los ${CANCEL.days} días del pedido y le devolvemos el 100% de lo que pagó — configuración incluida, en todos los planes (más su primer mes o su año ${PROMO_CODES.prepaid} prepagado, entrega prioritaria y extras), sin preguntas. La única excepción es el uso por encima de ${CANCEL.freeMinutes} minutos de llamadas de IA o ${CANCEL.freeTexts} mensajes de texto, si lo hubiera.`,
  refund7Timing:
    "Respondemos dentro de 2 días hábiles. El reembolso vuelve a la tarjeta con la que pagó a través de Stripe y suele verse en 5 a 10 días hábiles.",
  cancelTitle: `Después de ${CANCEL.days} días: cancele cuando quiera`,
  cancelBody: `No hay contrato ni permanencia. Cancele cuando quiera escribiendo a ${PRICING.email} o llamando al ${PRICING.phoneDisplay}. En un plan mensual (regular o ${PROMO_CODES.monthly}), se detienen los cobros futuros; en un año prepagado (${PROMO_CODES.prepaid}), le cobramos hasta el día en que cancela y devolvemos los meses prepagados sin usar. Después de ${CANCEL.days} días se conserva la configuración (junto con la entrega prioritaria una vez iniciada, y los minutos, mensajes o cambios extra ya usados). No se cobra nada más después del día de cancelación, y su servicio se detiene ese día.`,
  cancelDomain:
    "Un dominio .ca que registramos para usted queda a nombre de su negocio y sigue siendo suyo; se lo traspasamos cuando lo pida (gratis después de 12 meses como cliente de pago, o con un cargo único de traspaso antes de 12 meses).",
  readTerms: "Leer las Condiciones completas",
  readRefund: "Leer la Política de reembolso",
  reachTitle: "Cómo contactarnos",
  reachLead: "¿Preguntas antes o después de pedir? Comuníquese como le resulte más cómodo.",
  reachEmailLabel: "Correo",
  reachEmailNote: "Normalmente respondemos en 1 día hábil.",
  reachPhoneLabel: "Línea de la recepcionista IA",
  reachCallLabel: "Reservar una llamada gratis de 15 minutos",
  startOrder: "Hacer mi pedido",
  seePricing: "Ver precios",
};

export const whatYouGetCopy: Record<Locale, WhatYouGetCopy> = { en, fr, es };
