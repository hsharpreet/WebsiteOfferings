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
  back: string;
}

const en: LegalDocCopy = {
  privacyTitle: "Privacy",
  termsTitle: "Terms",
  updated: "Updated 4 November 2026",
  back: "Back to Bookfront",
  privacy: [
    {
      h: "Who we are",
      p: "Bookfront is a service of Tru Agentic AI Inc., a Canadian corporation based in Alberta. We build and host websites with online booking for local service shops. Email hello@bookfront.ca or call (855) 772-2650. This policy follows the Personal Information Protection and Electronic Documents Act and Alberta's Personal Information Protection Act.",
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
      p: "Bookfront's own texts come from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650. They go only to people who sign up with us and tick the optional text-message box on the sign-up form; signing up does not require it. They are service messages about that sign-up: request received, details still needed, going live and finished changes. A shop's appointment texts to its clients (a confirmation, reminders the day before and the morning of, and a notice if they reschedule or cancel) come from that shop's own number, start with the shop's name, and go only to clients who tick the optional text-message box when they book. Reply STOP to stop at any time, HELP for help, or START to opt back in. Message frequency varies and message and data rates may apply. No mobile information is shared with third parties or affiliates for marketing or promotional purposes, and text-message opt-in data and consent are never shared with any third party. A marketing text, like a win-back offer, goes out only with separate consent and always says who it is from and how to stop. Full details are on our Messaging terms page at bookfront.ca/messaging. This follows Canada's anti-spam law.",
    },
    {
      h: "Who helps us",
      p: "Supabase hosts the database. Resend sends email. Twilio sends text messages. Stripe takes payment. If a shop adds the AI receptionist, Retell handles those calls. Retell also answers calls to Bookfront's own number, and Cal.com schedules calls with us and adds them to our calendar. They process information only so we can provide the service. The AI tells callers it is automated. AI tools that we do not own may draft the words and the layout of a shop's site. We do not send a visitor's browsing history to those tools.",
    },
    {
      h: "How long we keep it",
      p: "While the shop's subscription is active. After cancellation we delete or return the shop's client list within 30 days, except records we have to keep for tax or to answer a dispute.",
    },
    {
      h: "Your choices",
      p: "You can ask to see your information, correct it, or withdraw consent. Some information is required to run the booking, so withdrawing it may close the service. Write to hello@bookfront.ca or call (855) 772-2650.",
    },
    {
      h: "Cookies",
      p: "The site remembers the language you picked and, on the request form, the answers you already typed, in storage on your device. A person who only looks at the pages is not added to a list. We do not run advertising trackers.",
    },
  ],
  terms: [
    {
      h: "The service",
      p: "Bookfront is a service of Tru Agentic AI Inc. (Alberta, Canada). You send a short request. We build a one-page website with online booking for your shop and host it. You keep your business name, your photos and your client list. We keep the template and the software.",
    },
    {
      h: "How the site is drafted",
      p: "Most of the first draft, including the words and the layout, is produced with AI tools that Bookfront does not own. A person reviews the draft before it is published. AI output can be wrong, incomplete, or out of date. You must check the business name, prices, hours, photos, and any claim before we publish, and again after. We do not promise a site designed entirely by hand, a particular search ranking, or a draft with no mistakes.",
    },
    {
      h: "Price, in Canadian dollars",
      p: "Prices are in Canadian dollars, before GST. Website package: the regular price is $499 to set up and $125 a month. AI receptionist: the regular price is $250 a month with 500 minutes of calls included, plus a $99 one-time setup that is waived when you also have a Bookfront website. Until 31 December 2026, the code CHRISTMAS takes 60% off the website package ($199 to set up, rounded down from $199.60, and $50 a month) and off the AI receptionist with a website ($99 a month, rounded down from $100), or 50% off the AI receptionist on its own ($125 a month). After that date, new customers pay the regular prices. A referral we confirm, meaning another business signs up and names you, takes another 15% off the website launch price: $169 to set up and $42.50 a month. Priority builds, Premium AI, extra minutes, extra texts and the managed domain are never discounted. Your setup and monthly rates are locked for 5 years from the day you go live; after 5 years, renewal is at the then-current rate, and you may cancel before any change.",
    },
    {
      h: "How fast",
      p: "Standard delivery is 7 business days from the day Stripe confirms your payment and we have your services, team and hours, and it is included. Priority delivery aims for 2 business days on that same clock and is $99 once, on top of setup. Business days are Monday to Friday, not statutory holidays in Alberta. These are working targets. If we miss one, the remedy is to finish the site; the 30-day money-back guarantee still applies.",
    },
    {
      h: "What the month includes",
      p: "Hosting, security updates and backups; online booking with no limit on bookings; email reminders; 500 reminder texts a month (extra texts are $15 per 1,000); a calendar feed; two change requests a month; and a free bookfront.ca address. Your site is built in two languages, English and French unless you ask for a different second language; more are quoted. You can connect a domain you already own at no charge, or we can register and manage a standard .ca domain for you for $10 a month. Short, keyword or other premium names can cost more, and we confirm the price before buying. A domain we register is in your business's name and stays yours if you leave. Extra change requests are $25 each. A redesign is a new setup.",
    },
    {
      h: "Payment and cancellation",
      p: "You pay the one-time setup by card at checkout, through Stripe; we do not store card numbers. Ticking the box at checkout means you accept these Terms. Monthly billing starts when your site or AI line goes live. There is no minimum term: cancel anytime from your billing portal or by asking us, and the next charge stops. 30-day money-back guarantee: if you are not happy within 30 days of going live, tell us and we refund your setup and first month in full, no questions asked (feedback is welcome but optional). The site or AI line is switched off when the refund is made. After those 30 days, payments already made are not refunded.",
    },
    {
      h: "Your responsibilities",
      p: "The prices, hours, photos, and claims on the site are yours, including wording an AI tool drafted. You check them before we publish. You confirm that the people you text about their own booking gave a number for that purpose. You will not ask us to store health information.",
    },
    {
      h: "The phone assistant",
      p: "The AI receptionist is available with a Bookfront website or on its own, with no minimum term. Callers hear that they are speaking with an automated assistant. Each plan includes 500 minutes of calls a month and up to 5 calls at the same time, on the Standard model; extra minutes are $0.25 each. The Premium model costs $50 a month more, with extra minutes at $0.40 each. Custom setups are quoted. We email you when you reach 80% of your minutes, and calls are never cut off mid-month. We may move you to a newer model of equal or better quality. It can fail, and a missed call is not a missed-booking guarantee.",
    },
    {
      h: "Text messages",
      p: "Bookfront (Tru Agentic AI Inc.) texts people who sign up with us from (855) 772-2650, only if they tick the optional text-message box on the sign-up form, about that sign-up: request received, details still needed, going live and finished changes. Your shop's appointment texts (confirmations, reminders, and reschedule or cancellation notices) are sent in your shop's name from your shop's own number, only to clients who tick the optional text-message box when they book. Message frequency varies. Message and data rates may apply. Reply STOP at any time to cancel, START to opt back in, or HELP for help; you can also email hello@bookfront.ca or call (855) 772-2650. Carriers are not liable for delayed or undelivered messages. See our Privacy policy and bookfront.ca/messaging.",
    },
    {
      h: "Liability and law",
      p: "We are not liable for lost profit, lost bookings or indirect loss. If we are liable, the limit is the fees you paid us in the month before the claim. Alberta law applies, and the courts of Alberta hear disputes. Questions: hello@bookfront.ca or (855) 772-2650.",
    },
  ],
};

