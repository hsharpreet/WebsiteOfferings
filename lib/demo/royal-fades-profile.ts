import type { ShopProfile } from "@/components/booking/ShopBookingPage";

/**
 * Display data for the Royal Fades booking page (P18). Demo only: the cover is the barber photo
 * already in /public/portal, the logo is a text monogram, the names are placeholders.
 */
export const royalFadesProfile: ShopProfile = {
  cover: "/portal/barber.jpg",
  coverAlt: {
    en: "A barber trimming a client's beard with scissors",
    fr: "Un barbier taille la barbe d’un client aux ciseaux",
  },
  monogram: "RF",
  place: "Calgary, AB",
  mapQuery: "Calgary, AB",
  groups: [
    { key: "cuts", serviceIds: ["fresh-fade", "lineup"] },
    { key: "beard", serviceIds: ["beard", "shave"] },
    { key: "kids", serviceIds: ["kids"] },
    { key: "combos", serviceIds: ["fade-beard"] },
  ],
  specialty: {
    owner: { en: "Owner · classic cuts and fades", fr: "Propriétaire · coupes classiques et dégradés" },
    jay: { en: "Skin and taper fades", fr: "Dégradés à blanc et dégradés progressifs" },
    theo: { en: "Beards and hot-towel shaves", fr: "Barbes et rasage à la serviette chaude" },
  },
};

export const PROFILE_BY_SLUG: Record<string, ShopProfile> = { "royal-fades": royalFadesProfile };
