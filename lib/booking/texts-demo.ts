import { buildBookingText, formatBookingWhen } from "@/lib/booking/texts";
import type { Locale } from "@/lib/i18n/types";

/**
 * The four sample texts shown in "How the texts work" (r114). All four are produced by the same
 * `buildBookingText` the real sender uses, so the demo can never drift from the real wording.
 * The review link is made up, in the shape of a Google "write a review" link.
 */
export const TEXTS_DEMO = {
  shopName: "Northline Barber Co.",
  firstName: "Sam",
  link: "bookfront.ca/m/x7k2p",
  reviewLink: "https://g.page/r/northline-demo/review",
  date: "2026-12-12",
  startMin: 14 * 60,
  timeZone: "America/Edmonton",
} as const;

const SERVICE: Record<Locale, string> = { en: "Haircut", fr: "Coupe", es: "Corte" };

export interface DemoText {
  kind: "confirmation" | "reminder_24h" | "reminder_2h" | "review";
  body: string;
}

export function demoTexts(locale: Locale): DemoText[] {
  const ctx = {
    shopName: TEXTS_DEMO.shopName,
    serviceName: SERVICE[locale],
    durationMin: 30,
    when: formatBookingWhen(TEXTS_DEMO.date, TEXTS_DEMO.startMin, TEXTS_DEMO.timeZone, locale),
    manageLink: TEXTS_DEMO.link,
    locale,
    confirmed: false,
  };
  return [
    { kind: "confirmation", body: buildBookingText("confirmation", ctx) },
    { kind: "reminder_24h", body: buildBookingText("reminder_24h", ctx) },
    { kind: "reminder_2h", body: buildBookingText("reminder_2h", ctx) },
    {
      kind: "review",
      // Never null here: the demo always has a review link.
      body: buildBookingText("review", {
        shopName: TEXTS_DEMO.shopName,
        firstName: TEXTS_DEMO.firstName,
        reviewUrl: TEXTS_DEMO.reviewLink,
        locale,
      })!,
    },
  ];
}