const fr: LegalDocCopy = {
  privacyTitle: "Confidentialité",
  termsTitle: "Conditions",
  updated: "Mis à jour le 4 novembre 2026",
  back: "Retour à Bookfront",
  privacy: [
    {
      h: "Qui nous sommes",
      p: "Bookfront est un service de Tru Agentic AI Inc., une société canadienne établie en Alberta. Nous bâtissons et hébergeons des sites avec réservation en ligne pour des commerces de services locaux. Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650. Cette politique suit la Loi sur la protection des renseignements personnels et les documents électroniques et la Personal Information Protection Act de l'Alberta.",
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
      p: "Les textos de Bookfront viennent de Bookfront (Tru Agentic AI Inc.) au (855) 772-2650. Ils vont seulement aux personnes qui s'inscrivent chez nous et cochent la case facultative des textos du formulaire d'inscription; l'inscription ne l'exige pas. Ce sont des messages de service sur cette inscription : demande reçue, renseignements manquants, mise en ligne et changements terminés. Les textos de rendez-vous d'un commerce à ses clients (une confirmation, des rappels la veille et le matin même, et un avis en cas de report ou d'annulation) viennent du numéro de ce commerce, commencent par son nom et vont seulement aux clients qui cochent la case facultative des textos au moment de réserver. Répondez STOP pour arrêter en tout temps, HELP pour de l'aide, ou START pour vous réinscrire. La fréquence varie et des frais de messagerie et de données peuvent s'appliquer. Aucune information mobile n'est partagée avec des tiers ou des sociétés affiliées à des fins de marketing ou de promotion, et les données et le consentement d'inscription aux textos ne sont jamais partagés avec un tiers. Un texto commercial, comme une offre de retour, part seulement avec un consentement distinct et indique toujours l'expéditeur et comment arrêter. Les détails sont sur notre page des conditions de messagerie à bookfront.ca/messaging. C'est conforme à la Loi canadienne anti-pourriel.",
    },
    {
      h: "Qui nous aide",
      p: "Supabase héberge la base de données. Resend envoie les courriels. Twilio envoie les textos. Stripe prend le paiement. Si un commerce ajoute la réceptionniste IA, Retell traite ces appels. Retell répond aussi aux appels au numéro de Bookfront, et Cal.com planifie les appels avec nous et les ajoute à notre calendrier. Ils traitent l'information seulement pour rendre le service. L'IA dit aux appelants qu'elle est automatisée. Des outils d'IA qui ne nous appartiennent pas peuvent rédiger les mots et la mise en page du site d'un commerce. Nous n'envoyons pas l'historique de navigation d'un visiteur à ces outils.",
    },
    {
      h: "Combien de temps",
      p: "Tant que l'abonnement du commerce est actif. Après l'annulation, nous supprimons ou rendons la liste de clients dans les 30 jours, sauf les dossiers à garder pour l'impôt ou un différend.",
    },
    {
      h: "Vos choix",
      p: "Vous pouvez demander à voir vos renseignements, les corriger ou retirer votre consentement. Certains renseignements sont nécessaires pour la réservation : les retirer peut fermer le service. Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650.",
    },
    {
      h: "Témoins",
      p: "Le site retient la langue choisie et, sur le formulaire, les réponses déjà saisies, dans la mémoire de votre appareil. Une personne qui ne fait que regarder les pages n'est pas ajoutée à une liste. Nous n'utilisons pas de traceurs publicitaires.",
    },
  ],
  terms: [
    {
      h: "Le service",
      p: "Bookfront est un service de Tru Agentic AI Inc. (Alberta, Canada). Vous envoyez une courte demande. Nous bâtissons un site d'une page avec réservation en ligne pour votre commerce et nous l'hébergeons. Vous gardez votre nom, vos photos et votre liste de clients. Nous gardons le modèle et le logiciel.",
    },
    {
      h: "Comment le site est rédigé",
      p: "La plus grande partie de la première version, y compris les mots et la mise en page, est produite avec des outils d'IA qui n'appartiennent pas à Bookfront. Une personne relit la version avant la publication. Le résultat d'une IA peut être faux, incomplet ou périmé. Vous devez vérifier le nom du commerce, les prix, les heures, les photos et toute affirmation avant la publication, puis encore après. Nous ne promettons pas un site dessiné entièrement à la main, un rang précis dans les recherches, ni une version sans erreur.",
    },
    {
      h: "Prix, en dollars canadiens",
      p: "Les prix sont en dollars canadiens, avant la TPS. Forfait site web : le prix régulier est de 499 $ pour la mise en place et de 125 $ par mois. Réceptionniste IA : le prix régulier est de 250 $ par mois avec 500 minutes d'appels incluses, plus une mise en place unique de 99 $ offerte quand vous avez aussi un site Bookfront. Jusqu'au 31 décembre 2026, le code CHRISTMAS retire 60 % du forfait site web (199 $ pour la mise en place, arrondi à la baisse de 199,60 $, et 50 $ par mois) et de la réceptionniste IA avec un site (99 $ par mois, arrondi à la baisse de 100 $), ou 50 % de la réceptionniste IA seule (125 $ par mois). Après cette date, les nouveaux clients paient les prix réguliers. Une recommandation confirmée, c'est-à-dire un autre commerce qui s'inscrit en vous nommant, retire encore 15 % du prix de lancement du site : 169 $ pour la mise en place et 42,50 $ par mois. La mise en ligne prioritaire, l'IA Premium, les minutes et textos supplémentaires et le domaine géré ne sont jamais réduits. Vos tarifs de mise en place et mensuel sont bloqués pendant 5 ans à partir de la mise en ligne; après 5 ans, le renouvellement se fait au tarif alors en vigueur, et vous pouvez annuler avant tout changement.",
    },
    {
      h: "Le délai",
      p: "La livraison standard est de 7 jours ouvrables à partir du jour où Stripe confirme votre paiement et où nous avons vos services, votre équipe et vos heures, et elle est incluse. La livraison prioritaire vise 2 jours ouvrables selon le même calcul et coûte 99 $ une fois, en plus de la mise en place. Les jours ouvrables vont du lundi au vendredi, sauf les jours fériés de l'Alberta. Ce sont des objectifs de travail. Si nous en manquons un, le remède est de terminer le site; la garantie satisfait ou remboursé de 30 jours s'applique toujours.",
    },
    {
      h: "Ce que le mois comprend",
      p: "L'hébergement, les mises à jour de sécurité et les sauvegardes; la réservation en ligne sans limite de rendez-vous; les rappels par courriel; 500 textos de rappel par mois (les textos supplémentaires coûtent 15 $ par 1 000); un flux de calendrier; deux demandes de changement par mois; et une adresse gratuite sur bookfront.ca. Votre site est bâti en deux langues, le français et l'anglais à moins que vous ne demandiez une autre deuxième langue; les langues supplémentaires sont sur devis. Vous pouvez brancher gratuitement un domaine que vous avez déjà, ou nous pouvons enregistrer et gérer pour vous un domaine .ca standard pour 10 $ par mois. Les noms courts, à mots-clés ou autres noms de qualité supérieure peuvent coûter plus cher, et nous confirmons le prix avant l'achat. Un domaine que nous enregistrons est au nom de votre commerce et vous appartient si vous partez. Les demandes de changement supplémentaires coûtent 25 $ chacune. Une refonte est une nouvelle mise en place.",
    },
    {
      h: "Paiement et annulation",
      p: "Vous payez la mise en place unique par carte au moment du paiement, par Stripe; nous ne conservons pas les numéros de carte. Cocher la case au paiement signifie que vous acceptez ces conditions. La facturation mensuelle commence à la mise en ligne de votre site ou de votre ligne IA. Il n'y a pas de durée minimale : annulez en tout temps dans votre portail de facturation ou en nous le demandant, et le prochain paiement est arrêté. Garantie satisfait ou remboursé de 30 jours : si vous n'êtes pas satisfait dans les 30 jours suivant la mise en ligne, dites-le-nous et nous remboursons en entier votre mise en place et votre premier mois, sans poser de questions (vos commentaires sont les bienvenus, mais facultatifs). Le site ou la ligne IA est désactivé au moment du remboursement. Après ces 30 jours, les paiements déjà faits ne sont pas remboursés.",
    },
    {
      h: "Vos responsabilités",
      p: "Les prix, les heures, les photos et les affirmations du site sont les vôtres, y compris un texte rédigé par un outil d'IA. Vous les vérifiez avant la publication. Vous confirmez que les personnes à qui nous écrivons au sujet de leur propre rendez-vous ont donné un numéro pour ça. Vous ne nous demanderez pas de conserver des renseignements de santé.",
    },
    {
      h: "L'assistant téléphonique",
      p: "La réceptionniste IA est offerte avec un site Bookfront ou seule, sans durée minimale. Les appelants entendent qu'ils parlent à une assistante automatisée. Chaque forfait comprend 500 minutes d'appels par mois et jusqu'à 5 appels en même temps, avec le modèle Standard; les minutes supplémentaires coûtent 0,25 $ chacune. Le modèle Premium coûte 50 $ de plus par mois, avec des minutes supplémentaires à 0,40 $ chacune. Les configurations sur mesure sont sur devis. Nous vous écrivons quand vous atteignez 80 % de vos minutes, et les appels ne sont jamais coupés en cours de mois. Nous pouvons passer à un modèle plus récent de qualité égale ou supérieure. Elle peut tomber en panne, et un appel manqué n'est pas une garantie de rendez-vous.",
    },
    {
      h: "Textos",
      p: "Bookfront (Tru Agentic AI Inc.) écrit par texto aux personnes qui s'inscrivent chez nous, à partir du (855) 772-2650, seulement si elles cochent la case facultative des textos du formulaire d'inscription, au sujet de cette inscription : demande reçue, renseignements manquants, mise en ligne et changements terminés. Les textos de rendez-vous de votre commerce (confirmations, rappels, et avis de report ou d'annulation) sont envoyés au nom de votre commerce, à partir de son propre numéro, seulement aux clients qui cochent la case facultative des textos au moment de réserver. La fréquence varie. Des frais de messagerie et de données peuvent s'appliquer. Répondez STOP en tout temps pour annuler, START pour vous réinscrire, ou HELP pour de l'aide; vous pouvez aussi écrire à hello@bookfront.ca ou appeler le (855) 772-2650. Les opérateurs ne sont pas responsables des messages retardés ou non livrés. Voir notre politique de confidentialité et bookfront.ca/messaging.",
    },
    {
      h: "Responsabilité et droit",
      p: "Nous ne sommes pas responsables du profit perdu, des rendez-vous perdus ou d'un dommage indirect. Si nous sommes responsables, le plafond est les frais payés le mois précédant la réclamation. Le droit de l'Alberta s'applique, et les tribunaux de l'Alberta entendent les différends. Questions : hello@bookfront.ca ou (855) 772-2650.",
    },
  ],
};

