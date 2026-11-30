"use client";

import { useLocale } from "@/lib/i18n/context";
import { messagingCompareCopy } from "@/lib/i18n/messaging-compare";
import type { Locale } from "@/lib/i18n/types";

interface NumbersProps {
  locale: Locale;
  accountNumber: string;
  bookingNumber: string;
}

/** Side-by-side (stacked at 380 px) comparison of the two Bookfront text numbers. Pure: locale comes in as a prop. */
export function MessagingNumbersView({ locale, accountNumber, bookingNumber }: NumbersProps) {
  const c = messagingCompareCopy[locale];
  const cards = [
    { id: "account", href: "#account-texts", number: accountNumber, ...c.account },
    { id: "booking", href: "#booking-texts", number: bookingNumber, ...c.booking },
  ];
  return (
    <section className="legal-section" id="two-numbers" aria-labelledby="two-numbers-h">
      <h2 id="two-numbers-h">{c.heading}</h2>
      <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => (
          <div key={card.id} data-number-card={card.id} className="min-w-0 rounded-lg border border-[var(--frost-edge)] p-4">
            <h3 className="text-lg font-semibold break-words">
              {card.number} &mdash; {card.title}
            </h3>
            <dl className="mt-3 grid gap-2 text-sm">
              <div><dt className="font-semibold">{c.who}</dt><dd>{card.who}</dd></div>
              <div><dt className="font-semibold">{c.what}</dt><dd>{card.what}</dd></div>
              <div><dt className="font-semibold">{c.where}</dt><dd>{card.where}</dd></div>
            </dl>
            <p className="mt-3 text-sm">
              <a href={card.href} className="text-ice underline">{c.jump}</a>
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-sm">{c.both}</p>
    </section>
  );
}

export function MessagingNumbers(props: Omit<NumbersProps, "locale">) {
  const { locale } = useLocale();
  return <MessagingNumbersView locale={locale} {...props} />;
}

/** Screenshot of the unticked booking-page box, with a caption in the reader's language. */
export function BookingOptInShot({ locale }: { locale: Locale }) {
  const c = messagingCompareCopy[locale];
  return (
    <figure className="mt-3">
      <a href="/twilio/booking-opt-in-888-unticked.png" className="block">
        {/* eslint-disable-next-line @next/next/no-img-element -- full-size, uncropped proof image */}
        <img
          src="/twilio/booking-opt-in-888-unticked.png"
          alt={c.screenshotAlt}
          className="block h-auto w-full rounded-lg border border-[var(--frost-edge)] bg-white"
        />
      </a>
      <figcaption className="mt-2 text-sm">{c.screenshotCaption}</figcaption>
    </figure>
  );
}

export function BookingOptInShotAuto() {
  const { locale } = useLocale();
  return <BookingOptInShot locale={locale} />;
}
