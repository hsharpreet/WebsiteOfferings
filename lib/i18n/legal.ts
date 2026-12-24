import type { Locale } from "@/lib/i18n/types";
import {
  AI_RECEPTIONIST as AI,
  CANCEL,
  CHRISTMAS_CAP,
  CHRISTMAS_PREPAID_MONTHS,
  EXTRAS,
  MAILING_ADDRESS,
  PRICING,
  PROMO_CODES,
  PROMO_END_TEXT,
  RENEWAL,
  SMS_ALLOWANCE,
  money,
} from "@/lib/pricing";

/**
 * Privacy "Who we are" paragraph (EN/FR/ES), including the Privacy officer and, when set,
 * the registered corporate mailing address (CASL). Renders no blank space when address is empty.
 */
export function privacyWhoWeAre(locale: Locale, address: string = MAILING_ADDRESS): string {
  const cleanAddr = address.trim().replace(/\.+$/, "");
  if (locale === "fr") {
    return [
      `Bookfront est un service de ${PRICING.legalName}, une société canadienne constituée sous le régime fédéral (NE ${PRICING.businessNumber}).`,
      "Nous bâtissons et hébergeons des sites avec réservation en ligne pour des commerces de services locaux.",
      `Écrivez à ${PRICING.email} ou appelez le ${PRICING.phoneDisplay}.`,
      ...(cleanAddr ? [`Adresse postale : ${cleanAddr}.`] : []),
      `Responsable de la protection des renseignements personnels : le propriétaire de ${PRICING.legalName}, ${PRICING.email}.`,
      "Cette politique suit la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE) et les lois provinciales sur la protection des renseignements personnels qui s'appliquent.",
    ].join(" ");
  }
  if (locale === "es") {
    return [
      `Bookfront es un servicio de ${PRICING.legalName}, una sociedad canadiense constituida a nivel federal (BN ${PRICING.businessNumber}).`,
      "Armamos y alojamos sitios con reservas en línea para negocios de servicios locales.",
      `Escriba a ${PRICING.email} o llame al ${PRICING.phoneDisplay}.`,
      ...(cleanAddr ? [`Dirección postal: ${cleanAddr}.`] : []),
      `Responsable de privacidad: el propietario de ${PRICING.legalName}, ${PRICING.email}.`,
      "Esta política sigue la ley federal de protección de datos personales de Canadá y las leyes provinciales de privacidad que correspondan.",
    ].join(" ");
  }
  return [
    `Bookfront is a service of ${PRICING.legalName}, a federally incorporated Canadian corporation (BN ${PRICING.businessNumber}).`,
    "We build and host websites with online booking for local service shops.",
    `Email ${PRICING.email} or call ${PRICING.phoneDisplay}.`,
    ...(cleanAddr ? [`Mailing address: ${cleanAddr}.`] : []),
    `Privacy officer: the owner of ${PRICING.legalName}, ${PRICING.email}.`,
    "This policy follows the Personal Information Protection and Electronic Documents Act (PIPEDA) and the provincial privacy laws that apply.",
  ].join(" ");
}

/** "0,35 $" / "1 023,60 $": amounts in French. The English and Spanish copy uses money(). */
const fr$ = (n: number) => {
  const [whole, cents] = n.toFixed(2).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+$)/g, "\u00a0");
  return `${Number.isInteger(Math.round(n * 100) / 100) ? grouped : `${grouped},${cents}`} $`;
};

export interface LegalSection {
  h: string;
  p: string;
}

export interface LegalDocCopy {
  privacyTitle: string;
  termsTitle: string;
  updated: string;
  privacy: LegalSection[];
  terms: LegalSection[];
  refundTitle: string;
  refund: LegalSection[];
  offerTitle: string;
  offer: LegalSection[];
  back: string;
}

