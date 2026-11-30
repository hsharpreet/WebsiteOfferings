import type { Locale } from "@/lib/i18n/types";

const en = {
  title: "Your privacy",
  body: "We use essential cookies to run this site. May we also use optional analytics and ad cookies (Google Analytics and the Meta Pixel) to see what works and measure our ads?",
  acceptAll: "Accept all",
  essentialOnly: "Essential only",
  choose: "Choose",
  saveChoices: "Save choices",
  analyticsLabel: "Analytics",
  analyticsDesc: "Google Analytics to see which pages and buttons are used.",
  adsLabel: "Ads (Meta Pixel)",
  adsDesc: "Measure visits and sign-ups from our ads.",
  privacy: "Privacy policy",
};

const fr: typeof en = {
  title: "Votre vie privée",
  body: "Nous utilisons des témoins essentiels pour faire fonctionner ce site. Pouvons-nous aussi utiliser des témoins facultatifs d'analyse et de publicité (Google Analytics et le Meta Pixel) pour voir ce qui fonctionne et mesurer nos publicités?",
  acceptAll: "Tout accepter",
  essentialOnly: "Essentiels seulement",
  choose: "Choisir",
  saveChoices: "Enregistrer mes choix",
  analyticsLabel: "Analyse",
  analyticsDesc: "Google Analytics pour voir quelles pages et quels boutons servent.",
  adsLabel: "Publicités (Meta Pixel)",
  adsDesc: "Mesurer les visites et inscriptions provenant de nos publicités.",
  privacy: "Politique de confidentialité",
};

const es: typeof en = {
  title: "Su privacidad",
  body: "Usamos cookies esenciales para que este sitio funcione. ¿Podemos usar también cookies opcionales de análisis y anuncios (Google Analytics y el Meta Pixel) para ver qué funciona y medir nuestros anuncios?",
  acceptAll: "Aceptar todo",
  essentialOnly: "Solo esenciales",
  choose: "Elegir",
  saveChoices: "Guardar opciones",
  analyticsLabel: "Análisis",
  analyticsDesc: "Google Analytics para ver qué páginas y botones se usan.",
  adsLabel: "Anuncios (Meta Pixel)",
  adsDesc: "Medir las visitas e inscripciones que vienen de nuestros anuncios.",
  privacy: "Política de privacidad",
};

export type ConsentCopy = typeof en;
export const consentCopy: Record<Locale, ConsentCopy> = { en, fr, es };
