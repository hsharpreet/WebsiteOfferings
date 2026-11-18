import type { Locale } from "@/lib/i18n/types";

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
  updated: "Updated 18 November 2026",
  back: "Back to Bookfront",
  offerTitle: "Christmas offer terms",
  offer: [
    {
      h: "The offer",
      p: "The code CHRISTMAS takes 60% off your first-month fee and any other one-time fees in your order, and 60% off each monthly fee for your first 12 months (the month paid with the first-month fee is month 1). From month 13 you pay the regular monthly prices shown on our Pricing page.",
    },
    {
      h: "How to use it",
      p: "Type the code in the Code field on the sign-up form, on the last step before you pay. The lower prices then show on the form and at checkout. The code cannot be added to an order after it has been paid.",
    },
    {
      h: "Who can use it, and until when",
      p: "New Bookfront customers, once per business. The offer is for the first 1,000 businesses that sign up with the code, or until 31 December 2026 at 11:59 pm Mountain Time, whichever comes first. After that, new customers pay the regular prices.",
    },
    {
      h: "What it covers",
      p: "Covered: website setup, the website monthly fee, AI receptionist setup, the AI receptionist monthly fee, Priority delivery, the managed .ca domain and Live Google reviews. Also covered: the animated design. Not covered: the Premium AI model, extra-minute packs, extra change requests, custom logo design, ad management, anything we quote separately, and GST.",
    },
    {
      h: "Other conditions",
      p: "The code cannot be combined with another code. A referral discount we confirm is applied on top, as our Terms describe. The offer has no cash value and cannot be transferred. If you cancel, the discount ends with your plan; if you sign up again later, the prices at that time apply. Refunds follow our Refund policy and are based on the amount you paid. We may end or change the offer for new sign-ups; an order that is already paid keeps the offer it was bought with.",
    },
    {
      h: "Who we are",
      p: "Bookfront is a service of Tru Agentic AI Inc. These conditions are part of our Terms. Nothing here limits the rights you have under consumer protection law. Questions: hello@bookfront.ca or (855) 772-2650.",
    },
  ],
  refundTitle: "Refund policy",
  refund: [
    {
      h: "7-day no-questions cancellation",
      p: "Changed your mind? Email hello@bookfront.ca or call (855) 772-2650 within 7 days of your order and we refund 100% of what you paid: the first-month fee, Priority delivery and any add-ons. You do not have to give a reason. The only thing we keep is use beyond the free allowance, if there was any: AI receptionist call minutes beyond 100, at $0.25 a minute, and text messages beyond 100, at $0.05 each. Your plan is then cancelled and nothing more is charged.",
    },
    {
      h: "What is not refunded",
      p: "After the 7 days, the first-month fee is not refunded: it pays for building and setting up your website or AI line, and for your first month. Priority delivery is not refunded once we have started that work. Extra-minute packs that have been used and extra change requests that are already done are not refunded.",
    },
    {
      h: "After 7 days: cancel anytime",
      p: "There is no contract. Cancel anytime by email or phone and we stop billing that day: no further monthly fees are charged. Monthly fees already paid are not refunded, and your service runs to the end of the month you paid for.",
    },
    {
      h: "How to ask, and when you get it",
      p: "Email hello@bookfront.ca from the address you signed up with, or call (855) 772-2650. We reply within 2 business days. The refund goes back to the card you paid with, through Stripe, and usually shows within 5 to 10 business days. Your site or AI line is switched off when the refund is made.",
    },
    {
      h: "Your domain",
      p: "A .ca domain we register for you is registered in your business's name. It is yours; we look after it (registration, renewal, DNS and the security certificate) while you are a customer. If you cancel or are refunded, we transfer it to you or to your new provider when you ask. The transfer is free once you have been a paying customer for 12 months; before that, a one-time $50 transfer fee covers the registration we paid for. A domain you already owned and connected is always yours, and there is no fee.",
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
      p: "Bookfront is a service of Tru Agentic AI Inc., a federally incorporated Canadian corporation (BN 759274830). We build and host websites with online booking for local service shops. Email hello@bookfront.ca or call (855) 772-2650. This policy follows the Personal Information Protection and Electronic Documents Act (PIPEDA) and the provincial privacy laws that apply.",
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
      p: "Bookfront's own texts come from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650. They go only to people who sign up with us and tick the optional text-message box on the sign-up form; signing up does not require it. They are service messages about that sign-up: request received, details still needed and going live. People who book a call with us at bookfront.ca/demo-shop and tick its text-message box get a confirmation and reminders about that call. This number sends only Bookfront's own account notifications; Bookfront never texts on behalf of other businesses. Reply STOP to stop at any time, HELP for help, or START to opt back in. Message frequency varies and message and data rates may apply. No mobile information is shared with third parties or affiliates for marketing or promotional purposes, and text-message opt-in data and consent are never shared with any third party. Full details are on our Messaging terms page at bookfront.ca/messaging. This follows Canada's anti-spam law.",
    },
    {
      h: "Who helps us",
      p: "Hostinger hosts the website. Supabase hosts the database. Google Sheets holds our list of sign-ups. Resend sends email. Twilio sends text messages. Stripe takes payment. Google Analytics measures visits, only if you accept analytics. If a shop adds the AI receptionist, Retell handles those calls. Retell also answers calls to Bookfront's own number, and Cal.com schedules calls with us and adds them to our calendar. They process information only so we can provide the service. The AI tells callers it is automated. AI tools that we do not own may draft the words and the layout of a shop's site. We do not send a visitor's browsing history to those tools.",
    },
    {
      h: "Where your information is stored",
      p: "In the United States. Bookfront is a Canadian company, but the tools we use keep information on servers in the United States: Hostinger hosts the website (Massachusetts), Supabase hosts the database (Oregon), and Stripe, Resend, Twilio, Google, Retell and Cal.com are United States companies. While your information is there, the laws of the United States apply to it, and courts and authorities there may be able to see it. We remain responsible for it under Canadian privacy law wherever it is kept. Questions: hello@bookfront.ca.",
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
      p: "The site remembers the language you picked and, on the request form, the answers you already typed, in storage on your device. If you choose \"Accept analytics\" on the banner, we use Google Analytics to count visits and see which pages and buttons are used. It sets cookies and sends Google your device type, your approximate location (city) and the pages you view, without your name, email or phone number. If you choose \"Essential only\", it is not loaded. To change your choice, clear this site's data in your browser. A person who only looks at the pages is not added to a list. We do not run advertising trackers.",
    },
  ],
  terms: [
    {
      h: "The service",
      p: "Bookfront is a service of Tru Agentic AI Inc., a federally incorporated Canadian corporation (BN 759274830). You send a short request. We build a one-page website with online booking for your shop and host it. You keep your business name, your photos and your client list. We keep the template and the software.",
    },
    {
      h: "How the site is drafted",
      p: "Most of the first draft, including the words and the layout, is produced with AI tools that Bookfront does not own. A person reviews the draft before it is published. AI output can be wrong, incomplete, or out of date. You must check the business name, prices, hours, photos, and any claim before we publish, and again after. We do not promise a site designed entirely by hand, a particular search ranking, or a draft with no mistakes.",
    },
    {
      h: "Price, in Canadian dollars",
      p: "Our current prices are on our Pricing page, bookfront.ca/pricing, in Canadian dollars, before GST. The prices that apply to you are the ones shown on the sign-up form and at checkout on the day you order, and on your receipt. For a website and for the AI receptionist you pay a first-month fee (the one-time setup and your first month together) on the day you order, then a monthly fee for each from one month later. There are two website plans: Business website, and Business website with online booking; either can have the animated design for a flat monthly add-on. Ordered together with a Bookfront website, the AI receptionist's monthly fee is 10% lower. A .ca domain we register and manage is registered in your business's name, and if you leave we transfer it to you (a one-time transfer fee applies during your first 12 months). Until 31 December 2026, the code CHRISTMAS takes 60% off the first-month fee and other one-time fees you pay at checkout and off each monthly fee for your first 12 months; from month 13 you pay the regular monthly prices. The Premium AI model and extra-minute packs are not discounted. The full conditions of the code are at bookfront.ca/offer. A referral we confirm, meaning another business signs up and names you, takes another 15% off your discounted website prices for the same 12 months. The regular price of your website (setup and monthly) is locked for 5 years from the day you go live, and the regular price of the AI receptionist for 2 years. This is a promise about our price, not a minimum term: you can cancel anytime. After that, renewal is at the then-current rate; we tell you at least 30 days before any change, and you may cancel before it applies.",
    },
    {
      h: "How fast",
      p: "Standard delivery is 5 to 10 business days from the day Stripe confirms your payment and we have your services, team and hours, and it is included. The AI receptionist takes the same 5 to 10 business days, counted from the day you have given us everything it should know (hours, services, prices and common questions). Priority delivery aims for 2 business days on that same clock and has a one-time fee, on top of setup. Business days are Monday to Friday, not Canadian statutory holidays. These are working targets. If we miss one, the remedy is to finish the site; the Refund policy still applies.",
    },
    {
      h: "What the month includes",
      p: "Both website plans include hosting, security updates, backups and a free bookfront.ca address. The Business website with online booking also includes online booking with no limit on bookings, email reminders, a calendar feed and two change requests a month. The Business website has no online booking, and each change request has a fee. Your site is built in two languages, English and French unless you ask for a different second language; more are quoted. You can connect a domain you already own at no charge, or we can register and manage a standard .ca domain for you for a monthly fee. Short, keyword or other premium names can cost more, and we confirm the price before buying. A domain we register is in your business's name and stays yours if you leave. It includes up to three email addresses of your choice on that domain, forwarded to an inbox you already have; a mailbox to send from those addresses is extra and quoted. Extra change requests have a fee each. A redesign is a new setup.",
    },
    {
      h: "Payment and cancellation",
      p: "You pay the first-month fee by card at checkout, through Stripe; we do not store card numbers. The first-month fee is the one-time setup and your first month together. Ticking the box at checkout means you accept these Terms. Your monthly plan is set up on the same card: the next monthly fee is charged one month after your order, then on the same day each month. There is no minimum term. Cancel within 7 days of your order and we refund 100% of what you paid, less any use beyond 100 AI call minutes ($0.25 a minute) or 100 text messages ($0.05 each). After 7 days you can cancel anytime by emailing hello@bookfront.ca: billing stops that day, and fees already paid, including the first-month fee, are not refunded. Stripe emails your receipts and invoices. The full policy is at bookfront.ca/refund.",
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
      h: "If a payment fails",
      p: "If a monthly payment fails, the card is tried again and we email you. If it is still unpaid after 14 days, we may pause your website or AI line until it is paid. We keep your site and your information for at least 30 days after pausing, so nothing is lost if you pay within that time.",
    },
    {
      h: "Changes to these Terms",
      p: "We may update these Terms. If a change affects what you pay or what you get, we email you at least 30 days before it applies, and you may cancel before then. The date of the current version is at the top of this page.",
    },
    {
      h: "The phone assistant",
      p: "The AI receptionist is available with a Bookfront website or on its own, with no minimum term. Callers hear that they are speaking with an automated assistant. The monthly plan includes 500 minutes of calls a month and up to 5 calls at the same time, on the Standard model. A minute is time the AI is on the phone with a caller; unused minutes do not carry over. We email you when you reach 80% of your minutes. If you use all 500, we add an Extra minutes pack, 500 more minutes for that month at the price on our Pricing page, so your calls keep being answered; tell us beforehand if you would rather the line stop at the limit. The Premium AI model costs more each month and does not add minutes. Custom setups are quoted. We may move you to a newer model of equal or better quality. It can fail, and a missed call is not a missed-booking guarantee.",
    },
    {
      h: "Text messages",
      p: "Bookfront (Tru Agentic AI Inc.) texts people who sign up with us from (855) 772-2650, only if they tick the optional text-message box on the sign-up form, about that sign-up: request received, details still needed and going live. This number sends only Bookfront's own account notifications; Bookfront never texts on behalf of other businesses. Message frequency varies. Message and data rates may apply. Reply STOP at any time to cancel, START to opt back in, or HELP for help; you can also email hello@bookfront.ca or call (855) 772-2650. Carriers are not liable for delayed or undelivered messages. See our Privacy policy and bookfront.ca/messaging.",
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
  updated: "Mis à jour le 18 novembre 2026",
  back: "Retour à Bookfront",
  offerTitle: "Conditions de l'offre des Fêtes",
  offer: [
    {
      h: "L'offre",
      p: "Le code CHRISTMAS retire 60 % de vos frais du premier mois et des autres frais uniques de votre commande, et 60 % de chaque frais mensuel pendant vos 12 premiers mois (le mois payé avec les frais du premier mois est le mois 1). À partir du 13e mois, vous payez les prix mensuels réguliers affichés sur notre page Tarifs.",
    },
    {
      h: "Comment l'utiliser",
      p: "Entrez le code dans le champ Code du formulaire d'inscription, à la dernière étape avant de payer. Les prix réduits s'affichent alors dans le formulaire et au paiement. Le code ne peut pas être ajouté à une commande déjà payée.",
    },
    {
      h: "Qui peut l'utiliser, et jusqu'à quand",
      p: "Les nouveaux clients de Bookfront, une fois par entreprise. L'offre vaut pour les 1 000 premières entreprises qui s'inscrivent avec le code, ou jusqu'au 31 décembre 2026 à 23 h 59, heure des Rocheuses, selon la première éventualité. Ensuite, les nouveaux clients paient les prix réguliers.",
    },
    {
      h: "Ce qu'elle couvre",
      p: "Couvert : la mise en place du site web, les frais mensuels du site, la mise en place de la réceptionniste IA, ses frais mensuels, la livraison prioritaire, le domaine .ca géré et les avis Google en direct. Le design animé est aussi couvert. Non couvert : le modèle d'IA Premium, les blocs de minutes supplémentaires, les demandes de changement supplémentaires, la conception d'un logo sur mesure, la gestion de publicités, tout ce qui est sur devis, et la TPS.",
    },
    {
      h: "Autres conditions",
      p: "Le code ne peut pas être combiné à un autre code. Un rabais de recommandation que nous confirmons s'y ajoute, comme le décrivent nos Conditions. L'offre n'a aucune valeur en argent et ne peut pas être transférée. Si vous annulez, le rabais prend fin avec votre forfait; si vous vous réinscrivez plus tard, les prix alors en vigueur s'appliquent. Les remboursements suivent notre politique de remboursement et sont calculés sur le montant que vous avez payé. Nous pouvons mettre fin à l'offre ou la modifier pour les nouvelles inscriptions; une commande déjà payée garde l'offre avec laquelle elle a été achetée.",
    },
    {
      h: "Qui nous sommes",
      p: "Bookfront est un service de Tru Agentic AI Inc. Ces conditions font partie de nos Conditions. Rien ici ne limite vos droits prévus par les lois sur la protection du consommateur. Questions : hello@bookfront.ca ou (855) 772-2650.",
    },
  ],
  refundTitle: "Politique de remboursement",
  refund: [
    {
      h: "Annulation sans questions sur 7 jours",
      p: "Vous changez d'idée? Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650 dans les 7 jours suivant votre commande et nous remboursons 100 % de ce que vous avez payé : les frais du premier mois, la livraison prioritaire et les options. Vous n'avez pas à donner de raison. Nous gardons seulement l'usage au-delà de l'allocation gratuite, s'il y en a : les minutes d'appels de la réceptionniste IA au-delà de 100, à 0,25 $ la minute, et les textos au-delà de 100, à 0,05 $ chacun. Votre forfait est alors annulé et rien d'autre n'est facturé.",
    },
    {
      h: "Ce qui n'est pas remboursé",
      p: "Après les 7 jours, les frais du premier mois ne sont pas remboursés : ils paient la création et la mise en place de votre site ou de votre ligne IA, et votre premier mois. La livraison prioritaire n'est pas remboursée une fois ce travail commencé. Les blocs de minutes supplémentaires déjà utilisés et les demandes de changement supplémentaires déjà faites ne sont pas remboursés.",
    },
    {
      h: "Après 7 jours : annulez en tout temps",
      p: "Il n'y a pas de contrat. Annulez en tout temps par courriel ou par téléphone et la facturation s'arrête ce jour-là : aucun autre frais mensuel n'est facturé. Les frais mensuels déjà payés ne sont pas remboursés, et votre service continue jusqu'à la fin du mois payé.",
    },
    {
      h: "Comment demander, et quand vous le recevez",
      p: "Écrivez à hello@bookfront.ca à partir de l'adresse utilisée à l'inscription, ou appelez le (855) 772-2650. Nous répondons dans les 2 jours ouvrables. Le remboursement retourne sur la carte utilisée pour payer, par Stripe, et paraît habituellement dans les 5 à 10 jours ouvrables. Votre site ou votre ligne IA est désactivé au moment du remboursement.",
    },
    {
      h: "Votre domaine",
      p: "Un domaine .ca que nous enregistrons pour vous est enregistré au nom de votre entreprise. Il est à vous; nous nous en occupons (enregistrement, renouvellement, DNS et certificat de sécurité) tant que vous êtes client. Si vous annulez ou êtes remboursé, nous le transférons à vous ou à votre nouveau fournisseur sur demande. Le transfert est gratuit après 12 mois comme client payant; avant cela, des frais uniques de transfert de 50 $ couvrent l'enregistrement que nous avons payé. Un domaine que vous possédiez déjà et que nous avons connecté vous appartient toujours, sans frais.",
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
      p: "Bookfront est un service de Tru Agentic AI Inc., une société canadienne constituée sous le régime fédéral (NE 759274830). Nous bâtissons et hébergeons des sites avec réservation en ligne pour des commerces de services locaux. Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650. Cette politique suit la Loi sur la protection des renseignements personnels et les documents électroniques (LPRPDE) et les lois provinciales sur la protection des renseignements personnels qui s'appliquent.",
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
      p: "Les textos de Bookfront viennent de Bookfront (Tru Agentic AI Inc.) au (855) 772-2650. Ils vont seulement aux personnes qui s'inscrivent chez nous et cochent la case facultative des textos du formulaire d'inscription; l'inscription ne l'exige pas. Ce sont des messages de service sur cette inscription : demande reçue, renseignements manquants et mise en ligne. Ce numéro envoie seulement les avis de compte de Bookfront; Bookfront n'envoie jamais de textos au nom d'autres entreprises. Répondez STOP pour arrêter en tout temps, HELP pour de l'aide, ou START pour vous réinscrire. La fréquence varie et des frais de messagerie et de données peuvent s'appliquer. Aucune information mobile n'est partagée avec des tiers ou des sociétés affiliées à des fins de marketing ou de promotion, et les données et le consentement d'inscription aux textos ne sont jamais partagés avec un tiers. Les détails sont sur notre page des conditions de messagerie à bookfront.ca/messaging. C'est conforme à la Loi canadienne anti-pourriel.",
    },
    {
      h: "Qui nous aide",
      p: "Hostinger héberge le site web. Supabase héberge la base de données. Google Sheets contient notre liste d'inscriptions. Resend envoie les courriels. Twilio envoie les textos. Stripe prend le paiement. Google Analytics mesure les visites, seulement si vous acceptez l'analyse. Si un commerce ajoute la réceptionniste IA, Retell traite ces appels. Retell répond aussi aux appels au numéro de Bookfront, et Cal.com planifie les appels avec nous et les ajoute à notre calendrier. Ils traitent l'information seulement pour rendre le service. L'IA dit aux appelants qu'elle est automatisée. Des outils d'IA qui ne nous appartiennent pas peuvent rédiger les mots et la mise en page du site d'un commerce. Nous n'envoyons pas l'historique de navigation d'un visiteur à ces outils.",
    },
    {
      h: "Où vos renseignements sont conservés",
      p: "Aux États-Unis. Bookfront est une entreprise canadienne, mais les outils que nous utilisons conservent les renseignements sur des serveurs aux États-Unis : Hostinger héberge le site web (Massachusetts), Supabase héberge la base de données (Oregon), et Stripe, Resend, Twilio, Google, Retell et Cal.com sont des entreprises américaines. Pendant que vos renseignements s'y trouvent, les lois des États-Unis s'y appliquent, et les tribunaux et les autorités de ce pays pourraient y avoir accès. Nous en demeurons responsables selon les lois canadiennes sur la vie privée, peu importe où ils sont conservés. Questions : hello@bookfront.ca.",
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
      p: "Le site retient la langue choisie et, sur le formulaire, les réponses déjà saisies, dans la mémoire de votre appareil. Si vous choisissez « Accepter l'analyse » sur la bannière, nous utilisons Google Analytics pour compter les visites et voir quelles pages et quels boutons servent. Il place des témoins et envoie à Google le type d'appareil, l'emplacement approximatif (ville) et les pages consultées, sans votre nom, votre courriel ni votre numéro de téléphone. Si vous choisissez « Essentiels seulement », il n'est pas chargé. Pour changer votre choix, effacez les données de ce site dans votre navigateur. Une personne qui ne fait que regarder les pages n'est pas ajoutée à une liste. Nous n'utilisons pas de traceurs publicitaires.",
    },
  ],
  terms: [
    {
      h: "Le service",
      p: "Bookfront est un service de Tru Agentic AI Inc., une société canadienne constituée sous le régime fédéral (NE 759274830). Vous envoyez une courte demande. Nous bâtissons un site d'une page avec réservation en ligne pour votre commerce et nous l'hébergeons. Vous gardez votre nom, vos photos et votre liste de clients. Nous gardons le modèle et le logiciel.",
    },
    {
      h: "Comment le site est rédigé",
      p: "La plus grande partie de la première version, y compris les mots et la mise en page, est produite avec des outils d'IA qui n'appartiennent pas à Bookfront. Une personne relit la version avant la publication. Le résultat d'une IA peut être faux, incomplet ou périmé. Vous devez vérifier le nom du commerce, les prix, les heures, les photos et toute affirmation avant la publication, puis encore après. Nous ne promettons pas un site dessiné entièrement à la main, un rang précis dans les recherches, ni une version sans erreur.",
    },
    {
      h: "Prix, en dollars canadiens",
      p: "Nos prix en vigueur sont sur notre page Tarifs, bookfront.ca/pricing, en dollars canadiens, avant la TPS. Les prix qui s'appliquent à vous sont ceux affichés sur le formulaire d'inscription et au paiement le jour de votre commande, et sur votre reçu. Pour un site web et pour la réceptionniste IA, vous payez des frais du premier mois (la mise en place unique et votre premier mois réunis) le jour de la commande, puis des frais mensuels pour chacun à partir d'un mois plus tard. Il y a deux forfaits de site web : Site d'entreprise, et Site d'entreprise avec réservation en ligne; chacun peut avoir le design animé pour un supplément mensuel fixe. Commandée avec un site Bookfront, la réceptionniste IA coûte 10 % de moins par mois. Un domaine .ca que nous enregistrons et gérons est enregistré au nom de votre entreprise, et si vous partez nous vous le transférons (des frais uniques de transfert s'appliquent pendant vos 12 premiers mois). Jusqu'au 31 décembre 2026, le code CHRISTMAS retire 60 % des frais du premier mois et des autres frais uniques payés à la commande, et de chaque frais mensuel pendant vos 12 premiers mois; à partir du 13e mois, vous payez les prix mensuels réguliers. Le modèle d'IA Premium et les blocs de minutes supplémentaires ne sont pas réduits. Les conditions complètes du code sont à bookfront.ca/offer. Une recommandation confirmée, c'est-à-dire un autre commerce qui s'inscrit en vous nommant, retire encore 15 % de vos prix réduits du site web pendant ces mêmes 12 mois. Le prix régulier de votre site web (mise en place et mensualité) est bloqué pendant 5 ans à partir de la mise en ligne, et le prix régulier de la réceptionniste IA pendant 2 ans. C'est un engagement sur notre prix, pas une durée minimale : vous pouvez annuler en tout temps. Ensuite, le renouvellement se fait au tarif alors en vigueur; nous vous avisons au moins 30 jours avant tout changement, et vous pouvez annuler avant qu'il s'applique.",
    },
    {
      h: "Le délai",
      p: "La livraison standard est de 5 à 10 jours ouvrables à partir du jour où Stripe confirme votre paiement et où nous avons vos services, votre équipe et vos heures, et elle est incluse. La réceptionniste IA prend les mêmes 5 à 10 jours ouvrables, comptés à partir du jour où vous nous avez donné tout ce qu'elle doit savoir (heures, services, prix et questions fréquentes). La livraison prioritaire vise 2 jours ouvrables selon le même calcul et comporte des frais uniques, en plus de la mise en place. Les jours ouvrables vont du lundi au vendredi, sauf les jours fériés canadiens. Ce sont des objectifs de travail. Si nous en manquons un, le remède est de terminer le site; la politique de remboursement s'applique toujours.",
    },
    {
      h: "Ce que le mois comprend",
      p: "Les deux forfaits de site web comprennent l'hébergement, les mises à jour de sécurité, les sauvegardes et une adresse gratuite sur bookfront.ca. Site web avec réservation comprend aussi la réservation en ligne sans limite de rendez-vous, les rappels par courriel, un flux de calendrier et deux demandes de changement par mois. Le forfait Site web n'a pas de réservation en ligne, et chaque demande de changement comporte des frais. Votre site est bâti en deux langues, le français et l'anglais à moins que vous ne demandiez une autre deuxième langue; les langues supplémentaires sont sur devis. Vous pouvez brancher gratuitement un domaine que vous avez déjà, ou nous pouvons enregistrer et gérer pour vous un domaine .ca standard moyennant des frais mensuels. Les noms courts, à mots-clés ou autres noms de qualité supérieure peuvent coûter plus cher, et nous confirmons le prix avant l'achat. Un domaine que nous enregistrons est au nom de votre commerce et vous appartient si vous partez. Il comprend jusqu'à trois adresses courriel de votre choix sur ce domaine, transférées vers une boîte que vous avez déjà; une boîte courriel pour envoyer à partir de ces adresses est en supplément, sur devis. Les demandes de changement supplémentaires comportent des frais chacune. Une refonte est une nouvelle mise en place.",
    },
    {
      h: "Paiement et annulation",
      p: "Vous payez les frais du premier mois par carte au moment de la commande, par Stripe; nous ne conservons pas les numéros de carte. Les frais du premier mois réunissent la mise en place unique et votre premier mois. Cocher la case au paiement signifie que vous acceptez ces conditions. Votre forfait mensuel est mis en place sur la même carte : les frais mensuels suivants sont facturés un mois après votre commande, puis le même jour chaque mois. Il n'y a pas de durée minimale. Annulez dans les 7 jours suivant votre commande et nous remboursons 100 % de ce que vous avez payé, moins l'usage au-delà de 100 minutes d'appels IA (0,25 $ la minute) ou de 100 textos (0,05 $ chacun). Après 7 jours, vous pouvez annuler en tout temps en écrivant à hello@bookfront.ca : la facturation s'arrête ce jour-là, et les frais déjà payés, y compris les frais du premier mois, ne sont pas remboursés. Stripe vous envoie vos reçus et factures par courriel. La politique complète est à bookfront.ca/refund.",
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
      h: "Si un paiement échoue",
      p: "Si un paiement mensuel échoue, la carte est essayée de nouveau et nous vous écrivons. S'il reste impayé après 14 jours, nous pouvons suspendre votre site web ou votre ligne IA jusqu'au paiement. Nous conservons votre site et vos renseignements au moins 30 jours après la suspension; rien n'est perdu si vous payez dans ce délai.",
    },
    {
      h: "Modifications de ces conditions",
      p: "Nous pouvons mettre à jour ces conditions. Si un changement touche ce que vous payez ou ce que vous recevez, nous vous écrivons au moins 30 jours avant qu'il s'applique, et vous pouvez annuler avant. La date de la version en vigueur est en haut de cette page.",
    },
    {
      h: "L'assistant téléphonique",
      p: "La réceptionniste IA est offerte avec un site Bookfront ou seule, sans durée minimale. Les appelants entendent qu'ils parlent à une assistante automatisée. Le forfait mensuel comprend 500 minutes d'appels par mois et jusqu'à 5 appels en même temps, avec le modèle Standard. Une minute, c'est le temps où l'IA est au téléphone avec un appelant; les minutes inutilisées ne sont pas reportées. Nous vous écrivons quand vous atteignez 80 % de vos minutes. Si vous utilisez les 500, nous ajoutons un bloc de minutes supplémentaires, 500 minutes de plus pour ce mois-là au prix indiqué sur notre page Tarifs, afin que vos appels soient toujours pris; dites-le-nous à l'avance si vous préférez que la ligne s'arrête à la limite. Le modèle d'IA Premium coûte plus cher chaque mois et n'ajoute pas de minutes. Les configurations sur mesure sont sur devis. Nous pouvons passer à un modèle plus récent de qualité égale ou supérieure. Elle peut tomber en panne, et un appel manqué n'est pas une garantie de rendez-vous.",
    },
    {
      h: "Textos",
      p: "Bookfront (Tru Agentic AI Inc.) écrit par texto aux personnes qui s'inscrivent chez nous, à partir du (855) 772-2650, seulement si elles cochent la case facultative des textos du formulaire d'inscription, au sujet de cette inscription : demande reçue, renseignements manquants et mise en ligne. Ce numéro envoie seulement les avis de compte de Bookfront; Bookfront n'envoie jamais de textos au nom d'autres entreprises. La fréquence varie. Des frais de messagerie et de données peuvent s'appliquer. Répondez STOP en tout temps pour annuler, START pour vous réinscrire, ou HELP pour de l'aide; vous pouvez aussi écrire à hello@bookfront.ca ou appeler le (855) 772-2650. Les opérateurs ne sont pas responsables des messages retardés ou non livrés. Voir notre politique de confidentialité et bookfront.ca/messaging.",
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
  updated: "Actualizado el 18 de noviembre de 2026",
  back: "Volver a Bookfront",
  offerTitle: "Condiciones de la oferta de Navidad",
  offer: [
    {
      h: "La oferta",
      p: "El código CHRISTMAS descuenta 60% de su pago del primer mes y de los demás cargos únicos de su pedido, y 60% de cada mensualidad durante sus primeros 12 meses (el mes pagado con el pago del primer mes es el mes 1). Desde el mes 13 paga las mensualidades regulares que aparecen en nuestra página de Precios.",
    },
    {
      h: "Cómo usarla",
      p: "Escriba el código en el campo Código del formulario de inscripción, en el último paso antes de pagar. Los precios con descuento aparecen entonces en el formulario y al pagar. El código no se puede añadir a un pedido que ya está pagado.",
    },
    {
      h: "Quién puede usarla, y hasta cuándo",
      p: "Clientes nuevos de Bookfront, una vez por negocio. La oferta es para los primeros 1,000 negocios que se inscriban con el código, o hasta el 31 de diciembre de 2026 a las 11:59 pm, hora de la Montaña, lo que ocurra primero. Después, los clientes nuevos pagan los precios regulares.",
    },
    {
      h: "Qué cubre",
      p: "Cubre: la configuración del sitio web, la mensualidad del sitio, la configuración de la recepcionista IA, su mensualidad, la entrega prioritaria, el dominio .ca administrado y las reseñas de Google en vivo. También cubre el diseño animado. No cubre: el modelo de IA Premium, los paquetes de minutos extra, las solicitudes de cambio extra, el diseño de un logotipo a medida, el manejo de anuncios, lo que se cotiza aparte, ni el GST.",
    },
    {
      h: "Otras condiciones",
      p: "El código no se puede combinar con otro código. Un descuento por recomendación que confirmemos se aplica además, como describen nuestras Condiciones. La oferta no tiene valor en efectivo y no se puede transferir. Si cancela, el descuento termina con su plan; si vuelve a inscribirse más adelante, se aplican los precios de ese momento. Las devoluciones siguen nuestra política de devoluciones y se calculan sobre lo que usted pagó. Podemos terminar o cambiar la oferta para inscripciones nuevas; un pedido ya pagado conserva la oferta con la que se compró.",
    },
    {
      h: "Quiénes somos",
      p: "Bookfront es un servicio de Tru Agentic AI Inc. Estas condiciones son parte de nuestras Condiciones. Nada aquí limita los derechos que le da la ley de protección al consumidor. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
  refundTitle: "Política de devoluciones",
  refund: [
    {
      h: "Cancelación sin preguntas en 7 días",
      p: "¿Cambió de idea? Escriba a hello@bookfront.ca o llame al (855) 772-2650 dentro de los 7 días de su pedido y le devolvemos el 100% de lo que pagó: el pago del primer mes, la entrega prioritaria y los extras. No tiene que dar una razón. Solo nos quedamos con el uso por encima de la cantidad gratis, si lo hubo: minutos de llamadas de la recepcionista IA por encima de 100, a $0.25 el minuto, y mensajes de texto por encima de 100, a $0.05 cada uno. Su plan queda cancelado y no se cobra nada más.",
    },
    {
      h: "Lo que no se devuelve",
      p: "Después de los 7 días, el pago del primer mes no se devuelve: paga la construcción y configuración de su sitio o línea de IA, y su primer mes. La entrega prioritaria no se devuelve una vez iniciado ese trabajo. Los paquetes de minutos extra ya usados y las solicitudes de cambio extra ya hechas no se devuelven.",
    },
    {
      h: "Después de 7 días: cancele cuando quiera",
      p: "No hay contrato. Cancele cuando quiera por correo o por teléfono y dejamos de cobrar ese día: no se cobran más mensualidades. Las mensualidades ya pagadas no se devuelven, y su servicio sigue hasta el final del mes pagado.",
    },
    {
      h: "Cómo pedirla, y cuándo la recibe",
      p: "Escriba a hello@bookfront.ca desde el correo con el que se inscribió, o llame al (855) 772-2650. Respondemos en 2 días hábiles. La devolución vuelve a la tarjeta con la que pagó, por Stripe, y normalmente aparece en 5 a 10 días hábiles. Su sitio o línea de IA se desactiva cuando se hace la devolución.",
    },
    {
      h: "Su dominio",
      p: "Un dominio .ca que registramos para usted queda registrado a nombre de su negocio. Es suyo; nosotros lo atendemos (registro, renovación, DNS y certificado de seguridad) mientras es cliente. Si cancela o recibe una devolución, se lo traspasamos a usted o a su nuevo proveedor cuando lo pida. El traspaso es gratis después de 12 meses como cliente de pago; antes de eso, un cargo único de traspaso de $50 cubre el registro que pagamos. Un dominio que ya era suyo y que conectamos siempre es suyo, sin cargo.",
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
      p: "Bookfront es un servicio de Tru Agentic AI Inc., una sociedad canadiense constituida a nivel federal (BN 759274830). Armamos y alojamos sitios con reservas en línea para negocios de servicios locales. Escriba a hello@bookfront.ca o llame al (855) 772-2650. Esta política sigue la ley federal de protección de datos personales de Canadá y las leyes provinciales de privacidad que correspondan.",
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
      p: "Los textos de Bookfront vienen de Bookfront (Tru Agentic AI Inc.) desde el (855) 772-2650. Van solo a quienes se inscriben con nosotros y marcan la casilla opcional de textos del formulario de inscripción; inscribirse no lo exige. Son mensajes de servicio sobre esa inscripción: solicitud recibida, datos pendientes y puesta en línea. Este número envía solo los avisos de cuenta de Bookfront; Bookfront nunca envía textos en nombre de otros negocios. Responda STOP para parar en cualquier momento, HELP para ayuda, o START para volver a inscribirse. La frecuencia varía y pueden aplicar tarifas de mensajes y datos. Ninguna información móvil se comparte con terceros ni afiliados con fines de marketing o promoción, y los datos y el consentimiento de inscripción a textos nunca se comparten con terceros. Los detalles están en nuestra página de términos de mensajería en bookfront.ca/messaging. Esto sigue la ley canadiense contra el spam.",
    },
    {
      h: "Quién nos ayuda",
      p: "Hostinger aloja el sitio web. Supabase aloja la base de datos. Google Sheets guarda nuestra lista de inscripciones. Resend envía el correo. Twilio envía los textos. Stripe cobra. Google Analytics mide las visitas, solo si acepta el análisis. Si un negocio suma la recepcionista con IA, Retell atiende esas llamadas. Retell también atiende las llamadas al número de Bookfront, y Cal.com programa las llamadas con nosotros y las añade a nuestro calendario. Tratan la información solo para prestar el servicio. La IA dice que es automatizada. Herramientas de IA que no son nuestras pueden redactar las palabras y el diseño del sitio de un negocio. No enviamos el historial de navegación de un visitante a esas herramientas.",
    },
    {
      h: "Dónde se guarda su información",
      p: "En Estados Unidos. Bookfront es una empresa canadiense, pero las herramientas que usamos guardan la información en servidores en Estados Unidos: Hostinger aloja el sitio web (Massachusetts), Supabase aloja la base de datos (Oregón), y Stripe, Resend, Twilio, Google, Retell y Cal.com son empresas de Estados Unidos. Mientras su información está allí, se le aplican las leyes de Estados Unidos, y los tribunales y las autoridades de ese país podrían verla. Seguimos siendo responsables de ella según las leyes canadienses de privacidad, sin importar dónde se guarde. Preguntas: hello@bookfront.ca.",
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
      p: "El sitio recuerda el idioma que eligió y, en el formulario, las respuestas que ya escribió, en la memoria de su aparato. Si elige «Aceptar análisis» en el aviso, usamos Google Analytics para contar las visitas y ver qué páginas y botones se usan. Coloca cookies y envía a Google el tipo de aparato, la ubicación aproximada (ciudad) y las páginas que ve, sin su nombre, correo ni teléfono. Si elige «Solo esenciales», no se carga. Para cambiar su elección, borre los datos de este sitio en su navegador. Una persona que solo mira las páginas no se agrega a una lista. No usamos rastreadores de publicidad.",
    },
  ],
  terms: [
    {
      h: "El servicio",
      p: "Bookfront es un servicio de Tru Agentic AI Inc., una sociedad canadiense constituida a nivel federal (BN 759274830). Usted manda un pedido corto. Nosotros armamos un sitio de una página con reservas en línea para su negocio y lo alojamos. Usted se queda con su nombre, sus fotos y su lista de clientes. Nosotros nos quedamos con la plantilla y el software.",
    },
    {
      h: "Cómo se redacta el sitio",
      p: "La mayor parte del primer borrador, incluidas las palabras y el diseño, se produce con herramientas de IA que no son de Bookfront. Una persona revisa el borrador antes de publicarlo. El resultado de una IA puede estar mal, incompleto o desactualizado. Usted debe revisar el nombre del negocio, los precios, los horarios, las fotos y cualquier afirmación antes de que publiquemos, y otra vez después. No prometemos un sitio diseñado por completo a mano, un puesto concreto en las búsquedas, ni un borrador sin errores.",
    },
    {
      h: "Precio, en dólares canadienses",
      p: "Nuestros precios vigentes están en nuestra página de Precios, bookfront.ca/pricing, en dólares canadienses, antes del GST. Los precios que se le aplican son los que aparecen en el formulario de inscripción y al pagar el día de su pedido, y en su recibo. Por un sitio web y por la recepcionista IA paga un pago del primer mes (la configuración única y su primer mes juntos) el día del pedido, y luego una mensualidad por cada uno desde un mes después. Hay dos planes de sitio web: Sitio para su negocio, y Sitio para su negocio con reservas en línea; cualquiera puede tener el diseño animado por un extra mensual fijo. Pedida junto con un sitio de Bookfront, la mensualidad de la recepcionista IA es un 10% más baja. Un dominio .ca que registramos y administramos queda registrado a nombre de su negocio, y si se va se lo traspasamos (un cargo único de traspaso se aplica durante sus primeros 12 meses). Hasta el 31 de diciembre de 2026, el código CHRISTMAS descuenta 60% del pago del primer mes y de los demás cargos únicos que paga al comprar, y de cada mensualidad durante sus primeros 12 meses; desde el mes 13 paga las mensualidades regulares. El modelo de IA Premium y los paquetes de minutos extra no tienen descuento. Las condiciones completas del código están en bookfront.ca/offer. Una recomendación confirmada, es decir otro negocio que se inscribe y le nombra, descuenta otro 15% de sus precios con descuento del sitio web durante esos mismos 12 meses. El precio regular de su sitio web (configuración y mensualidad) queda fijo por 5 años desde la publicación, y el precio regular de la recepcionista IA por 2 años. Es un compromiso sobre nuestro precio, no un plazo mínimo: puede cancelar cuando quiera. Después, la renovación es al precio vigente; le avisamos al menos 30 días antes de cualquier cambio, y puede cancelar antes de que se aplique.",
    },
    {
      h: "El plazo",
      p: "La entrega estándar es de 5 a 10 días hábiles desde que Stripe confirma su pago y tenemos sus servicios, equipo y horarios, y está incluida. La recepcionista IA toma los mismos 5 a 10 días hábiles, contados desde el día en que nos da todo lo que debe saber (horarios, servicios, precios y preguntas frecuentes). La entrega prioritaria apunta a 2 días hábiles con el mismo cálculo y tiene un cargo único, además de la configuración. Los días hábiles son de lunes a viernes, sin contar los feriados canadienses. Son metas de trabajo. Si no cumplimos una, el remedio es terminar el sitio; la política de devoluciones sigue vigente.",
    },
    {
      h: "Qué incluye el mes",
      p: "Los dos planes de sitio web incluyen el alojamiento, las actualizaciones de seguridad, las copias de respaldo y una dirección gratis en bookfront.ca. Sitio web con reservas incluye además reservas en línea sin límite de citas, recordatorios por correo, un calendario sincronizado y dos solicitudes de cambio al mes. El plan Sitio web no tiene reservas en línea, y cada solicitud de cambio tiene un cargo. Su sitio se hace en dos idiomas, inglés y francés a menos que pida otro segundo idioma; más idiomas se cotizan. Puede conectar gratis un dominio que ya tenga, o podemos registrar y administrar un dominio .ca estándar por una mensualidad. Los nombres cortos, con palabras clave u otros nombres premium pueden costar más, y confirmamos el precio antes de comprar. Un dominio que registramos queda a nombre de su negocio y sigue siendo suyo si se va. Incluye hasta tres direcciones de correo a su elección en ese dominio, reenviadas a un buzón que ya tenga; un buzón para enviar desde esas direcciones es aparte y se cotiza. Las solicitudes de cambio extra tienen un cargo cada una. Un rediseño es una configuración nueva.",
    },
    {
      h: "Pago y cancelación",
      p: "Usted paga el pago del primer mes con tarjeta al finalizar la compra, por Stripe; no guardamos números de tarjeta. El pago del primer mes une la configuración única y su primer mes. Marcar la casilla al pagar significa que acepta estas condiciones. Su plan mensual queda listo con la misma tarjeta: la siguiente mensualidad se cobra un mes después de su pedido, y luego el mismo día cada mes. No hay plazo mínimo. Cancele dentro de los 7 días de su pedido y le devolvemos el 100% de lo que pagó, menos el uso por encima de 100 minutos de llamadas de IA ($0.25 el minuto) o 100 mensajes de texto ($0.05 cada uno). Después de 7 días puede cancelar cuando quiera escribiendo a hello@bookfront.ca: dejamos de cobrar ese día, y lo ya pagado, incluido el pago del primer mes, no se devuelve. Stripe le envía sus recibos y facturas por correo. La política completa está en bookfront.ca/refund.",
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
      h: "Si un pago falla",
      p: "Si un pago mensual falla, se intenta de nuevo con la tarjeta y le escribimos. Si sigue sin pagarse después de 14 días, podemos pausar su sitio web o su línea de IA hasta que se pague. Guardamos su sitio y su información al menos 30 días después de la pausa, así que no se pierde nada si paga en ese plazo.",
    },
    {
      h: "Cambios a estas condiciones",
      p: "Podemos actualizar estas condiciones. Si un cambio afecta lo que paga o lo que recibe, le escribimos al menos 30 días antes de que se aplique, y puede cancelar antes. La fecha de la versión vigente está arriba en esta página.",
    },
    {
      h: "La asistente de teléfono",
      p: "La recepcionista IA está disponible con un sitio de Bookfront o sola, sin plazo mínimo. Quien llama escucha que habla con una asistente automatizada. El plan mensual incluye 500 minutos de llamadas al mes y hasta 5 llamadas al mismo tiempo, con el modelo Estándar. Un minuto es el tiempo en que la IA está al teléfono con alguien; los minutos sin usar no se acumulan. Le escribimos cuando llega al 80% de sus minutos. Si usa los 500, agregamos un paquete de minutos extra, 500 minutos más para ese mes al precio de nuestra página de Precios, para que sus llamadas se sigan contestando; avísenos antes si prefiere que la línea se detenga al llegar al límite. El modelo de IA Premium cuesta más cada mes y no agrega minutos. Las configuraciones a medida se cotizan. Podemos pasar a un modelo más nuevo de calidad igual o mejor. Puede fallar, y una llamada perdida no es una garantía de cita.",
    },
    {
      h: "Mensajes de texto",
      p: "Bookfront (Tru Agentic AI Inc.) envía textos desde el (855) 772-2650 a quienes se inscriben con nosotros, solo si marcan la casilla opcional de textos del formulario de inscripción, sobre esa inscripción: solicitud recibida, datos pendientes y puesta en línea. Este número envía solo los avisos de cuenta de Bookfront; Bookfront nunca envía textos en nombre de otros negocios. La frecuencia varía. Pueden aplicar tarifas de mensajes y datos. Responda STOP en cualquier momento para cancelar, START para volver a inscribirse, o HELP para ayuda; también puede escribir a hello@bookfront.ca o llamar al (855) 772-2650. Los operadores no son responsables de mensajes demorados o no entregados. Vea nuestra política de privacidad y bookfront.ca/messaging.",
    },
    {
      h: "Responsabilidad y ley",
      p: "No respondemos por lucro perdido, citas perdidas o daño indirecto. Si respondemos, el tope es lo que nos pagó el mes anterior al reclamo. Rigen las leyes de Canadá y de la provincia donde Tru Agentic AI Inc. tiene su domicilio social, y los tribunales de esa provincia ven los conflictos. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
};

export const legalCopy: Record<Locale, LegalDocCopy> = { en, fr, es };