const en: LegalDocCopy = {
  privacyTitle: "Privacy",
  termsTitle: "Terms",
  updated: "Updated 5 December 2026",
  back: "Back to Bookfront",
  offerTitle: "New Year offer terms",
  offer: [
    {
      h: "The offer",
      p: `We offer two New Year codes: ${PROMO_CODES.monthly} gives ${PRICING.monthlyOffPercent}% off setup and your first ${PRICING.promoMonths} monthly payments (billed monthly, cancel anytime — no annual prepayment required), and ${PROMO_CODES.prepaid} (legacy code ${PROMO_CODES.legacyPrepaid} also works) gives ${PRICING.prepaidOffPercent}% off setup and ${CHRISTMAS_PREPAID_MONTHS} prepaid months paid up front on the day you order. On the Custom AI Receptionist, either code also adds ${AI.bonusMinutes} bonus call minutes every month (${AI.christmasMinutes} in all instead of ${AI.baseMinutes}). From month ${CHRISTMAS_PREPAID_MONTHS + 1} you pay the regular monthly prices shown on our Pricing page, month to month, unless you renew the next year up front: every year paid up front after the first is ${RENEWAL.offPercent}% off the regular monthly prices (packs excluded), one year at a time. We remind you before your first year ends.`,
    },
    {
      h: "How to use it",
      p: `On the Pay step of our order form, type ${PROMO_CODES.monthly} or ${PROMO_CODES.prepaid} (or tap either code under Available codes). The summary updates right away to show whether your order is monthly (${PROMO_CODES.monthly}) or a prepaid year (${PROMO_CODES.prepaid}), what you pay today, and your regular monthly price from month ${CHRISTMAS_PREPAID_MONTHS + 1}. A code cannot be added to an order after it has been paid.`,
    },
    {
      h: "Who can use it, and until when",
      p: `New Bookfront customers, once per business. The offer is for the first ${CHRISTMAS_CAP.toLocaleString("en-CA")} businesses that sign up with the code, or until ${EXTRAS.promoEnds} at 11:59 pm Mountain Time, whichever comes first. After that, new customers pay the regular prices.`,
    },
    {
      h: "What it covers",
      p: "Covered: website setup, the website monthly fee, extra team members, Custom AI Receptionist setup and monthly fee, and Phone bookings with text confirmations. Not covered: Priority delivery, the managed .ca domain, minute and text packs, the Premium AI model, custom agents and the animated design (each quoted separately), extra change requests, custom logo design, ad management, anything we quote separately, and GST.",
    },
    {
      h: "Other conditions",
      p: `The code cannot be combined with another code. A referral discount we confirm is applied on top, as our Terms describe. The offer has no cash value and cannot be transferred. If you cancel a prepaid year, you get a full refund within the first ${CANCEL.days} days; after that we refund the unused prepaid time and keep the setup fee, as our Refund policy describes. If you sign up again later, the prices at that time apply. We may end or change the offer for new sign-ups; an order that is already paid keeps the offer it was bought with.`,
    },
    {
      h: "Who we are",
      p: `Bookfront is a service of ${PRICING.legalName} These conditions are part of our Terms. Nothing here limits the rights you have under consumer protection law. Questions: ${PRICING.email} or ${PRICING.phoneDisplay}.`,
    },
  ],
  refundTitle: "Refund policy",
  refund: [
    {
      h: `${CANCEL.days}-day no-questions cancellation`,
      p: `Changed your mind? Email ${PRICING.email} or call ${PRICING.phoneDisplay} within ${CANCEL.days} days of your order and we refund 100% of what you paid: the setup, your first month or your prepaid year, Priority delivery and any add-ons. You do not have to give a reason. The only thing we keep is use beyond the free allowance, if there was any: Custom AI Receptionist call minutes beyond ${CANCEL.freeMinutes}, or text messages beyond ${CANCEL.freeTexts}. Your plan is then cancelled and nothing more is charged.`,
    },
    {
      h: "What is not refunded",
      p: `After the ${CANCEL.days} days, the setup fee is not refunded: it pays for building and setting up your website or AI line. Priority delivery is not refunded once we have started that work. Extra minutes and extra texts already used, and extra change requests already done, are not refunded.`,
    },
    {
      h: `After ${CANCEL.days} days: cancel anytime`,
      p: "There is no contract and no lock-in. Cancel anytime by email or phone. We charge you up to the day you cancel and refund the unused part of anything you prepaid, including a year paid with a prepaid-year code (for a prepaid year, the refund is the months you have not used). The setup fee is kept. Nothing more is charged after the cancel day, and your service stops that day.",
    },
    {
      h: "How to ask, and when you get it",
      p: `Email ${PRICING.email} from the address you signed up with, or call ${PRICING.phoneDisplay}. We reply within 2 business days. The refund goes back to the card you paid with, through Stripe, and usually shows within 5 to 10 business days. Your site or AI line is switched off when the refund is made.`,
    },
    {
      h: "Your domain",
      p: `A .ca domain we register for you is registered in your business's name. It is yours; we look after it (registration, renewal, DNS and the security certificate) while you are a customer. If you cancel or are refunded, we transfer it to you or to your new provider when you ask. The transfer is free once you have been a paying customer for 12 months; before that, a one-time ${money(EXTRAS.domainReleaseFee)} transfer fee covers the registration we paid for. A domain you already owned and connected is always yours, and there is no fee.`,
    },
    {
      h: "If we cannot deliver",
      p: "If we cannot deliver what you ordered, we refund what you paid for it, including the one-time fees.",
    },
    {
      h: "Who we are",
      p: "Bookfront is a service of Tru Agentic AI Inc. This policy is part of our Terms. Nothing here limits the rights you have under consumer protection law. Questions: hello@bookfront.ca or (855) 772-2650.",
    },
  ],
  privacy: [
    {
      h: "Who we are",
      p: privacyWhoWeAre("en"),
    },
    {
      h: "What we collect",
      p: "From a shop owner: name, email, phone, city, business name, business address and tax number if given, any message sent with the order, services, prices, staff names and hours. From a person who books: name, phone, email and the appointment time. From a person who calls us or books a call with us: name, email, phone number, the time of the call, and the recording and transcript of a call answered by our AI. We do not ask for health notes. We do not store card numbers. Stripe processes the payment.",
    },
    {
      h: "Why we collect it",
      p: "To build the site, take bookings, send the confirmation and the reminder texts the person asked for by booking, charge the fees in the terms, and answer support questions. We do not sell personal information.",
    },
    {
      h: "Texts and email",
      p: "Bookfront's own texts come from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650. They go only to people who sign up with us and tick the optional text-message box on the sign-up form; signing up does not require it. They are service messages about that sign-up: request received, details still needed and going live. People who book a call with us at bookfront.ca/demo-shop and tick its text-message box get a confirmation and reminders about that call. This number sends only Bookfront's own account texts. Booking texts for a shop's customers come from a separate Bookfront booking number, only to people who tick the optional text box on that shop's Bookfront booking page, and each starts \"Bookfront for\" and the shop's name. Reply STOP to stop at any time, HELP for help, or START to opt back in. Message frequency varies and message and data rates may apply. No mobile information is shared with third parties or affiliates for marketing or promotional purposes, and text-message opt-in data and consent are never shared with any third party. Full details are on our Messaging terms page at bookfront.ca/messaging. This follows Canada's anti-spam law.",
    },
    {
      h: "Who helps us",
      p: "Hostinger hosts the website. Supabase hosts the database. Google Sheets holds our list of sign-ups. Resend sends email. Twilio sends text messages. Stripe takes payment. Google Analytics measures visits, only if you accept analytics. The Meta Pixel measures visits from our ads, only if you accept marketing cookies. If a shop adds the Custom AI Receptionist, Retell handles those calls. Retell also answers calls to Bookfront's own number, and Cal.com schedules calls with us and adds them to our calendar. They process information only so we can provide the service. The AI tells callers it is automated. AI tools that we do not own may draft the words and the layout of a shop's site. We do not send a visitor's browsing history to those tools.",
    },
    {
      h: "Where your information is stored",
      p: "In the United States. Bookfront is a Canadian company, but the tools we use keep information on servers in the United States: Hostinger hosts the website (Massachusetts), Supabase hosts the database (Oregon), and Stripe, Resend, Twilio, Google, Meta, Retell and Cal.com are United States companies. Sentry, also a United States company, receives error reports when something on the site breaks and keeps them in the United States; we remove email addresses, phone numbers and form contents from those reports before they are sent. While your information is there, the laws of the United States apply to it, and courts and authorities there may be able to see it. We remain responsible for it under Canadian privacy law wherever it is kept. Questions: hello@bookfront.ca.",
    },
    {
      h: "How long we keep it",
      p: "While the shop's subscription is active. After cancellation we delete or return the shop's client list within 30 days, except records we have to keep for tax or to answer a dispute. Calls with our team or our AI line may be recorded, for quality, for training and as a record of what was agreed. We keep a recording for up to 2 years after the call, or, for a customer, until 2 years after the end of their subscription, and then delete it. You can ask us not to record a call.",
    },
    {
      h: "Your choices",
      p: "You can ask to see your information, correct it, or withdraw consent. Some information is required to run the booking, so withdrawing it may close the service. Write to hello@bookfront.ca or call (855) 772-2650.",
    },
    {
      h: "Cookies",
      p: "The site remembers the language you picked and, on the request form, the answers you already typed, in storage on your device. If you choose \"Accept all\" on the banner, or turn on Analytics under \"Choose\", we use Google Analytics to count visits and see which pages and buttons are used. It sets cookies and sends Google your device type, your approximate location (city) and the pages you view, without your name, email or phone number. If you choose \"Accept all\", or turn on Ads (Meta Pixel) under \"Choose\", we also load the Meta Pixel. It sets cookies and sends Meta the pages you view and the steps you take on an order (viewing prices, starting a request, going to pay, and a completed payment with the amount in Canadian dollars), without your name, email or phone number. If you choose \"Essential only\", neither is loaded. To change your choice, clear this site's data in your browser. A person who only looks at the pages is not added to a list.",
    },
  ],
  terms: [
    {
      h: "The service",
      p: "Bookfront is a service of Tru Agentic AI Inc., a federally incorporated Canadian corporation (BN 759274830). You must be 18 or older and order for a business. You send a short request. We build a one-page website with online booking for your shop and host it. You keep your business name, your photos and your client list. We keep the template and the software.",
    },
    {
      h: "Providers we use",
      p: "We choose the hosting, booking and software providers used to deliver your website and booking system, unless you ask in writing for a specific provider. We may change providers at any time without reducing what you receive.",
    },
    {
      h: "How the site is drafted",
      p: "Most of the first draft, including the words and the layout, is produced with AI tools that Bookfront does not own. A person reviews the draft before it is published. AI output can be wrong, incomplete, or out of date. You must check the business name, prices, hours, photos, and any claim before we publish, and again after. We do not promise a site designed entirely by hand, a particular search ranking, or a draft with no mistakes.",
    },
    {
      h: "Price, in Canadian dollars",
      p: `Our current prices are on our Pricing page, bookfront.ca/pricing, in Canadian dollars, before GST. The prices that apply to you are the ones shown on the sign-up form and at checkout on the day you order, and on your receipt. Without a code, you pay the one-time setup and your first month on the day you order, then a monthly fee from one month later. There are two website plans: Custom Website, and Custom Website + Booking; an animated design is available on request, with additional charges. The booking plan includes one team member; each extra team member has a one-time setup fee and a monthly fee. Ordered together with a Bookfront website, the Custom AI Receptionist's setup is part of a lower combined setup price and its monthly fee is lower; the combined price is shown on the pricing page and is not reduced further by any bundle discount. A .ca domain we register and manage is registered in your business's name, and if you leave we transfer it to you (a one-time transfer fee applies during your first 12 months). Until ${EXTRAS.promoEnds}, or until the first ${CHRISTMAS_CAP.toLocaleString("en-CA")} businesses have used the offer, two New Year codes are available: ${PROMO_CODES.monthly} gives ${PRICING.monthlyOffPercent}% off setup and your first ${PRICING.promoMonths} monthly payments (paid monthly, cancel anytime), and ${PROMO_CODES.prepaid} (or legacy ${PROMO_CODES.legacyPrepaid}) gives ${PRICING.prepaidOffPercent}% off setup and ${CHRISTMAS_PREPAID_MONTHS} months paid up front on the day you order; from month ${CHRISTMAS_PREPAID_MONTHS + 1} you pay the regular monthly prices, month to month. Minute and text packs, Priority delivery, and managed .ca domains are not discounted. The Premium AI model and custom agents have no listed price: contact us for custom pricing. The full conditions of the codes are at bookfront.ca/offer. A referral we confirm, meaning another business signs up and names you, takes another ${PRICING.referralOffPercent}% off your discounted website prices for the same ${CHRISTMAS_PREPAID_MONTHS} months. There is no minimum term: you can cancel anytime. Renewal is at the then-current rate; we tell you at least 30 days before any price change, and you may cancel before it applies.`,
    },
    {
      h: "How fast",
      p: `Standard delivery is ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days from the day Stripe confirms your payment and we have your services, team and hours, and it is included. The Custom AI Receptionist takes the same ${PRICING.standardDaysMin} to ${PRICING.standardDaysMax} business days, counted from the day you have given us everything it should know (hours, services, prices and common questions). Priority delivery aims for ${PRICING.priorityDays} business days on that same clock and has a one-time fee, on top of setup. Business days are Monday to Friday, not Canadian statutory holidays. Texting and the AI phone line need your business to be verified by the phone carriers first; we handle the paperwork, and it is usually ready within 4 weeks, subject to their approval. These are working targets. If we miss one, the remedy is to finish the site; the Refund policy still applies.`,
    },
    {
      h: "What the month includes",
      p: `Both website plans include hosting, security updates, backups and a free bookfront.ca address. The Custom Website + Booking also includes online booking with no limit on bookings, email reminders, a calendar feed, two change requests a month, and ${SMS_ALLOWANCE.included} text messages a month for your business, plus ${SMS_ALLOWANCE.perMember} for each extra team member. Extra texts cost ${money(SMS_ALLOWANCE.blockPrice)} per ${SMS_ALLOWANCE.blockSize}, added to your next bill in blocks of ${SMS_ALLOWANCE.blockSize}. A text is up to ${SMS_ALLOWANCE.oneTextChars} characters; our messages always fit in one. The Custom Website has no online booking, and includes 1 small edit a month. A small edit means a quick update to text, hours, prices or a photo swap, taking up to about 15 minutes; unused edits do not roll over to the next month, and larger or extra changes are charged as an extra change request (${money(EXTRAS.extraRevision)} each). Your site is built in one language; a bilingual or multi-language website is available on request and quoted before work begins. You can connect a domain you already own at no charge, or we can register and manage a standard .ca domain for you for a monthly fee. Short, keyword or other premium names can cost more, and we confirm the price before buying. A domain we register is in your business's name and stays yours if you leave. It includes up to three email addresses of your choice on that domain, forwarded to an inbox you already have; a mailbox to send from those addresses is extra and quoted. Extra change requests have a fee each. A redesign is a new setup.`,
    },
    {
      h: "Payment and cancellation",
      p: `You pay by card at checkout, through Stripe; we do not store card numbers. Ticking the box at checkout means you accept these Terms. Without a code, you pay the one-time setup and your first month on the day you order; your monthly plan is set up on the same card, and the next monthly fee is charged one month after your order, then on the same day each month. With ${PROMO_CODES.monthly}, you pay ${PRICING.monthlyOffPercent}% off setup and your first month on the day you order, then ${PRICING.monthlyOffPercent}% off monthly for months 2 to ${PRICING.promoMonths}, and regular monthly from month ${PRICING.promoMonths + 1}. With ${PROMO_CODES.prepaid} (or legacy ${PROMO_CODES.legacyPrepaid}), you pay ${PRICING.prepaidOffPercent}% off setup and ${CHRISTMAS_PREPAID_MONTHS} months on the day you order, and the regular monthly fee is first charged ${CHRISTMAS_PREPAID_MONTHS} months after your order. There is no minimum term. Cancel within ${CANCEL.days} days of your order and we refund 100% of what you paid, setup included, less any use beyond ${CANCEL.freeMinutes} AI call minutes or ${CANCEL.freeTexts} text messages. After ${CANCEL.days} days you can cancel anytime by emailing hello@bookfront.ca: we charge you up to the day you cancel and refund the unused part of anything you prepaid, including a year paid with a prepaid-year code; on a monthly plan there is no prepaid balance; the setup fee is kept. Stripe emails your receipts and invoices. The full policy is at bookfront.ca/refund.`,
    },
    {
      h: "Your responsibilities",
      p: "The prices, hours, photos, and claims on the site are yours, including wording an AI tool drafted. You check them before we publish. You confirm that the people you text about their own booking gave a number for that purpose. You will not ask us to store health information.",
    },
    {
      h: "Our credit, and showing our work",
      p: "Your website carries a small \"Website by Bookfront\" link at the bottom. We may show your business name, your logo and pictures of the website we built for you as an example of our work, on bookfront.ca, in our advertising and on social media. We never share your clients' information, your sales or your booking numbers, and we do not publish a quote from you unless you agree to it in writing. You can opt out of either at any time, at no cost: email hello@bookfront.ca and we remove the credit, or stop showing your site in new material, within 10 business days.",
    },
    {
      h: "The content you give us",
      p: "You confirm that you have the right to use the photos, logos, names and words you give us, and you allow us to use them to build, host and show your website. They stay yours.",
    },
    {
      h: "Copyright",
      p: "If you believe content on a site we host infringes your copyright, email hello@bookfront.ca. We forward notices as Canada's Copyright Act requires.",
    },
    {
      h: "Data processing",
      p: "For a shop's booking site, we handle its customers' booking details on the shop's behalf, only to run the service, and delete them within 60 days after the shop cancels unless the law requires us to keep them.",
    },
    {
      h: "If a payment fails",
      p: "If a monthly payment fails, the card is tried again and we email you. If it is still unpaid after 14 days, we may pause your website or AI line until it is paid. We keep your site and your information for at least 30 days after pausing, so nothing is lost if you pay within that time.",
    },
    {
      h: "Changes to these Terms",
      p: "We may update these Terms. If a change affects what you pay or what you get, we email you at least 30 days before it applies, and you may cancel before then. The date of the current version is at the top of this page.",
    },
    {
      h: "The phone assistant",
      p: `The Custom AI Receptionist is available with a Bookfront website or on its own, with no minimum term. Callers hear that they are speaking with an automated assistant. We set up a toll-free number for your Custom AI Receptionist and pay for it. The monthly plan includes ${AI.baseMinutes} minutes of calls a month on the Standard model (plus ${AI.bonusMinutes} bonus minutes every month — ${AI.christmasMinutes} in all — when ordered with a promo code). A minute is time the AI is on the phone with a caller; unused minutes do not carry over. We email you when you reach 80% of your minutes. Past your included minutes you can take a pack of ${AI.extraPackMinutes} minutes for ${money(AI.extraPackPrice)}, so your calls keep being answered; tell us beforehand if you would rather the line stop at the limit. Packs are never discounted. The Premium AI model and custom agents have no listed price: contact us for custom pricing. Custom setups are quoted. We may move you to a newer model of equal or better quality. It can fail, and a missed call is not a missed-booking guarantee.`,
    },
    {
      h: "Text messages",
      p: "Bookfront (Tru Agentic AI Inc.) texts people who sign up with us from (855) 772-2650, only if they tick the optional text-message box on the sign-up form, about that sign-up: request received, details still needed and going live. This number sends only Bookfront's own account texts. Booking texts for a shop's customers come from a separate Bookfront booking number, only to people who tick the optional text box on that shop's Bookfront booking page, and each starts \"Bookfront for\" and the shop's name. Message frequency varies. Message and data rates may apply. Reply STOP at any time to cancel, START to opt back in, or HELP for help; you can also email hello@bookfront.ca or call (855) 772-2650. Carriers are not liable for delayed or undelivered messages. See our Privacy policy and bookfront.ca/messaging.",
    },
    {
      h: "Booking texts from your business",
      p: "When online booking or the Custom AI Receptionist's Phone bookings with text confirmations are set up, booking texts for your clients depend on how they book. A person who books on your Bookfront booking page gets texts only if they tick the optional, unticked box there; those texts come from Bookfront's booking number and each starts \"Bookfront for\" and your business's name. A person who calls your Custom AI Receptionist and books agrees that your business may text them a confirmation and reminders for that booking, from your business's own number. All of these texts are only about the booking, never marketing. Anyone can stop them at any time by replying STOP, or by emailing your business or hello@bookfront.ca.",
    },
    {
      h: "Liability and law",
      p: "We are not liable for lost profit, lost bookings or indirect loss. If we are liable, the limit is the fees you paid us in the month before the claim. The laws of Canada and of the province where Tru Agentic AI Inc. has its registered office apply, and that province's courts hear disputes. Questions: hello@bookfront.ca or (855) 772-2650.",
    },
  ],
};

