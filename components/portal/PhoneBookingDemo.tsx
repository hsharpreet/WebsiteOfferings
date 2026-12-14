"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";

/** Words on the mock booking screen (a picture of /book/royal-fades, not the live page). */
const COPY: Record<Locale, {
  label: string;
  shop: string;
  pick: string;
  services: [string, string][];
  day: string;
  times: string[];
  confirm: string;
  open: string;
}> = {
  en: {
    label: "Phone preview of the Royal Fades booking page. Scroll inside it.",
    shop: "Royal Fades",
    pick: "Pick a service",
    services: [["Haircut", "30 min · $35"], ["Beard trim", "20 min · $20"], ["Cut + beard", "45 min · $50"], ["Kids cut", "30 min · $25"]],
    day: "Pick a time · Fri",
    times: ["9:00", "9:30", "10:30", "11:00", "1:30", "2:00"],
    confirm: "Confirm booking",
    open: "Try the booking demo",
  },
  fr: {
    label: "Aperçu sur téléphone de la page de réservation de Royal Fades. Faites défiler à l'intérieur.",
    shop: "Royal Fades",
    pick: "Choisissez un service",
    services: [["Coupe", "30 min · 35 $"], ["Taille de barbe", "20 min · 20 $"], ["Coupe + barbe", "45 min · 50 $"], ["Coupe enfant", "30 min · 25 $"]],
    day: "Choisissez l'heure · ven.",
    times: ["9 h", "9 h 30", "10 h 30", "11 h", "13 h 30", "14 h"],
    confirm: "Confirmer la réservation",
    open: "Essayer la démo de réservation",
  },
  es: {
    label: "Vista en teléfono de la página de reservas de Royal Fades. Desplácese dentro.",
    shop: "Royal Fades",
    pick: "Elija un servicio",
    services: [["Corte", "30 min · $35"], ["Arreglo de barba", "20 min · $20"], ["Corte + barba", "45 min · $50"], ["Corte infantil", "30 min · $25"]],
    day: "Elija la hora · vie.",
    times: ["9:00", "9:30", "10:30", "11:00", "13:30", "14:00"],
    confirm: "Confirmar reserva",
    open: "Probar la demo de reservas",
  },
};

/**
 * Home hero phone (P17): a phone frame whose screen scrolls through a stacked booking page
 * (services, times, confirm). The screen is a scroll region the visitor can swipe or use with
 * the keyboard; nothing auto-plays, so reduced motion needs no special case. The link under it
 * opens the real demo.
 */
export function PhoneBookingDemo() {
  const { locale } = useLocale();
  const c = COPY[locale];
  return (
    <div className="ah-phone-mock" data-testid="hero-phone">
      <div className="ah-phone-screen" role="region" aria-label={c.label} tabIndex={0}>
        <p className="ah-ph-shop">{c.shop}</p>
        <p className="ah-ph-h">{c.pick}</p>
        <ul className="ah-ph-list">
          {c.services.map(([name, meta], i) => (
            <li key={name} data-on={i === 0 || undefined}>
              <b>{name}</b>
              <span>{meta}</span>
            </li>
          ))}
        </ul>
        <p className="ah-ph-h">{c.day}</p>
        <ul className="ah-ph-times">
          {c.times.map((t, i) => (
            <li key={t} data-on={i === 2 || undefined}>{t}</li>
          ))}
        </ul>
        <p className="ah-ph-confirm">{c.confirm}</p>
      </div>
      <Link href="/book/royal-fades" className="ah-phone-open">
        {c.open} →
      </Link>
    </div>
  );
}
