import { buildBookingText, formatBookingWhen } from "@/lib/booking/texts";
import type { Locale } from "@/lib/i18n/types";

/**
 * The four sample texts shown in "How the texts work" (r114). The first three are produced by
 * the same `buildBookingText` the real sender uses, so the demo can never drift from what a
 * customer gets. The review request has no template in lib/booking/texts.ts yet: it is demo-only
 * wording, flagged in the UI as "not sent yet".
 */
export const TEXTS_DEMO = {
  shopName: "Northline Barber Co.",
  link: "bookfront.ca/m/x7k2p",
  reviewLink: "bookfront.ca/r/x7k2p",
  date: "2026-12-12",
  startMin: 14 * 60,
  timeZone: "America/Edmonton",
} as const;

const SERVICE: Record<Locale, string> = { en: "Haircut", fr: "Coupe", es: "Corte" };

export interface DemoText {
  kind: "confirmation" | "reminder_24h" | "reminder_2h" | "review";
  body: string;
}

export function demoTexts(
  locale: Locale,
  reviewBody: (shop: string, link: string) => string,
): DemoText[] {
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
    { kind: "review", body: reviewBody(TEXTS_DEMO.shopName, TEXTS_DEMO.reviewLink) },
  ];
}
