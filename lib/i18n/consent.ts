import type { Locale } from "@/lib/i18n/types";

const en = {
  title: "Your privacy",
  body: "We use only the cookies needed to run this site. May we also use optional analytics cookies to see what works, and marketing cookies (the Meta Pixel) to measure our ads? Essential cookies stay on either way. You can accept analytics without ads.",
  accept: "Analytics and ads",
  analyticsOnly: "Analytics only",
  decline: "Essential only",
  privacy: "Privacy policy",
};

const fr: typeof en = {
  title: "Votre vie privée",
  body: "Nous utilisons seulement les témoins nécessaires au fonctionnement du site. Pouvons-nous aussi utiliser des témoins d'analyse facultatifs pour voir ce qui fonctionne, et des témoins marketing (le Meta Pixel) pour mesurer nos publicités? Les témoins essentiels restent actifs dans tous les cas. Vous pouvez accepter l'analyse sans les publicités.",
  accept: "Analyse et publicités",
  analyticsOnly: "Analyse seulement",
  decline: "Essentiels seulement",
  privacy: "Politique de confidentialité",
};

const es: typeof en = {
  title: "Su privacidad",
  body: "Usamos solo las cookies necesarias para que el sitio funcione. ¿Podemos usar también cookies de análisis opcionales para ver qué funciona, y cookies de marketing (el Meta Pixel) para medir nuestros anuncios? Las cookies esenciales quedan activas de todos modos. Puede aceptar el análisis sin anuncios.",
  accept: "Análisis y anuncios",
  analyticsOnly: "Solo análisis",
  decline: "Solo esenciales",
  privacy: "Política de privacidad",
};

export type ConsentCopy = typeof en;
export const consentCopy: Record<Locale, ConsentCopy> = { en, fr, es };