const fr: LegalDocCopy = {
  privacyTitle: "Confidentialité",
  termsTitle: "Conditions",
  updated: "Mis à jour le 5 décembre 2026",
  back: "Retour à Bookfront",
  offerTitle: "Conditions de l'offre du Nouvel An",
  offer: [
    {
      h: "L'offre",
      p: `Nous offrons deux codes du Nouvel An : ${PROMO_CODES.monthly} donne ${PRICING.monthlyOffPercent} % de rabais sur la mise en place et vos ${PRICING.promoMonths} premiers paiements mensuels (facturés chaque mois, annulez en tout temps — aucun paiement annuel d'avance), et ${PROMO_CODES.prepaid} (l'ancien code ${PROMO_CODES.legacyPrepaid} fonctionne aussi) donne ${PRICING.prepaidOffPercent} % de rabais sur la mise en place et ${CHRISTMAS_PREPAID_MONTHS} mois payés d'avance le jour de la commande. Sur la Réceptionniste IA personnalisée, l'un ou l'autre code ajoute aussi ${AI.bonusMinutes} minutes d'appels en prime chaque mois (${AI.christmasMinutes} en tout au lieu de ${AI.baseMinutes}). À partir du mois ${CHRISTMAS_PREPAID_MONTHS + 1}, vous payez les prix mensuels réguliers affichés sur notre page Tarifs, mois par mois, sauf si vous renouvelez l'année suivante d'avance : chaque année payée d'avance après la première a ${RENEWAL.offPercent} % de rabais sur les prix mensuels réguliers (sauf les blocs de minutes et de textos), une année à la fois. Nous vous le rappelons avant la fin de votre première année.`,
    },
    {
      h: "Comment l'utiliser",
      p: `À l'étape de paiement du formulaire de commande, tapez ${PROMO_CODES.monthly} ou ${PROMO_CODES.prepaid} (ou touchez l'un des codes sous Codes offerts). Le sommaire se met à jour aussitôt pour indiquer si votre commande est mensuelle (${PROMO_CODES.monthly}) ou prépayée pour l'année (${PROMO_CODES.prepaid}), ce que vous payez aujourd'hui et votre prix mensuel régulier à partir du ${CHRISTMAS_PREPAID_MONTHS + 1}e mois. Un code ne peut pas être ajouté à une commande déjà payée.`,
    },
    {
      h: "Qui peut l'utiliser, et jusqu'à quand",
      p: `Les nouveaux clients de Bookfront, une fois par entreprise. L'offre vaut pour les ${CHRISTMAS_CAP.toLocaleString("fr-CA")} premières entreprises qui s'inscrivent avec le code, ou jusqu'au ${PROMO_END_TEXT.fr.full} à 23 h 59, heure des Rocheuses, selon la première éventualité. Ensuite, les nouveaux clients paient les prix réguliers.`,
    },
    {
      h: "Ce qu'elle couvre",
      p: "Couvert : la mise en place du site web, les frais mensuels du site, les membres d'équipe en plus, la mise en place et les frais mensuels de la Réceptionniste IA personnalisée, et les réservations par téléphone avec textos de confirmation. Non couvert : la livraison prioritaire, le domaine .ca géré, les blocs de minutes et de textos, le modèle d'IA Premium, les agents sur mesure et le design animé (chacun sur devis), les demandes de changement supplémentaires, la conception d'un logo sur mesure, la gestion de publicités, tout ce qui est sur devis, et la TPS.",
    },
    {
      h: "Autres conditions",
      p: `Le code ne peut pas être combiné à un autre code. Un rabais de recommandation que nous confirmons s'y ajoute, comme le décrivent nos Conditions. L'offre n'a aucune valeur en argent et ne peut pas être transférée. Si vous annulez une année payée d'avance, vous obtenez un remboursement complet dans les ${CANCEL.days} premiers jours; ensuite, nous remboursons le temps prépayé inutilisé et conservons les frais de mise en place, comme le décrit notre politique de remboursement. Si vous vous réinscrivez plus tard, les prix alors en vigueur s'appliquent. Nous pouvons mettre fin à l'offre ou la modifier pour les nouvelles inscriptions; une commande déjà payée garde l'offre avec laquelle elle a été achetée.`,
    },
    {
      h: "Qui nous sommes",
      p: `Bookfront est un service de ${PRICING.legalName} Ces conditions font partie de nos Conditions. Rien ici ne limite vos droits prévus par les lois sur la protection du consommateur. Questions : ${PRICING.email} ou ${PRICING.phoneDisplay}.`,
    },
  ],
  refundTitle: "Politique de remboursement",
  refund: [
    {
      h: `Annulation sans questions sur ${CANCEL.days} jours`,
      p: `Vous changez d'idée? Écrivez à ${PRICING.email} ou appelez le ${PRICING.phoneDisplay} dans les ${CANCEL.days} jours suivant votre commande et nous remboursons 100 % de ce que vous avez payé : la mise en place, votre premier mois ou votre année payée d'avance, la livraison prioritaire et les options. Vous n'avez pas à donner de raison. Nous gardons seulement l'usage au-delà de l'allocation gratuite, s'il y en a : les minutes d'appels de la Réceptionniste IA personnalisée au-delà de ${CANCEL.freeMinutes}, ou les textos au-delà de ${CANCEL.freeTexts}. Votre forfait est alors annulé et rien d'autre n'est facturé.`,
    },
    {
      h: "Ce qui n'est pas remboursé",
      p: `Après les ${CANCEL.days} jours, les frais de mise en place ne sont pas remboursés : ils paient la création et la mise en place de votre site ou de votre ligne IA. La livraison prioritaire n'est pas remboursée une fois ce travail commencé. Les minutes et textos en plus déjà utilisés, et les demandes de changement supplémentaires déjà faites, ne sont pas remboursés.`,
    },
    {
      h: `Après ${CANCEL.days} jours : annulez en tout temps`,
      p: "Il n'y a pas de contrat ni d'engagement. Annulez en tout temps par courriel ou par téléphone. Nous vous facturons jusqu'au jour de l'annulation et nous remboursons la partie inutilisée de tout ce que vous avez payé d'avance, y compris une année payée avec un code annuel (pour une année payée d'avance, le remboursement correspond aux mois non utilisés). Les frais de mise en place sont conservés. Rien d'autre n'est facturé après le jour de l'annulation, et votre service s'arrête ce jour-là.",
    },
    {
      h: "Comment demander, et quand vous le recevez",
      p: `Écrivez à ${PRICING.email} à partir de l'adresse utilisée à l'inscription, ou appelez le ${PRICING.phoneDisplay}. Nous répondons dans les 2 jours ouvrables. Le remboursement retourne sur la carte utilisée pour payer, par Stripe, et paraît habituellement dans les 5 à 10 jours ouvrables. Votre site ou votre ligne IA est désactivé au moment du remboursement.`,
    },
    {
      h: "Votre domaine",
      p: `Un domaine .ca que nous enregistrons pour vous est enregistré au nom de votre entreprise. Il est à vous; nous nous en occupons (enregistrement, renouvellement, DNS et certificat de sécurité) tant que vous êtes client. Si vous annulez ou êtes remboursé, nous le transférons à vous ou à votre nouveau fournisseur sur demande. Le transfert est gratuit après 12 mois comme client payant; avant cela, des frais uniques de transfert de ${fr$(EXTRAS.domainReleaseFee)} couvrent l'enregistrement que nous avons payé. Un domaine que vous possédiez déjà et que nous avons connecté vous appartient toujours, sans frais.`,
    },
    {
      h: "Si nous ne pouvons pas livrer",
      p: "Si nous ne pouvons pas livrer ce que vous avez commandé, nous remboursons ce que vous avez payé pour cela, y compris les frais uniques.",
    },
    {
      h: "Qui nous sommes",
      p: "Bookfront est un service de Tru Agentic AI Inc. Cette politique fait partie de nos Conditions. Rien ici ne limite les droits que vous donne la loi sur la protection du consommateur. Questions : hello@bookfront.ca ou (855) 772-2650.",
    },
  ],
  privacy: [
    {
      h: "Qui nous sommes",
      p: privacyWhoWeAre("fr"),
    },
    {
      h: "Ce que nous recueillons",
      p: "Du propriétaire : nom, courriel, téléphone, ville, nom du commerce, adresse du commerce et numéro de taxe s'ils sont fournis, tout message joint à la commande, services, prix, noms du personnel et heures. De la personne qui réserve : nom, téléphone, courriel et l'heure du rendez-vous. De la personne qui nous appelle ou réserve un appel avec nous : nom, courriel, numéro de téléphone, l'heure de l'appel, ainsi que l'enregistrement et la transcription d'un appel répondu par notre IA. Nous ne demandons pas de notes de santé. Nous ne conservons pas les numéros de carte. Stripe traite le paiement.",
    },
    {
      h: "Pourquoi",
      p: "Pour bâtir le site, prendre les rendez-vous, envoyer la confirmation et les rappels demandés par la réservation, facturer les frais des conditions et répondre au soutien. Nous ne vendons pas les renseignements personnels.",
    },
    {
      h: "Textos et courriels",
      p: "Les textos de Bookfront viennent de Bookfront (Tru Agentic AI Inc.) au (855) 772-2650. Ils vont seulement aux personnes qui s'inscrivent chez nous et cochent la case facultative des textos du formulaire d'inscription; l'inscription ne l'exige pas. Ce sont des messages de service sur cette inscription : demande reçue, renseignements manquants et mise en ligne. Les personnes qui réservent un appel avec nous à bookfront.ca/demo-shop et cochent la case des textos reçoivent une confirmation et des rappels au sujet de cet appel. Ce numéro envoie seulement les textos de compte de Bookfront. Les textos de réservation destinés aux clients d'un commerce viennent d'un autre numéro de réservation de Bookfront, seulement aux personnes qui cochent la case facultative de la page de réservation Bookfront de ce commerce, et chacun commence par « Bookfront for » suivi du nom du commerce. Répondez STOP pour arrêter en tout temps, HELP pour de l'aide, ou START pour vous réinscrire. La fréquence varie et des frais de messagerie et de données peuvent s'appliquer. Aucune information mobile n'est partagée avec des tiers ou des sociétés affiliées à des fins de marketing ou de promotion, et les données et le consentement d'inscription aux textos ne sont jamais partagés avec un tiers. Les détails sont sur notre page des conditions de messagerie à bookfront.ca/messaging. C'est conforme à la Loi canadienne anti-pourriel.",
    },
    {
      h: "Qui nous aide",
      p: "Hostinger héberge le site web. Supabase héberge la base de données. Google Sheets contient notre liste d'inscriptions. Resend envoie les courriels. Twilio envoie les textos. Stripe prend le paiement. Google Analytics mesure les visites, seulement si vous acceptez l'analyse. Le Meta Pixel mesure les visites provenant de nos publicités, seulement si vous acceptez les témoins marketing. Si un commerce ajoute la Réceptionniste IA personnalisée, Retell traite ces appels. Retell répond aussi aux appels au numéro de Bookfront, et Cal.com planifie les appels avec nous et les ajoute à notre calendrier. Ils traitent l'information seulement pour rendre le service. L'IA dit aux appelants qu'elle est automatisée. Des outils d'IA qui ne nous appartiennent pas peuvent rédiger les mots et la mise en page du site d'un commerce. Nous n'envoyons pas l'historique de navigation d'un visiteur à ces outils.",
    },
    {
      h: "Où vos renseignements sont conservés",
      p: "Aux États-Unis. Bookfront est une entreprise canadienne, mais les outils que nous utilisons conservent les renseignements sur des serveurs aux États-Unis : Hostinger héberge le site web (Massachusetts), Supabase héberge la base de données (Oregon), et Stripe, Resend, Twilio, Google, Meta, Retell et Cal.com sont des entreprises américaines. Sentry, aussi une entreprise américaine, reçoit des rapports d'erreur quand quelque chose brise sur le site et les conserve aux États-Unis; nous retirons les adresses courriel, les numéros de téléphone et le contenu des formulaires de ces rapports avant leur envoi. Pendant que vos renseignements s'y trouvent, les lois des États-Unis s'y appliquent, et les tribunaux et les autorités de ce pays pourraient y avoir accès. Nous en demeurons responsables selon les lois canadiennes sur la vie privée, peu importe où ils sont conservés. Questions : hello@bookfront.ca.",
    },
    {
      h: "Combien de temps",
      p: "Tant que l'abonnement du commerce est actif. Après l'annulation, nous supprimons ou rendons la liste de clients dans les 30 jours, sauf les dossiers à garder pour l'impôt ou un différend. Les appels avec notre équipe ou notre ligne IA peuvent être enregistrés, pour la qualité, la formation et comme trace de ce qui a été convenu. Nous gardons un enregistrement jusqu'à 2 ans après l'appel ou, pour un client, jusqu'à 2 ans après la fin de son abonnement, puis nous le supprimons. Vous pouvez demander que l'appel ne soit pas enregistré.",
    },
    {
      h: "Vos choix",
      p: "Vous pouvez demander à voir vos renseignements, les corriger ou retirer votre consentement. Certains renseignements sont nécessaires pour la réservation : les retirer peut fermer le service. Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650.",
    },
    {
      h: "Témoins",
      p: "Le site retient la langue choisie et, sur le formulaire, les réponses déjà saisies, dans la mémoire de votre appareil. Si vous choisissez « Tout accepter » sur la bannière, ou activez « Analyse » sous « Choisir », nous utilisons Google Analytics pour compter les visites et voir quelles pages et quels boutons servent. Il place des témoins et envoie à Google le type d'appareil, l'emplacement approximatif (ville) et les pages consultées, sans votre nom, votre courriel ni votre numéro de téléphone. Si vous choisissez « Tout accepter », ou activez « Publicités (Meta Pixel) » sous « Choisir », nous chargeons aussi le Meta Pixel. Il place des témoins et envoie à Meta les pages consultées et les étapes d'une commande (voir les prix, commencer une demande, aller payer et un paiement terminé avec le montant en dollars canadiens), sans votre nom, votre courriel ni votre numéro de téléphone. Si vous choisissez « Essentiels seulement », ni l'un ni l'autre n'est chargé. Pour changer votre choix, effacez les données de ce site dans votre navigateur. Une personne qui ne fait que regarder les pages n'est pas ajoutée à une liste.",
    },
  ],
  terms: [
    {
      h: "Le service",
      p: "Bookfront est un service de Tru Agentic AI Inc., une société canadienne constituée sous le régime fédéral (NE 759274830). Vous devez avoir 18 ans ou plus et commander pour une entreprise. Vous envoyez une courte demande. Nous bâtissons un site d'une page avec réservation en ligne pour votre commerce et nous l'hébergeons. Vous gardez votre nom, vos photos et votre liste de clients. Nous gardons le modèle et le logiciel.",
    },
    {
      h: "Nos fournisseurs",
      p: "Nous choisissons les fournisseurs d'hébergement, de réservation et de logiciels utilisés pour livrer votre site Web et votre système de réservation, sauf si vous demandez par écrit un fournisseur précis. Nous pouvons changer de fournisseur en tout temps, sans réduire ce que vous recevez.",
    },
    {
      h: "Comment le site est rédigé",
      p: "La plus grande partie de la première version, y compris les mots et la mise en page, est produite avec des outils d'IA qui n'appartiennent pas à Bookfront. Une personne relit la version avant la publication. Le résultat d'une IA peut être faux, incomplet ou périmé. Vous devez vérifier le nom du commerce, les prix, les heures, les photos et toute affirmation avant la publication, puis encore après. Nous ne promettons pas un site dessiné entièrement à la main, un rang précis dans les recherches, ni une version sans erreur.",
    },
    {
      h: "Prix, en dollars canadiens",
      p: `Nos prix en vigueur sont sur notre page Tarifs, bookfront.ca/pricing, en dollars canadiens, avant la TPS. Les prix qui s'appliquent à vous sont ceux affichés sur le formulaire d'inscription et au paiement le jour de votre commande, et sur votre reçu. Sans code, vous payez la mise en place unique et votre premier mois le jour de la commande, puis des frais mensuels à partir d'un mois plus tard. Il y a deux forfaits de site web : Site Web sur mesure, et Site Web sur mesure + réservation; un design animé est offert sur demande, avec des frais supplémentaires. Le forfait avec réservation comprend un membre d'équipe; chaque membre en plus comporte des frais uniques de mise en place et des frais mensuels. Commandée avec un site Bookfront, la mise en place de la Réceptionniste IA personnalisée fait partie d'un prix combiné plus bas et ses frais mensuels sont réduits; le prix combiné est affiché sur la page des prix et aucun rabais de groupe ne s'y ajoute. Un domaine .ca que nous enregistrons et gérons est enregistré au nom de votre entreprise, et si vous partez nous vous le transférons (des frais uniques de transfert s'appliquent pendant vos 12 premiers mois). Jusqu'au ${PROMO_END_TEXT.fr.full}, ou jusqu'à ce que les ${CHRISTMAS_CAP.toLocaleString("fr-CA")} premières entreprises aient profité de l'offre, deux codes du Nouvel An sont offerts : ${PROMO_CODES.monthly} donne ${PRICING.monthlyOffPercent} % de rabais sur la mise en place et vos ${PRICING.promoMonths} premiers paiements mensuels (paiement mensuel, annulez en tout temps), et ${PROMO_CODES.prepaid} (ou l'ancien code ${PROMO_CODES.legacyPrepaid}) donne ${PRICING.prepaidOffPercent} % de rabais sur la mise en place et ${CHRISTMAS_PREPAID_MONTHS} mois payés d'avance le jour de la commande; à partir du ${CHRISTMAS_PREPAID_MONTHS + 1}e mois, vous payez les prix mensuels réguliers, mois par mois. Les blocs de minutes et de textos, la livraison prioritaire et le domaine .ca géré ne sont pas réduits. Le modèle d'IA Premium et les agents sur mesure n'ont pas de prix affiché : communiquez avec nous pour un prix sur mesure. Les conditions complètes des codes sont à bookfront.ca/offer. Une recommandation confirmée, c'est-à-dire un autre commerce qui s'inscrit en vous nommant, retire encore ${PRICING.referralOffPercent} % de vos prix réduits du site web pendant ces mêmes ${CHRISTMAS_PREPAID_MONTHS} mois. Il n'y a aucune durée minimale : vous pouvez annuler en tout temps. Le renouvellement se fait au tarif alors en vigueur; nous vous avisons au moins 30 jours avant tout changement de prix, et vous pouvez annuler avant qu'il s'applique.`,
    },
    {
      h: "Le délai",
      p: `La livraison standard est de ${PRICING.standardDaysMin} à ${PRICING.standardDaysMax} jours ouvrables à partir du jour où Stripe confirme votre paiement et où nous avons vos services, votre équipe et vos heures, et elle est incluse. La Réceptionniste IA personnalisée prend les mêmes ${PRICING.standardDaysMin} à ${PRICING.standardDaysMax} jours ouvrables, comptés à partir du jour où vous nous avez donné tout ce qu'elle doit savoir (heures, services, prix et questions fréquentes). La livraison prioritaire vise ${PRICING.priorityDays} jours ouvrables selon le même calcul et comporte des frais uniques, en plus de la mise en place. Les jours ouvrables vont du lundi au vendredi, sauf les jours fériés canadiens. Les textos et la ligne téléphonique IA exigent d'abord que votre commerce soit vérifié par les opérateurs téléphoniques; nous nous occupons des formalités, et c'est habituellement prêt d'ici 4 semaines, sous réserve de leur approbation. Ce sont des objectifs de travail. Si nous en manquons un, le remède est de terminer le site; la politique de remboursement s'applique toujours.`,
    },
    {
      h: "Ce que le mois comprend",
      p: `Les deux forfaits de site web comprennent l'hébergement, les mises à jour de sécurité, les sauvegardes et une adresse gratuite sur bookfront.ca. Le Site Web sur mesure + réservation comprend aussi la réservation en ligne sans limite de rendez-vous, les rappels par courriel, un flux de calendrier, deux demandes de changement par mois, et ${SMS_ALLOWANCE.included} textos par mois pour votre commerce, plus ${SMS_ALLOWANCE.perMember} par membre d'équipe en plus. Les textos en plus coûtent ${fr$(SMS_ALLOWANCE.blockPrice)} par ${SMS_ALLOWANCE.blockSize}, ajoutés à votre prochaine facture par blocs de ${SMS_ALLOWANCE.blockSize}. Un texto compte jusqu'à ${SMS_ALLOWANCE.oneTextChars} caractères; nos messages tiennent toujours en un seul. Le Site Web sur mesure n'a pas de réservation en ligne et comprend 1 petite modification par mois. Une petite modification désigne une mise à jour rapide de texte, d'heures, de prix ou un remplacement de photo, prenant jusqu'à environ 15 minutes; les modifications inutilisées ne sont pas reportées au mois suivant, et les changements plus importants ou en plus sont facturés comme une demande de changement supplémentaire (${fr$(EXTRAS.extraRevision)} chacune). Votre site est bâti en une langue; un site bilingue ou multilingue est offert sur demande et sur devis avant le début des travaux. Vous pouvez brancher gratuitement un domaine que vous avez déjà, ou nous pouvons enregistrer et gérer pour vous un domaine .ca standard moyennant des frais mensuels. Les noms courts, à mots-clés ou autres noms de qualité supérieure peuvent coûter plus cher, et nous confirmons le prix avant l'achat. Un domaine que nous enregistrons est au nom de votre commerce et vous appartient si vous partez. Il comprend jusqu'à trois adresses courriel de votre choix sur ce domaine, transférées vers une boîte que vous avez déjà; une boîte courriel pour envoyer à partir de ces adresses est en supplément, sur devis. Les demandes de changement supplémentaires comportent des frais chacune. Une refonte est une nouvelle mise en place.`,
    },
    {
      h: "Paiement et annulation",
      p: `Vous payez par carte au moment de la commande, par Stripe; nous ne conservons pas les numéros de carte. Cocher la case au paiement signifie que vous acceptez ces conditions. Sans code, vous payez la mise en place unique et votre premier mois le jour de la commande; votre forfait mensuel est mis en place sur la même carte, et les frais mensuels suivants sont facturés un mois après votre commande, puis le même jour chaque mois. Avec ${PROMO_CODES.monthly}, vous payez ${PRICING.monthlyOffPercent} % de rabais sur la mise en place et votre premier mois le jour de la commande, puis ${PRICING.monthlyOffPercent} % par mois du 2e au ${PRICING.promoMonths}e mois, et le tarif régulier à partir du ${PRICING.promoMonths + 1}e mois. Avec ${PROMO_CODES.prepaid} (ou l'ancien code ${PROMO_CODES.legacyPrepaid}), vous payez ${PRICING.prepaidOffPercent} % de rabais sur la mise en place et ${CHRISTMAS_PREPAID_MONTHS} mois le jour de la commande, et les frais mensuels réguliers sont facturés pour la première fois ${CHRISTMAS_PREPAID_MONTHS} mois après votre commande. Il n'y a pas de durée minimale. Annulez dans les ${CANCEL.days} jours suivant votre commande et nous remboursons 100 % de ce que vous avez payé, mise en place comprise, moins l'usage au-delà de ${CANCEL.freeMinutes} minutes d'appels IA ou de ${CANCEL.freeTexts} textos. Après ${CANCEL.days} jours, vous pouvez annuler en tout temps en écrivant à hello@bookfront.ca : nous vous facturons jusqu'au jour de l'annulation et nous remboursons la partie inutilisée de tout ce que vous avez payé d'avance, y compris une année payée avec un code annuel; sur un forfait mensuel il n'y a aucun solde prépayé; les frais de mise en place sont conservés. Stripe vous envoie vos reçus et factures par courriel. La politique complète est à bookfront.ca/refund.`,
    },
    {
      h: "Vos responsabilités",
      p: "Les prix, les heures, les photos et les affirmations du site sont les vôtres, y compris un texte rédigé par un outil d'IA. Vous les vérifiez avant la publication. Vous confirmez que les personnes à qui nous écrivons au sujet de leur propre rendez-vous ont donné un numéro pour ça. Vous ne nous demanderez pas de conserver des renseignements de santé.",
    },
    {
      h: "Notre mention, et la présentation de notre travail",
      p: "Votre site web porte un petit lien « Site web par Bookfront » au bas de la page. Nous pouvons montrer le nom de votre entreprise, votre logo et des images du site que nous avons bâti pour vous comme exemple de notre travail, sur bookfront.ca, dans nos publicités et sur les réseaux sociaux. Nous ne partageons jamais les renseignements de vos clients, vos ventes ni vos chiffres de réservation, et nous ne publions aucune citation de vous sans votre accord écrit. Vous pouvez refuser l'un ou l'autre en tout temps, sans frais : écrivez à hello@bookfront.ca et nous retirons la mention, ou cessons de montrer votre site dans du nouveau matériel, dans les 10 jours ouvrables.",
    },
    {
      h: "Le contenu que vous nous donnez",
      p: "Vous confirmez avoir le droit d'utiliser les photos, logos, noms et textes que vous nous donnez, et vous nous permettez de les utiliser pour bâtir, héberger et montrer votre site web. Ils restent à vous.",
    },
    {
      h: "Droit d'auteur",
      p: "Si vous croyez qu'un contenu sur un site que nous hébergeons porte atteinte à votre droit d'auteur, écrivez à hello@bookfront.ca. Nous transmettons les avis comme l'exige la Loi sur le droit d'auteur du Canada.",
    },
    {
      h: "Traitement des données",
      p: "Pour le site de réservation d'un commerce, nous traitons les renseignements de réservation de ses clients au nom du commerce, seulement pour faire fonctionner le service, et nous les supprimons dans les 60 jours suivant l'annulation du commerce, sauf si la loi nous oblige à les conserver.",
    },
    {
      h: "Si un paiement échoue",
      p: "Si un paiement mensuel échoue, la carte est essayée de nouveau et nous vous écrivons. S'il reste impayé après 14 jours, nous pouvons suspendre votre site web ou votre ligne IA jusqu'au paiement. Nous conservons votre site et vos renseignements au moins 30 jours après la suspension; rien n'est perdu si vous payez dans ce délai.",
    },
    {
      h: "Modifications de ces conditions",
      p: "Nous pouvons mettre à jour ces conditions. Si un changement touche ce que vous payez ou ce que vous recevez, nous vous écrivons au moins 30 jours avant qu'il s'applique, et vous pouvez annuler avant. La date de la version en vigueur est en haut de cette page.",
    },
    {
      h: "L'assistant téléphonique",
      p: `La Réceptionniste IA personnalisée est offerte avec un site Bookfront ou seule, sans durée minimale. Les appelants entendent qu'ils parlent à une assistante automatisée. Nous installons un numéro sans frais pour votre Réceptionniste IA personnalisée et nous le payons. Le forfait mensuel comprend ${AI.baseMinutes} minutes d'appels par mois avec le modèle Standard (plus ${AI.bonusMinutes} minutes en prime chaque mois — ${AI.christmasMinutes} en tout — avec un code promo). Une minute, c'est le temps où l'IA est au téléphone avec un appelant; les minutes inutilisées ne sont pas reportées. Nous vous écrivons quand vous atteignez 80 % de vos minutes. Au-delà de vos minutes incluses, vous pouvez prendre un bloc de ${AI.extraPackMinutes} minutes pour ${fr$(AI.extraPackPrice)}, afin que vos appels soient toujours pris; dites-le-nous à l'avance si vous préférez que la ligne s'arrête à la limite. Les blocs ne sont jamais réduits. Le modèle d'IA Premium et les agents sur mesure n'ont pas de prix affiché : communiquez avec nous pour un prix sur mesure. Les configurations sur mesure sont sur devis. Nous pouvons passer à un modèle plus récent de qualité égale ou supérieure. Elle peut tomber en panne, et un appel manqué n'est pas une garantie de rendez-vous.`,
    },
    {
      h: "Textos",
      p: "Bookfront (Tru Agentic AI Inc.) écrit par texto aux personnes qui s'inscrivent chez nous, à partir du (855) 772-2650, seulement si elles cochent la case facultative des textos du formulaire d'inscription, au sujet de cette inscription : demande reçue, renseignements manquants et mise en ligne. Ce numéro envoie seulement les textos de compte de Bookfront. Les textos de réservation destinés aux clients d'un commerce viennent d'un autre numéro de réservation de Bookfront, seulement aux personnes qui cochent la case facultative de la page de réservation Bookfront de ce commerce, et chacun commence par « Bookfront for » suivi du nom du commerce. La fréquence varie. Des frais de messagerie et de données peuvent s'appliquer. Répondez STOP en tout temps pour annuler, START pour vous réinscrire, ou HELP pour de l'aide; vous pouvez aussi écrire à hello@bookfront.ca ou appeler le (855) 772-2650. Les opérateurs ne sont pas responsables des messages retardés ou non livrés. Voir notre politique de confidentialité et bookfront.ca/messaging.",
    },
    {
      h: "Textos de réservation de votre commerce",
      p: "Quand la réservation en ligne ou les réservations par téléphone avec textos de confirmation de la Réceptionniste IA personnalisée sont en place, les textos de réservation de vos clients dépendent de la façon dont ils réservent. Une personne qui réserve sur votre page de réservation Bookfront reçoit des textos seulement si elle coche la case facultative, décochée par défaut; ces textos viennent du numéro de réservation de Bookfront et chacun commence par « Bookfront for » suivi du nom de votre commerce. Une personne qui appelle votre Réceptionniste IA personnalisée et réserve accepte que votre commerce lui envoie par texto une confirmation et des rappels pour ce rendez-vous, du numéro de votre commerce. Tous ces textos portent seulement sur le rendez-vous, jamais sur du marketing. Chacun peut les arrêter en tout temps en répondant STOP, ou en écrivant à votre commerce ou à hello@bookfront.ca.",
    },
    {
      h: "Responsabilité et droit",
      p: "Nous ne sommes pas responsables du profit perdu, des rendez-vous perdus ou d'un dommage indirect. Si nous sommes responsables, le plafond est les frais payés le mois précédant la réclamation. Les lois du Canada et de la province où Tru Agentic AI Inc. a son siège social s'appliquent, et les tribunaux de cette province entendent les différends. Questions : hello@bookfront.ca ou (855) 772-2650.",
    },
  ],
};