const es: LegalDocCopy = {
  privacyTitle: "Privacidad",
  termsTitle: "Condiciones",
  updated: "Actualizado el 4 de noviembre de 2026",
  back: "Volver a Bookfront",
  privacy: [
    {
      h: "Quiénes somos",
      p: "Bookfront es un servicio de Tru Agentic AI Inc., una sociedad canadiense con sede en Alberta. Armamos y alojamos sitios con reservas en línea para negocios de servicios locales. Escriba a hello@bookfront.ca o llame al (855) 772-2650. Esta política sigue la ley federal de protección de datos personales de Canadá y la Personal Information Protection Act de Alberta.",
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
      p: "Los textos de Bookfront vienen de Bookfront (Tru Agentic AI Inc.) desde el (855) 772-2650. Van solo a quienes se inscriben con nosotros y marcan la casilla opcional de textos del formulario de inscripción; inscribirse no lo exige. Son mensajes de servicio sobre esa inscripción: solicitud recibida, datos pendientes, puesta en línea y cambios terminados. Los textos de citas de un negocio a sus clientes (una confirmación, recordatorios el día antes y la mañana del día, y un aviso si cambian o cancelan) vienen del número propio de ese negocio, empiezan con su nombre y van solo a clientes que marcan la casilla opcional de textos al reservar. Responda STOP para parar en cualquier momento, HELP para ayuda, o START para volver a inscribirse. La frecuencia varía y pueden aplicar tarifas de mensajes y datos. Ninguna información móvil se comparte con terceros ni afiliados con fines de marketing o promoción, y los datos y el consentimiento de inscripción a textos nunca se comparten con terceros. Un mensaje comercial, como una oferta para volver, sale solo con un consentimiento aparte e indica siempre quién lo envía y cómo detenerlo. Los detalles están en nuestra página de términos de mensajería en bookfront.ca/messaging. Esto sigue la ley canadiense contra el spam.",
    },
    {
      h: "Quién nos ayuda",
      p: "Supabase aloja la base de datos. Resend envía el correo. Twilio envía los textos. Stripe cobra. Si un negocio suma la recepcionista con IA, Retell atiende esas llamadas. Retell también atiende las llamadas al número de Bookfront, y Cal.com programa las llamadas con nosotros y las añade a nuestro calendario. Tratan la información solo para prestar el servicio. La IA dice que es automatizada. Herramientas de IA que no son nuestras pueden redactar las palabras y el diseño del sitio de un negocio. No enviamos el historial de navegación de un visitante a esas herramientas.",
    },
    {
      h: "Cuánto tiempo",
      p: "Mientras la suscripción del negocio está activa. Después de cancelar, borramos o devolvemos la lista de clientes en 30 días, salvo lo que haya que guardar por impuestos o por un reclamo.",
    },
    {
      h: "Sus opciones",
      p: "Puede pedir ver su información, corregirla o retirar el consentimiento. Algunos datos hacen falta para las reservas, así que retirarlos puede cerrar el servicio. Escriba a hello@bookfront.ca o llame al (855) 772-2650.",
    },
    {
      h: "Cookies",
      p: "El sitio recuerda el idioma que eligió y, en el formulario, las respuestas que ya escribió, en la memoria de su aparato. Una persona que solo mira las páginas no se agrega a una lista. No usamos rastreadores de publicidad.",
    },
  ],
  terms: [
    {
      h: "El servicio",
      p: "Bookfront es un servicio de Tru Agentic AI Inc. (Alberta, Canadá). Usted manda un pedido corto. Nosotros armamos un sitio de una página con reservas en línea para su negocio y lo alojamos. Usted se queda con su nombre, sus fotos y su lista de clientes. Nosotros nos quedamos con la plantilla y el software.",
    },
    {
      h: "Cómo se redacta el sitio",
      p: "La mayor parte del primer borrador, incluidas las palabras y el diseño, se produce con herramientas de IA que no son de Bookfront. Una persona revisa el borrador antes de publicarlo. El resultado de una IA puede estar mal, incompleto o desactualizado. Usted debe revisar el nombre del negocio, los precios, los horarios, las fotos y cualquier afirmación antes de que publiquemos, y otra vez después. No prometemos un sitio diseñado por completo a mano, un puesto concreto en las búsquedas, ni un borrador sin errores.",
    },
    {
      h: "Precio, en dólares canadienses",
      p: "Los precios están en dólares canadienses, antes del GST. Paquete de sitio web: el precio regular es $499 de configuración y $125 al mes. Recepcionista IA: el precio regular es $250 al mes con 500 minutos de llamadas incluidos, más una configuración única de $99 que no se cobra si también tiene un sitio de Bookfront. Hasta el 31 de diciembre de 2026, el código CHRISTMAS descuenta 60% del paquete de sitio web ($199 de configuración, redondeado hacia abajo desde $199.60, y $50 al mes) y de la recepcionista IA con un sitio ($99 al mes, redondeado hacia abajo desde $100), o 50% de la recepcionista IA sola ($125 al mes). Después de esa fecha, los clientes nuevos pagan los precios regulares. Una recomendación confirmada, es decir otro negocio que se inscribe y le nombra, descuenta otro 15% del precio de lanzamiento del sitio: $169 de configuración y $42.50 al mes. La entrega prioritaria, la IA Premium, los minutos y mensajes extra y el dominio administrado nunca tienen descuento. Sus precios de configuración y mensual quedan fijos por 5 años desde la publicación; después de 5 años, la renovación es al precio vigente, y puede cancelar antes de cualquier cambio.",
    },
    {
      h: "El plazo",
      p: "La entrega estándar es de 7 días hábiles desde que Stripe confirma su pago y tenemos sus servicios, equipo y horarios, y está incluida. La entrega prioritaria apunta a 2 días hábiles con el mismo cálculo y cuesta $99 una vez, además de la configuración. Los días hábiles son de lunes a viernes, sin contar los feriados de Alberta. Son metas de trabajo. Si no cumplimos una, el remedio es terminar el sitio; la garantía de devolución de 30 días sigue vigente.",
    },
    {
      h: "Qué incluye el mes",
      p: "El alojamiento, las actualizaciones de seguridad y las copias de respaldo; reservas en línea sin límite de citas; recordatorios por correo; 500 mensajes de recordatorio al mes (los mensajes extra cuestan $15 por 1.000); un calendario sincronizado; dos solicitudes de cambio al mes; y una dirección gratis en bookfront.ca. Su sitio se hace en dos idiomas, inglés y francés a menos que pida otro segundo idioma; más idiomas se cotizan. Puede conectar gratis un dominio que ya tenga, o podemos registrar y administrar un dominio .ca estándar por $10 al mes. Los nombres cortos, con palabras clave u otros nombres premium pueden costar más, y confirmamos el precio antes de comprar. Un dominio que registramos queda a nombre de su negocio y sigue siendo suyo si se va. Las solicitudes de cambio extra cuestan $25 cada una. Un rediseño es una configuración nueva.",
    },
    {
      h: "Pago y cancelación",
      p: "Usted paga la configuración única con tarjeta al finalizar la compra, por Stripe; no guardamos números de tarjeta. Marcar la casilla al pagar significa que acepta estas condiciones. La facturación mensual empieza cuando su sitio o su línea de IA se publica. No hay plazo mínimo: cancele cuando quiera desde su portal de facturación o pidiéndonoslo, y el próximo cobro se detiene. Garantía de devolución de 30 días: si no está conforme dentro de los 30 días desde la publicación, avísenos y le devolvemos completa la configuración y el primer mes, sin preguntas (sus comentarios son bienvenidos pero opcionales). El sitio o la línea de IA se desactiva cuando se hace la devolución. Pasados esos 30 días, los pagos ya hechos no se devuelven.",
    },
    {
      h: "Sus responsabilidades",
      p: "Los precios, los horarios, las fotos y lo que dice el sitio son suyos, incluido un texto que redactó una herramienta de IA. Usted los revisa antes de que publiquemos. Usted confirma que las personas a las que escribimos por su propia cita dieron un número para eso. No nos pedirá guardar información de salud.",
    },
    {
      h: "La asistente de teléfono",
      p: "La recepcionista IA está disponible con un sitio de Bookfront o sola, sin plazo mínimo. Quien llama escucha que habla con una asistente automatizada. Cada plan incluye 500 minutos de llamadas al mes y hasta 5 llamadas al mismo tiempo, con el modelo Estándar; los minutos extra cuestan $0.25 cada uno. El modelo Premium cuesta $50 más al mes, con minutos extra a $0.40 cada uno. Las configuraciones a medida se cotizan. Le escribimos cuando llega al 80% de sus minutos, y las llamadas nunca se cortan a mitad de mes. Podemos pasar a un modelo más nuevo de calidad igual o mejor. Puede fallar, y una llamada perdida no es una garantía de cita.",
    },
    {
      h: "Mensajes de texto",
      p: "Bookfront (Tru Agentic AI Inc.) envía textos desde el (855) 772-2650 a quienes se inscriben con nosotros, solo si marcan la casilla opcional de textos del formulario de inscripción, sobre esa inscripción: solicitud recibida, datos pendientes, puesta en línea y cambios terminados. Los textos de citas de su negocio (confirmaciones, recordatorios y avisos de cambio o cancelación) se envían a nombre de su negocio, desde el número propio de su negocio, solo a clientes que marcan la casilla opcional de textos al reservar. La frecuencia varía. Pueden aplicar tarifas de mensajes y datos. Responda STOP en cualquier momento para cancelar, START para volver a inscribirse, o HELP para ayuda; también puede escribir a hello@bookfront.ca o llamar al (855) 772-2650. Los operadores no son responsables de mensajes demorados o no entregados. Vea nuestra política de privacidad y bookfront.ca/messaging.",
    },
    {
      h: "Responsabilidad y ley",
      p: "No respondemos por lucro perdido, citas perdidas o daño indirecto. Si respondemos, el tope es lo que nos pagó el mes anterior al reclamo. Rige la ley de Alberta, y los tribunales de Alberta ven los conflictos. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
};

export const legalCopy: Record<Locale, LegalDocCopy> = { en, fr, es };
