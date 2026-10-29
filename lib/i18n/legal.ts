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
  updated: "Updated 29 October 2026",
  back: "Back to Bookfront",
  privacy: [
    {
      h: "Who we are",
      p: "Bookfront is a service of Tru Agentic AI Inc., a Canadian corporation based in Alberta. We build and host websites with online booking for local service shops. Email hello@bookfront.ca or call (855) 772-2650. This policy follows the Personal Information Protection and Electronic Documents Act and Alberta's Personal Information Protection Act.",
    },
    {
      h: "What we collect",
      p: "From a shop owner: name, email, phone, city, business name, services, prices, staff names and hours. From a person who books: name, phone, email and the appointment time. We do not ask for health notes. We do not store card numbers. Stripe processes the payment.",
    },
    {
      h: "Why we collect it",
      p: "To build the site, take bookings, send the confirmation and the reminder texts the person asked for by booking, charge the fees in the terms, and answer support questions. We do not sell personal information.",
    },
    {
      h: "Texts and email",
      p: "Booking messages are service texts about a visit the person requested: a confirmation, reminders the day before and the morning of, and a notice if they reschedule or cancel. Texts come from Bookfront (Tru Agentic AI Inc.). A person opts in by ticking the optional text-message box when they book; booking does not require it. Reply STOP to stop at any time, HELP for help, or START to opt back in. Message frequency varies and message and data rates may apply. No mobile information is shared with third parties or affiliates for marketing or promotional purposes, and text-message opt-in data and consent are never shared with any third party. A marketing text, like a win-back offer, goes out only with separate consent and always says who it is from and how to stop. Full details are on our Messaging terms page at bookfront.ca/messaging. This follows Canada's anti-spam law.",
    },
    {
      h: "Who helps us",
      p: "Supabase hosts the database. Resend sends email. Twilio sends text messages. Stripe takes payment. If a shop adds the AI receptionist, Retell handles those calls. They process information only so we can provide the service. The AI tells callers it is automated. AI tools that we do not own may draft the words and the layout of a shop's site. We do not send a visitor's browsing history to those tools.",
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
      p: "While the launch offer is on the homepage, setup is $199 and the monthly fee is $50. The regular rate, which applies when that offer ends, is $499 to set up and $125 a month. The launch price is 60% off those regular rates, and the setup figure is rounded down from $199.60 to $199. A referral we confirm, meaning another shop signs up and names you, takes another 15% off the launch price: $169 to set up and $42.50 a month. This Christmas holiday rate runs until 31 December 2026 and applies to a Bookfront website. Add-on prices shown at 60% off apply only with that website. A receptionist without a website is quoted on its own. We do not sell it at $99 a month alone. Your setup and monthly rate are locked for 5 years from the day your site goes live: we will not raise them during that period. After 5 years, renewal is at the then-current rate, and you may cancel before any change.",
    },
    {
      h: "How fast",
      p: "Standard delivery is 7 business days from the day you accept the contract and Stripe confirms payment, and it is included. Priority delivery aims for 2 business days on that same clock and is $99 once, on top of setup. Business days are Monday to Friday, not statutory holidays in Alberta. These are working targets. If we miss one, the remedy is to finish the site, not a refund of work already done.",
    },
    {
      h: "What the month includes",
      p: "Two small revision requests, email and text reminders for bookings, unlimited bookings, calendar sync, and a Bookfront subdomain. Your own domain is a CNAME you can add. With a Bookfront website, the AI receptionist is $99 a month extra during this offer, and is not part of the $50. Without a website, we quote it separately. The Google reviews block is included when it is available. Extra revisions are $25 each. A redesign is a new setup.",
    },
    {
      h: "Payment and cancellation",
      p: "Sending the request form does not take a payment and is not a contract. We email you a contract and a Stripe payment link. The build starts only after you accept the contract and Stripe confirms the payment. We do not store card numbers. The setup fee is not refundable once the build has started. The monthly fee starts when the site goes live. You can cancel the month with notice before the next billing date. Cancelling does not refund the setup.",
    },
    {
      h: "Your responsibilities",
      p: "The prices, hours, photos, and claims on the site are yours, including wording an AI tool drafted. You check them before we publish. You confirm that the people you text about their own booking gave a number for that purpose. You will not ask us to store health information.",
    },
    {
      h: "The phone assistant",
      p: "If you add it, callers hear that they are speaking with an automated assistant. It can fail, and a missed call is not a missed-booking guarantee. Minutes over the included 250 are billed at the rate we quote when you add it.",
    },
    {
      h: "Text messages",
      p: "Bookfront (Tru Agentic AI Inc.) sends appointment text messages (confirmations, reminders, and reschedule or cancellation notices) only to people who opt in by ticking the optional text-message box when they book. Message frequency varies with your bookings. Message and data rates may apply. Reply STOP at any time to cancel, START to opt back in, or HELP for help; you can also email hello@bookfront.ca or call (855) 772-2650. Carriers are not liable for delayed or undelivered messages. See our Privacy policy and bookfront.ca/messaging.",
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
  updated: "Mis à jour le 29 octobre 2026",
  back: "Retour à Bookfront",
  privacy: [
    {
      h: "Qui nous sommes",
      p: "Bookfront est un service de Tru Agentic AI Inc., une société canadienne établie en Alberta. Nous bâtissons et hébergeons des sites avec réservation en ligne pour des commerces de services locaux. Écrivez à hello@bookfront.ca ou appelez le (855) 772-2650. Cette politique suit la Loi sur la protection des renseignements personnels et les documents électroniques et la Personal Information Protection Act de l'Alberta.",
    },
    {
      h: "Ce que nous recueillons",
      p: "Du propriétaire : nom, courriel, téléphone, ville, nom du commerce, services, prix, noms du personnel et heures. De la personne qui réserve : nom, téléphone, courriel et l'heure du rendez-vous. Nous ne demandons pas de notes de santé. Nous ne conservons pas les numéros de carte. Stripe traite le paiement.",
    },
    {
      h: "Pourquoi",
      p: "Pour bâtir le site, prendre les rendez-vous, envoyer la confirmation et les rappels demandés par la réservation, facturer les frais des conditions et répondre au soutien. Nous ne vendons pas les renseignements personnels.",
    },
    {
      h: "Textos et courriels",
      p: "Les messages de rendez-vous sont des textos de service pour une visite demandée : une confirmation, des rappels la veille et le matin même, et un avis en cas de report ou d'annulation. Les textos viennent de Bookfront (Tru Agentic AI Inc.). La personne s'inscrit en cochant la case facultative des textos au moment de réserver; la réservation ne l'exige pas. Répondez STOP pour arrêter en tout temps, HELP pour de l'aide, ou START pour vous réinscrire. La fréquence varie et des frais de messagerie et de données peuvent s'appliquer. Aucune information mobile n'est partagée avec des tiers ou des sociétés affiliées à des fins de marketing ou de promotion, et les données et le consentement d'inscription aux textos ne sont jamais partagés avec un tiers. Un texto commercial, comme une offre de retour, part seulement avec un consentement distinct et indique toujours l'expéditeur et comment arrêter. Les détails sont sur notre page des conditions de messagerie à bookfront.ca/messaging. C'est conforme à la Loi canadienne anti-pourriel.",
    },
    {
      h: "Qui nous aide",
      p: "Supabase héberge la base de données. Resend envoie les courriels. Twilio envoie les textos. Stripe prend le paiement. Si un commerce ajoute la réceptionniste IA, Retell traite ces appels. Ils traitent l'information seulement pour rendre le service. L'IA dit aux appelants qu'elle est automatisée. Des outils d'IA qui ne nous appartiennent pas peuvent rédiger les mots et la mise en page du site d'un commerce. Nous n'envoyons pas l'historique de navigation d'un visiteur à ces outils.",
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
      p: "Pendant que l'offre de lancement est sur la page d'accueil, la mise en place est 199 $ et le mois est 50 $. Le tarif régulier, qui s'applique quand l'offre se termine, est 499 $ pour la mise en place et 125 $ par mois. Le prix de lancement est 60 % de moins, et la mise en place est arrondie de 199,60 $ à 199 $. Une référence que nous confirmons, soit un autre commerce qui s'inscrit et vous nomme, enlève encore 15 % au prix de lancement : 169 $ et 42,50 $ par mois. Ce rabais des Fêtes court jusqu'au 31 décembre 2026 et vise un site Bookfront. Les prix d'options à 60 % de rabais s'appliquent seulement avec ce site. Une réceptionniste sans site est devisée à part. Nous ne la vendons pas à 99 $ par mois seule. Votre tarif d'installation et mensuel est bloqué pendant 5 ans à compter de la mise en ligne de votre site : nous ne l'augmenterons pas durant cette période. Après 5 ans, le renouvellement se fait au tarif alors en vigueur, et vous pouvez annuler avant tout changement.",
    },
    {
      h: "Le délai",
      p: "Le délai standard est de 7 jours ouvrables à compter du jour où vous acceptez le contrat et où Stripe confirme le paiement, et il est inclus. La priorité vise 2 jours ouvrables sur la même horloge et coûte 99 $, une fois, en plus de la mise en place. Les jours ouvrables sont du lundi au vendredi, sauf les jours fériés de l'Alberta. Ce sont des cibles. Si nous en manquons une, le recours est de terminer le site, pas de rembourser le travail déjà fait.",
    },
    {
      h: "Ce que le mois comprend",
      p: "Deux petites révisions, les rappels par courriel et texto, les rendez-vous illimités, la synchro du calendrier et un sous-domaine Bookfront. Votre domaine s'ajoute par CNAME. Avec un site Bookfront, la réceptionniste IA est 99 $ par mois de plus pendant cette offre, et elle ne fait pas partie des 50 $. Sans site, nous la devisons à part. Le bloc d'avis Google est inclus quand il est offert. Les révisions supplémentaires sont 25 $. Une refonte est une nouvelle mise en place.",
    },
    {
      h: "Paiement et annulation",
      p: "Envoyer le formulaire ne prend pas de paiement et n'est pas un contrat. Nous vous envoyons un contrat et un lien de paiement Stripe par courriel. Le travail commence seulement après que vous acceptez le contrat et que Stripe confirme le paiement. Nous ne conservons pas les numéros de carte. La mise en place n'est pas remboursable une fois le travail commencé. Le mois commence à la mise en ligne. Vous pouvez annuler le mois avec un avis avant la prochaine facture. Annuler ne rembourse pas la mise en place.",
    },
    {
      h: "Vos responsabilités",
      p: "Les prix, les heures, les photos et les affirmations du site sont les vôtres, y compris un texte rédigé par un outil d'IA. Vous les vérifiez avant la publication. Vous confirmez que les personnes à qui nous écrivons au sujet de leur propre rendez-vous ont donné un numéro pour ça. Vous ne nous demanderez pas de conserver des renseignements de santé.",
    },
    {
      h: "L'assistant téléphonique",
      p: "Si vous l'ajoutez, les appelants entendent qu'ils parlent à un assistant automatisé. Il peut tomber en panne, et un appel manqué n'est pas une garantie de rendez-vous. Les minutes au-delà des 250 incluses sont facturées au taux indiqué quand vous l'ajoutez.",
    },
    {
      h: "Textos",
      p: "Bookfront (Tru Agentic AI Inc.) envoie des textos de rendez-vous (confirmations, rappels, et avis de report ou d'annulation) seulement aux personnes qui s'inscrivent en cochant la case facultative des textos au moment de réserver. La fréquence varie selon vos rendez-vous. Des frais de messagerie et de données peuvent s'appliquer. Répondez STOP en tout temps pour annuler, START pour vous réinscrire, ou HELP pour de l'aide; vous pouvez aussi écrire à hello@bookfront.ca ou appeler le (855) 772-2650. Les opérateurs ne sont pas responsables des messages retardés ou non livrés. Voir notre politique de confidentialité et bookfront.ca/messaging.",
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
  updated: "Actualizado el 29 de octubre de 2026",
  back: "Volver a Bookfront",
  privacy: [
    {
      h: "Quiénes somos",
      p: "Bookfront es un servicio de Tru Agentic AI Inc., una sociedad canadiense con sede en Alberta. Armamos y alojamos sitios con reservas en línea para negocios de servicios locales. Escriba a hello@bookfront.ca o llame al (855) 772-2650. Esta política sigue la ley federal de protección de datos personales de Canadá y la Personal Information Protection Act de Alberta.",
    },
    {
      h: "Qué recogemos",
      p: "Del dueño: nombre, correo, teléfono, ciudad, nombre del negocio, servicios, precios, nombres del equipo y horarios. De quien reserva: nombre, teléfono, correo y la hora de la cita. No pedimos notas de salud. No guardamos números de tarjeta. Stripe procesa el pago.",
    },
    {
      h: "Para qué",
      p: "Para armar el sitio, tomar citas, enviar la confirmación y los recordatorios que la persona pidió al reservar, cobrar lo que dicen las condiciones y contestar el soporte. No vendemos información personal.",
    },
    {
      h: "Mensajes y correo",
      p: "Los mensajes de una cita son textos de servicio sobre una visita que la persona pidió: una confirmación, recordatorios el día antes y la mañana del día, y un aviso si cambia o cancela. Los textos vienen de Bookfront (Tru Agentic AI Inc.). La persona se inscribe marcando la casilla opcional de textos al reservar; reservar no lo exige. Responda STOP para parar en cualquier momento, HELP para ayuda, o START para volver a inscribirse. La frecuencia varía y pueden aplicar tarifas de mensajes y datos. Ninguna información móvil se comparte con terceros ni afiliados con fines de marketing o promoción, y los datos y el consentimiento de inscripción a textos nunca se comparten con terceros. Un mensaje comercial, como una oferta para volver, sale solo con un consentimiento aparte e indica siempre quién lo envía y cómo detenerlo. Los detalles están en nuestra página de términos de mensajería en bookfront.ca/messaging. Esto sigue la ley canadiense contra el spam.",
    },
    {
      h: "Quién nos ayuda",
      p: "Supabase aloja la base de datos. Resend envía el correo. Twilio envía los textos. Stripe cobra. Si un negocio suma la recepcionista con IA, Retell atiende esas llamadas. Tratan la información solo para prestar el servicio. La IA dice que es automatizada. Herramientas de IA que no son nuestras pueden redactar las palabras y el diseño del sitio de un negocio. No enviamos el historial de navegación de un visitante a esas herramientas.",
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
      p: "Mientras la oferta de lanzamiento está en la página de inicio, la apertura es $199 y el mes es $50. La tarifa regular, que aplica cuando esa oferta termina, es $499 de apertura y $125 al mes. El precio de lanzamiento es 60% menos, y la apertura se redondea de $199.60 a $199. Una recomendación que confirmemos, o sea otro negocio que se inscribe y lo nombra, quita otro 15% al precio de lanzamiento: $169 y $42.50 al mes. Este descuento de Navidad corre hasta el 31 de diciembre de 2026 y aplica a un sitio de Bookfront. Los precios de complementos con 60% de descuento aplican solo con ese sitio. Una recepcionista sin sitio se cotiza aparte. No la vendemos a $99 al mes sola. Su tarifa de instalación y mensual queda fija por 5 años desde que su sitio se publica: no la subiremos durante ese período. Después de 5 años, la renovación es a la tarifa vigente, y usted puede cancelar antes de cualquier cambio.",
    },
    {
      h: "El plazo",
      p: "La entrega estándar es de 7 días hábiles desde el día en que usted acepta el contrato y Stripe confirma el pago, y va incluida. La prioridad apunta a 2 días hábiles en ese mismo reloj y cuesta $99, una vez, encima de la apertura. Los días hábiles son de lunes a viernes, sin los feriados de Alberta. Son metas. Si no llegamos, el remedio es terminar el sitio, no devolver el trabajo ya hecho.",
    },
    {
      h: "Qué incluye el mes",
      p: "Dos cambios pequeños, recordatorios por correo y texto, citas sin límite, la sincronización del calendario y un subdominio de Bookfront. Su dominio se apunta con un CNAME. Con un sitio de Bookfront, la recepcionista con IA es $99 al mes extra durante esta oferta, y no entra en los $50. Sin sitio, la cotizamos aparte. El bloque de reseñas de Google entra cuando esté disponible. Los cambios extra son $25. Un rediseño es una apertura nueva.",
    },
    {
      h: "Pago y cancelación",
      p: "Enviar el formulario no cobra y no es un contrato. Le enviamos por correo un contrato y un enlace de pago de Stripe. El trabajo empieza solo después de que usted acepta el contrato y Stripe confirma el pago. No guardamos números de tarjeta. La apertura no se devuelve una vez empezado el trabajo. El mes empieza cuando el sitio se publica. Puede cancelar el mes con aviso antes de la siguiente factura. Cancelar no devuelve la apertura.",
    },
    {
      h: "Sus responsabilidades",
      p: "Los precios, los horarios, las fotos y lo que dice el sitio son suyos, incluido un texto que redactó una herramienta de IA. Usted los revisa antes de que publiquemos. Usted confirma que las personas a las que escribimos por su propia cita dieron un número para eso. No nos pedirá guardar información de salud.",
    },
    {
      h: "La asistente de teléfono",
      p: "Si la suma, quien llama oye que habla con una asistente automatizada. Puede fallar, y una llamada perdida no es una garantía de cita. Los minutos sobre los 250 incluidos se cobran a la tarifa que indiquemos al sumarla.",
    },
    {
      h: "Mensajes de texto",
      p: "Bookfront (Tru Agentic AI Inc.) envía mensajes de texto sobre citas (confirmaciones, recordatorios y avisos de cambio o cancelación) solo a quienes se inscriben marcando la casilla opcional de textos al reservar. La frecuencia varía según sus citas. Pueden aplicar tarifas de mensajes y datos. Responda STOP en cualquier momento para cancelar, START para volver a inscribirse, o HELP para ayuda; también puede escribir a hello@bookfront.ca o llamar al (855) 772-2650. Los operadores no son responsables de mensajes demorados o no entregados. Vea nuestra política de privacidad y bookfront.ca/messaging.",
    },
    {
      h: "Responsabilidad y ley",
      p: "No respondemos por lucro perdido, citas perdidas o daño indirecto. Si respondemos, el tope es lo que nos pagó el mes anterior al reclamo. Rige la ley de Alberta, y los tribunales de Alberta ven los conflictos. Preguntas: hello@bookfront.ca o (855) 772-2650.",
    },
  ],
};

export const legalCopy: Record<Locale, LegalDocCopy> = { en, fr, es };