const es: LegalDocCopy = {
  privacyTitle: "Privacidad",
  termsTitle: "Condiciones",
  updated: "Actualizado el 5 de diciembre de 2026",
  back: "Volver a Bookfront",
  offerTitle: "Condiciones de la oferta de Año Nuevo",
  offer: [
    {
      h: "La oferta",
      p: `Ofrecemos dos códigos de Año Nuevo: ${PROMO_CODES.monthly} da ${PRICING.monthlyOffPercent}% de descuento en la configuración y sus primeros ${PRICING.promoMonths} pagos mensuales (cobro mensual, cancele cuando quiera — sin pago anual por adelantado), y ${PROMO_CODES.prepaid} (el código anterior ${PROMO_CODES.legacyPrepaid} también funciona) da ${PRICING.prepaidOffPercent}% de descuento en la configuración y ${CHRISTMAS_PREPAID_MONTHS} meses pagados por adelantado el día del pedido. En la Recepcionista IA personalizada, cualquiera de los dos códigos agrega además ${AI.bonusMinutes} minutos de llamadas de regalo cada mes (${AI.christmasMinutes} en total en lugar de ${AI.baseMinutes}). Desde el mes ${CHRISTMAS_PREPAID_MONTHS + 1} paga las mensualidades regulares que aparecen en nuestra página de Precios, mes a mes, salvo que renueve el año siguiente por adelantado: cada año pagado por adelantado después del primero tiene ${RENEWAL.offPercent}% de descuento sobre las mensualidades regulares (excepto los paquetes de minutos y de mensajes), un año a la vez. Se lo recordamos antes de que termine su primer año.`,
    },
    {
      h: "Cómo usarla",
      p: `En el paso de pago del formulario de pedido, escriba ${PROMO_CODES.monthly} o ${PROMO_CODES.prepaid} (o toque cualquiera de los códigos en Códigos disponibles). El resumen se actualiza al instante para mostrar si su pedido es mensual (${PROMO_CODES.monthly}) o de año prepagado (${PROMO_CODES.prepaid}), cuánto paga hoy y su mensualidad regular desde el mes ${CHRISTMAS_PREPAID_MONTHS + 1}. No se puede agregar un código a un pedido ya pagado.`,
    },
    {
      h: "Quién puede usarla, y hasta cuándo",
      p: `Clientes nuevos de Bookfront, una vez por negocio. La oferta es para los primeros ${CHRISTMAS_CAP.toLocaleString("en-CA")} negocios que se inscriban con el código, o hasta el ${PROMO_END_TEXT.es.full} a las 11:59 pm, hora de la Montaña, lo que ocurra primero. Después, los clientes nuevos pagan los precios regulares.`,
    },
    {
      h: "Qué cubre",
      p: "Cubre: la configuración del sitio web, la mensualidad del sitio, los miembros extra del equipo, la configuración y la mensualidad de la Recepcionista IA personalizada, y las reservas por teléfono con confirmación por mensaje. No cubre: la entrega prioritaria, el dominio .ca administrado, los paquetes de minutos y de mensajes, el modelo de IA Premium, los agentes a medida y el diseño animado (cada uno se cotiza aparte), las solicitudes de cambio extra, el diseño de logotipo a medida, la gestión de anuncios, nada que cotizamos aparte, ni el GST.",
    },
    {
      h: "Otras condiciones",
      p: `El código no se puede combinar con otro código. Un descuento por recomendación que confirmemos se aplica además, como describen nuestras Condiciones. La oferta no tiene valor en efectivo y no se puede transferir. Si cancela un año pagado por adelantado, se devuelve por completo dentro de los primeros ${CANCEL.days} días; después, devolvemos el tiempo prepagado sin usar y conservamos la configuración, como describe nuestra política de devoluciones. Si vuelve a inscribirse más adelante, se aplican los precios de ese momento. Podemos terminar o cambiar la oferta para inscripciones nuevas; un pedido ya pagado conserva la oferta con la que se compró.`,
    },
    {
      h: "Quiénes somos",
      p: `Bookfront es un servicio de ${PRICING.legalName} Estas condiciones son parte de nuestras Condiciones. Nada aquí limita los derechos que le da la ley de protección al consumidor. Preguntas: ${PRICING.email} o ${PRICING.phoneDisplay}.`,
    },
  ],
  refundTitle: "Política de devoluciones",
  refund: [
    {
      h: `Cancelación sin preguntas en ${CANCEL.days} días`,
      p: `¿Cambió de idea? Escriba a ${PRICING.email} o llame al ${PRICING.phoneDisplay} dentro de los ${CANCEL.days} días de su pedido y le devolvemos el 100% de lo que pagó: la configuración, su primer mes o su año pagado por adelantado, la entrega prioritaria y los extras. No tiene que dar una razón. Solo nos quedamos con el uso por encima de lo gratuito, si lo hubo: minutos de llamadas de la Recepcionista IA personalizada por encima de ${CANCEL.freeMinutes}, o mensajes de texto por encima de ${CANCEL.freeTexts}. Su plan se cancela y no se cobra nada más.`,
    },
    {
      h: "Lo que no se devuelve",
      p: `Pasados los ${CANCEL.days} días, la configuración no se devuelve: paga la creación y la puesta en marcha de su sitio o de su línea de IA. La entrega prioritaria no se devuelve una vez que empezamos ese trabajo. Los minutos y mensajes extra ya usados, y las solicitudes de cambio extra ya hechas, no se devuelven.`,
    },
    {
      h: `Después de ${CANCEL.days} días: cancele cuando quiera`,
      p: "No hay contrato ni permanencia. Cancele cuando quiera por correo o por teléfono. Le cobramos hasta el día en que cancela y le devolvemos la parte sin usar de lo que pagó por adelantado, incluido un año pagado con un código anual (en un año prepagado, se devuelven los meses sin usar). La configuración se conserva. No se cobra nada más después del día de la cancelación, y su servicio se detiene ese día.",
    },
    {
      h: "Cómo pedirla, y cuándo la recibe",
      p: `Escriba a ${PRICING.email} desde el correo con el que se inscribió, o llame al ${PRICING.phoneDisplay}. Respondemos en 2 días hábiles. La devolución vuelve a la tarjeta con la que pagó, por Stripe, y normalmente aparece en 5 a 10 días hábiles. Su sitio o línea de IA se desactiva cuando se hace la devolución.`,
    },
    {
      h: "Su dominio",
      p: `Un dominio .ca que registramos para usted queda registrado a nombre de su negocio. Es suyo; nosotros lo atendemos (registro, renovación, DNS y certificado de seguridad) mientras es cliente. Si cancela o recibe una devolución, se lo traspasamos a usted o a su nuevo proveedor cuando lo pida. El traspaso es gratis después de 12 meses como cliente de pago; antes de eso, un cargo único de traspaso de ${money(EXTRAS.domainReleaseFee)} cubre el registro que pagamos. Un dominio que ya era suyo y que conectamos siempre es suyo, sin cargo.`,
    },
    {
      h: "Si no podemos cumplir",
      p: "Si no podemos entregar lo que pidió, le devolvemos lo que pagó por ello, incluidos los cargos únicos.",
    },
    {
      h: "Quiénes somos",
      p: "Bookfront es un servicio de Tru Agentic AI Inc. Esta política forma parte de nuestras Condiciones. Nada aquí limita los derechos que le da la ley de protección al consumidor. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
  privacy: [
    {
      h: "Quiénes somos",
      p: privacyWhoWeAre("es"),
    },
    {
      h: "Qué recogemos",
      p: "Del dueño: nombre, correo, teléfono, ciudad, nombre del negocio, dirección del negocio y número de impuestos si se dan, cualquier mensaje enviado con el pedido, servicios, precios, nombres del equipo y horarios. De quien reserva: nombre, teléfono, correo y la hora de la cita. De quien nos llama o reserva una llamada con nosotros: nombre, correo, número de teléfono, la hora de la llamada, y la grabación y transcripción de una llamada atendida por nuestra IA. No pedimos notas de salud. No guardamos números de tarjeta. Stripe procesa el pago.",
    },
    {
      h: "Para qué",
      p: "Para armar el sitio, tomar citas, enviar la confirmación y los recordatorios que la persona pidió al reservar, cobrar lo que dicen las condiciones y contestar el soporte. No vendemos información personal.",
    },
    {
      h: "Mensajes y correo",
      p: "Los textos de Bookfront vienen de Bookfront (Tru Agentic AI Inc.) desde el (855) 772-2650. Van solo a quienes se inscriben con nosotros y marcan la casilla opcional de textos del formulario de inscripción; inscribirse no lo exige. Son mensajes de servicio sobre esa inscripción: solicitud recibida, datos pendientes y puesta en línea. Quienes reservan una llamada con nosotros en bookfront.ca/demo-shop y marcan la casilla de textos reciben una confirmación y recordatorios sobre esa llamada. Este número envía solo los textos de cuenta de Bookfront. Los textos de reserva para los clientes de un negocio vienen de otro número de reservas de Bookfront, solo a quienes marcan la casilla opcional de la página de reservas de Bookfront de ese negocio, y cada uno empieza con «Bookfront for» y el nombre del negocio. Responda STOP para parar en cualquier momento, HELP para ayuda, o START para volver a inscribirse. La frecuencia varía y pueden aplicar tarifas de mensajes y datos. Ninguna información móvil se comparte con terceros ni afiliados con fines de marketing o promoción, y los datos y el consentimiento de inscripción a textos nunca se comparten con terceros. Los detalles están en nuestra página de términos de mensajería en bookfront.ca/messaging. Esto sigue la ley canadiense contra el spam.",
    },
    {
      h: "Quién nos ayuda",
      p: "Hostinger aloja el sitio web. Supabase aloja la base de datos. Google Sheets guarda nuestra lista de inscripciones. Resend envía el correo. Twilio envía los textos. Stripe cobra. Google Analytics mide las visitas, solo si acepta el análisis. El Meta Pixel mide las visitas que vienen de nuestros anuncios, solo si acepta las cookies de marketing. Si un negocio suma la Recepcionista IA personalizada, Retell atiende esas llamadas. Retell también atiende las llamadas al número de Bookfront, y Cal.com programa las llamadas con nosotros y las añade a nuestro calendario. Tratan la información solo para prestar el servicio. La IA dice que es automatizada. Herramientas de IA que no son nuestras pueden redactar las palabras y el diseño del sitio de un negocio. No enviamos el historial de navegación de un visitante a esas herramientas.",
    },
    {
      h: "Dónde se guarda su información",
      p: "En Estados Unidos. Bookfront es una empresa canadiense, pero las herramientas que usamos guardan la información en servidores en Estados Unidos: Hostinger aloja el sitio web (Massachusetts), Supabase aloja la base de datos (Oregón), y Stripe, Resend, Twilio, Google, Meta, Retell y Cal.com son empresas de Estados Unidos. Sentry, también una empresa de Estados Unidos, recibe informes de errores cuando algo falla en el sitio y los guarda en Estados Unidos; quitamos las direcciones de correo, los números de teléfono y el contenido de los formularios de esos informes antes de enviarlos. Mientras su información está allí, se le aplican las leyes de Estados Unidos, y los tribunales y las autoridades de ese país podrían verla. Seguimos siendo responsables de ella según las leyes canadienses de privacidad, sin importar dónde se guarde. Preguntas: hello@bookfront.ca.",
    },
    {
      h: "Cuánto tiempo",
      p: "Mientras la suscripción del negocio está activa. Después de cancelar, borramos o devolvemos la lista de clientes en 30 días, salvo lo que haya que guardar por impuestos o por un reclamo. Las llamadas con nuestro equipo o nuestra línea de IA pueden grabarse, para calidad, capacitación y como registro de lo acordado. Guardamos una grabación hasta 2 años después de la llamada o, para un cliente, hasta 2 años después del fin de su suscripción, y luego la borramos. Puede pedir que no se grabe la llamada.",
    },
    {
      h: "Sus opciones",
      p: "Puede pedir ver su información, corregirla o retirar el consentimiento. Algunos datos hacen falta para las reservas, así que retirarlos puede cerrar el servicio. Escriba a hello@bookfront.ca o llame al (855) 772-2650.",
    },
    {
      h: "Cookies",
      p: "El sitio recuerda el idioma que eligió y, en el formulario, las respuestas que ya escribió, en la memoria de su aparato. Si elige «Aceptar todo» en el aviso, o activa «Análisis» en «Elegir», usamos Google Analytics para contar las visitas y ver qué páginas y botones se usan. Coloca cookies y envía a Google el tipo de aparato, la ubicación aproximada (ciudad) y las páginas que ve, sin su nombre, correo ni teléfono. Si elige «Aceptar todo», o activa «Anuncios (Meta Pixel)» en «Elegir», también cargamos el Meta Pixel. Coloca cookies y envía a Meta las páginas que ve y los pasos de un pedido (ver precios, empezar una solicitud, ir a pagar y un pago completado con el importe en dólares canadienses), sin su nombre, correo ni teléfono. Si elige «Solo esenciales», no se carga ninguno. Para cambiar su elección, borre los datos de este sitio en su navegador. Una persona que solo mira las páginas no se agrega a una lista.",
    },
  ],
  terms: [
    {
      h: "El servicio",
      p: "Bookfront es un servicio de Tru Agentic AI Inc., una sociedad canadiense constituida a nivel federal (BN 759274830). Debe tener 18 años o más y hacer el pedido para un negocio. Usted manda un pedido corto. Nosotros armamos un sitio de una página con reservas en línea para su negocio y lo alojamos. Usted se queda con su nombre, sus fotos y su lista de clientes. Nosotros nos quedamos con la plantilla y el software.",
    },
    {
      h: "Proveedores que usamos",
      p: "Nosotros elegimos los proveedores de alojamiento, reservas y software que se usan para entregar su sitio web y su sistema de reservas, salvo que usted pida por escrito un proveedor concreto. Podemos cambiar de proveedor en cualquier momento sin reducir lo que usted recibe.",
    },
    {
      h: "Cómo se redacta el sitio",
      p: "La mayor parte del primer borrador, incluidas las palabras y el diseño, se produce con herramientas de IA que no son de Bookfront. Una persona revisa el borrador antes de publicarlo. El resultado de una IA puede estar mal, incompleto o desactualizado. Usted debe revisar el nombre del negocio, los precios, los horarios, las fotos y cualquier afirmación antes de que publiquemos, y otra vez después. No prometemos un sitio diseñado por completo a mano, un puesto concreto en las búsquedas, ni un borrador sin errores.",
    },
    {
      h: "Precio, en dólares canadienses",
      p: `Nuestros precios vigentes están en nuestra página de Precios, bookfront.ca/pricing, en dólares canadienses, antes del GST. Los precios que se le aplican son los que aparecen en el formulario de inscripción y al pagar el día de su pedido, y en su recibo. Sin código, paga la configuración única y su primer mes el día del pedido, y luego una mensualidad desde un mes después. Hay dos planes de sitio web: Sitio web a medida, y Sitio web a medida + reservas; el diseño animado está disponible a pedido, con cargos adicionales. El plan con reservas incluye un miembro del equipo; cada miembro extra tiene un cargo único de configuración y una mensualidad. Pedida junto con un sitio de Bookfront, la configuración de la Recepcionista IA personalizada forma parte de un precio combinado más bajo y su mensualidad es más baja; el precio combinado se muestra en la página de precios y ningún descuento por paquete se suma. Un dominio .ca que registramos y administramos queda registrado a nombre de su negocio, y si se va se lo traspasamos (un cargo único de traspaso se aplica durante sus primeros 12 meses). Hasta el ${PROMO_END_TEXT.es.full}, o hasta que los primeros ${CHRISTMAS_CAP.toLocaleString("en-CA")} negocios usen la oferta, hay dos códigos de Año Nuevo: ${PROMO_CODES.monthly} da ${PRICING.monthlyOffPercent}% de descuento en la configuración y sus primeros ${PRICING.promoMonths} pagos mensuales (pago mensual, cancele cuando quiera), y ${PROMO_CODES.prepaid} (o el código anterior ${PROMO_CODES.legacyPrepaid}) da ${PRICING.prepaidOffPercent}% de descuento en la configuración y ${CHRISTMAS_PREPAID_MONTHS} meses pagados por adelantado el día del pedido; desde el mes ${CHRISTMAS_PREPAID_MONTHS + 1} paga las mensualidades regulares, mes a mes. Los paquetes de minutos y de mensajes, la entrega prioritaria y el dominio .ca administrado no tienen descuento. El modelo de IA Premium y los agentes a medida no tienen precio publicado: contáctenos para un precio a medida. Las condiciones completas de los códigos están en bookfront.ca/offer. Una recomendación confirmada, es decir otro negocio que se inscribe y le nombra, descuenta otro ${PRICING.referralOffPercent}% de sus precios con descuento del sitio web durante esos mismos ${CHRISTMAS_PREPAID_MONTHS} meses. No hay plazo mínimo: puede cancelar cuando quiera. La renovación es al precio vigente; le avisamos al menos 30 días antes de cualquier cambio de precio, y puede cancelar antes de que se aplique.`,
    },
    {
      h: "El plazo",
      p: `La entrega estándar es de ${PRICING.standardDaysMin} a ${PRICING.standardDaysMax} días hábiles desde que Stripe confirma su pago y tenemos sus servicios, equipo y horarios, y está incluida. La Recepcionista IA personalizada toma los mismos ${PRICING.standardDaysMin} a ${PRICING.standardDaysMax} días hábiles, contados desde el día en que nos da todo lo que debe saber (horarios, servicios, precios y preguntas frecuentes). La entrega prioritaria apunta a ${PRICING.priorityDays} días hábiles con el mismo cálculo y tiene un cargo único, además de la configuración. Los días hábiles son de lunes a viernes, sin contar los feriados canadienses. Los mensajes de texto y la línea telefónica con IA requieren primero que las compañías telefónicas verifiquen su negocio; nosotros hacemos el trámite y suele estar listo en un plazo de 4 semanas, sujeto a su aprobación. Son metas de trabajo. Si no cumplimos una, el remedio es terminar el sitio; la política de devoluciones sigue vigente.`,
    },
    {
      h: "Qué incluye el mes",
      p: `Los dos planes de sitio web incluyen el alojamiento, las actualizaciones de seguridad, las copias de respaldo y una dirección gratis en bookfront.ca. El Sitio web a medida + reservas incluye además reservas en línea sin límite de citas, recordatorios por correo, un calendario sincronizado, dos solicitudes de cambio al mes, y ${SMS_ALLOWANCE.included} mensajes de texto al mes para su negocio, más ${SMS_ALLOWANCE.perMember} por cada miembro extra del equipo. Los mensajes extra cuestan ${money(SMS_ALLOWANCE.blockPrice)} por ${SMS_ALLOWANCE.blockSize}, sumados a su próxima factura en bloques de ${SMS_ALLOWANCE.blockSize}. Un mensaje tiene hasta ${SMS_ALLOWANCE.oneTextChars} caracteres; nuestros mensajes siempre caben en uno. El Sitio web a medida no tiene reservas en línea e incluye 1 cambio pequeño al mes. Un cambio pequeño es una actualización rápida de texto, horarios, precios o un cambio de foto, que toma hasta unos 15 minutos; los cambios sin usar no se acumulan para el mes siguiente, y los cambios más grandes o adicionales se cobran como una solicitud de cambio extra (${money(EXTRAS.extraRevision)} cada una). Su sitio se hace en un idioma; un sitio bilingüe o multilingüe está disponible a pedido y se cotiza antes de empezar. Puede conectar gratis un dominio que ya tenga, o podemos registrar y administrar un dominio .ca estándar por una mensualidad. Los nombres cortos, con palabras clave u otros nombres premium pueden costar más, y confirmamos el precio antes de comprar. Un dominio que registramos queda a nombre de su negocio y sigue siendo suyo si se va. Incluye hasta tres direcciones de correo a su elección en ese dominio, reenviadas a un buzón que ya tenga; un buzón para enviar desde esas direcciones es aparte y se cotiza. Las solicitudes de cambio extra tienen un cargo cada una. Un rediseño es una configuración nueva.`,
    },
    {
      h: "Pago y cancelación",
      p: `Paga con tarjeta al hacer el pedido, a través de Stripe; no guardamos números de tarjeta. Marcar la casilla al pagar significa que acepta estas Condiciones. Sin código, paga la configuración única y su primer mes el día del pedido; su plan mensual queda en la misma tarjeta, y la siguiente mensualidad se cobra un mes después de su pedido, y luego el mismo día cada mes. Con ${PROMO_CODES.monthly}, paga ${PRICING.monthlyOffPercent}% de descuento en la configuración y su primer mes el día del pedido, luego ${PRICING.monthlyOffPercent}% mensual de los meses 2 a ${PRICING.promoMonths}, y la mensualidad regular desde el mes ${PRICING.promoMonths + 1}. Con ${PROMO_CODES.prepaid} (o el código anterior ${PROMO_CODES.legacyPrepaid}), paga ${PRICING.prepaidOffPercent}% de descuento en la configuración y ${CHRISTMAS_PREPAID_MONTHS} meses el día del pedido, y la mensualidad regular se cobra por primera vez ${CHRISTMAS_PREPAID_MONTHS} meses después de su pedido. No hay plazo mínimo. Cancele dentro de los ${CANCEL.days} días de su pedido y le devolvemos el 100% de lo que pagó, configuración incluida, menos el uso por encima de ${CANCEL.freeMinutes} minutos de llamadas de IA o ${CANCEL.freeTexts} mensajes de texto. Después de ${CANCEL.days} días puede cancelar cuando quiera escribiendo a hello@bookfront.ca: le cobramos hasta el día en que cancela y le devolvemos la parte sin usar de lo que pagó por adelantado, incluido un año pagado con un código anual; en un plan mensual no hay saldo prepagado; la configuración se conserva. Stripe le envía sus recibos y facturas por correo. La política completa está en bookfront.ca/refund.`,
    },
    {
      h: "Sus responsabilidades",
      p: "Los precios, los horarios, las fotos y lo que dice el sitio son suyos, incluido un texto que redactó una herramienta de IA. Usted los revisa antes de que publiquemos. Usted confirma que las personas a las que escribimos por su propia cita dieron un número para eso. No nos pedirá guardar información de salud.",
    },
    {
      h: "Nuestro crédito, y mostrar nuestro trabajo",
      p: "Su sitio web lleva un pequeño enlace «Sitio web por Bookfront» al pie de la página. Podemos mostrar el nombre de su negocio, su logotipo e imágenes del sitio que le construimos como ejemplo de nuestro trabajo, en bookfront.ca, en nuestra publicidad y en redes sociales. Nunca compartimos la información de sus clientes, sus ventas ni sus cifras de reservas, y no publicamos una cita suya sin su acuerdo por escrito. Puede negarse a cualquiera de los dos en cualquier momento, sin costo: escriba a hello@bookfront.ca y quitamos el crédito, o dejamos de mostrar su sitio en material nuevo, en 10 días hábiles.",
    },
    {
      h: "El contenido que nos da",
      p: "Usted confirma que tiene derecho a usar las fotos, logotipos, nombres y textos que nos da, y nos permite usarlos para construir, alojar y mostrar su sitio web. Siguen siendo suyos.",
    },
    {
      h: "Derechos de autor",
      p: "Si cree que un contenido en un sitio que alojamos infringe sus derechos de autor, escriba a hello@bookfront.ca. Reenviamos los avisos como exige la Ley de Derechos de Autor de Canadá.",
    },
    {
      h: "Tratamiento de datos",
      p: "Para el sitio de reservas de un negocio, tratamos los datos de reserva de sus clientes en nombre del negocio, solo para operar el servicio, y los borramos dentro de los 60 días posteriores a la cancelación del negocio, salvo que la ley nos exija conservarlos.",
    },
    {
      h: "Si un pago falla",
      p: "Si un pago mensual falla, se intenta de nuevo con la tarjeta y le escribimos. Si sigue sin pagarse después de 14 días, podemos pausar su sitio web o su línea de IA hasta que se pague. Guardamos su sitio y su información al menos 30 días después de la pausa, así que no se pierde nada si paga en ese plazo.",
    },
    {
      h: "Cambios a estas condiciones",
      p: "Podemos actualizar estas condiciones. Si un cambio afecta lo que paga o lo que recibe, le escribimos al menos 30 días antes de que se aplique, y puede cancelar antes. La fecha de la versión vigente está arriba en esta página.",
    },
    {
      h: "La asistente de teléfono",
      p: `La Recepcionista IA personalizada está disponible con un sitio de Bookfront o sola, sin plazo mínimo. Quien llama escucha que habla con una asistente automatizada. Configuramos un número gratuito (toll-free) para su Recepcionista IA personalizada y lo pagamos nosotros. El plan mensual incluye ${AI.baseMinutes} minutos de llamadas al mes con el modelo Estándar (más ${AI.bonusMinutes} minutos de regalo cada mes — ${AI.christmasMinutes} en total — al pedir con un código promocional). Un minuto es el tiempo en que la IA está al teléfono con alguien; los minutos sin usar no se acumulan. Le escribimos al llegar al 80% de sus minutos. Pasados sus minutos incluidos, puede tomar un paquete de ${AI.extraPackMinutes} minutos por ${money(AI.extraPackPrice)}, para que sus llamadas se sigan contestando; avísenos antes si prefiere que la línea se detenga al llegar al límite. Los paquetes nunca tienen descuento. El modelo de IA Premium y los agentes a medida no tienen precio publicado: contáctenos para un precio a medida. Las configuraciones a medida se cotizan. Podemos pasarle a un modelo más nuevo de calidad igual o mejor. Puede fallar, y una llamada perdida no es una garantía de cita.`,
    },
    {
      h: "Mensajes de texto",
      p: "Bookfront (Tru Agentic AI Inc.) envía textos desde el (855) 772-2650 a quienes se inscriben con nosotros, solo si marcan la casilla opcional de textos del formulario de inscripción, sobre esa inscripción: solicitud recibida, datos pendientes y puesta en línea. Este número envía solo los textos de cuenta de Bookfront. Los textos de reserva para los clientes de un negocio vienen de otro número de reservas de Bookfront, solo a quienes marcan la casilla opcional de la página de reservas de Bookfront de ese negocio, y cada uno empieza con «Bookfront for» y el nombre del negocio. La frecuencia varía. Pueden aplicar tarifas de mensajes y datos. Responda STOP en cualquier momento para cancelar, START para volver a inscribirse, o HELP para ayuda; también puede escribir a hello@bookfront.ca o llamar al (855) 772-2650. Los operadores no son responsables de mensajes demorados o no entregados. Vea nuestra política de privacidad y bookfront.ca/messaging.",
    },
    {
      h: "Mensajes de reserva de su negocio",
      p: "Cuando están configuradas las reservas en línea o las reservas por teléfono con confirmación por mensaje de la Recepcionista IA personalizada, los mensajes de reserva de sus clientes dependen de cómo reservan. Quien reserva en la página de reservas de Bookfront de su negocio recibe mensajes solo si marca la casilla opcional, sin marcar por defecto; esos mensajes vienen del número de reservas de Bookfront y cada uno empieza con «Bookfront for» y el nombre de su negocio. Quien llama a su Recepcionista IA personalizada y reserva acepta que su negocio le envíe por mensaje una confirmación y recordatorios de esa cita, desde el número de su negocio. Todos estos mensajes son solo sobre la cita, nunca de publicidad. Cualquiera puede detenerlos en cualquier momento respondiendo STOP, o escribiendo a su negocio o a hello@bookfront.ca.",
    },
    {
      h: "Responsabilidad y ley",
      p: "No respondemos por lucro perdido, citas perdidas o daño indirecto. Si respondemos, el tope es lo que nos pagó el mes anterior al reclamo. Rigen las leyes de Canadá y de la provincia donde Tru Agentic AI Inc. tiene su domicilio social, y los tribunales de esa provincia ven los conflictos. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
};

export const legalCopy: Record<Locale, LegalDocCopy> = { en, fr, es };
