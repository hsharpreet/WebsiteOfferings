import type { Locale } from "@/lib/i18n/types";

const en = {
  title: "Your privacy",
  body: "We use only the cookies needed to run this site. May we also use optional analytics cookies to see what works and improve it? Essential cookies stay on either way.",
  accept: "Accept analytics",
  decline: "Essential only",
  privacy: "Privacy policy",
};

const fr: typeof en = {
  title: "Votre vie privée",
  body: "Nous utilisons seulement les témoins nécessaires au fonctionnement du site. Pouvons-nous aussi utiliser des témoins d'analyse facultatifs pour voir ce qui fonctionne et l'améliorer? Les témoins essentiels restent actifs dans tous les cas.",
  accept: "Accepter l'analyse",
  decline: "Essentiels seulement",
  privacy: "Politique de confidentialité",
};

const es: typeof en = {
  title: "Su privacidad",
  body: "Usamos solo las cookies necesarias para que el sitio funcione. ¿Podemos usar también cookies de análisis opcionales para ver qué funciona y mejorarlo? Las cookies esenciales quedan activas de todos modos.",
  accept: "Aceptar análisis",
  decline: "Solo esenciales",
  privacy: "Política de privacidad",
};

export type ConsentCopy = typeof en;
export const consentCopy: Record<Locale, ConsentCopy> = { en, fr, es };
