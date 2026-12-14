"use client";

import Link from "next/link";
import { useLocale } from "@/lib/i18n/context";
import type { Locale } from "@/lib/i18n/types";

/** Words on the mock booking screen (a picture of /book/royal-fades, not the live page). */
const COPY: Record<Locale, {
  label: string;
  shop: string;
  place: string;
  open: string;
  call: string;
  directions: string;
  hours: string;
  hoursRows: [string, string][];
  services: string;
  book: string;
  items: [string, string][];
  team: string;
  barbers: [string, string][];
  openDemo: string;
}> = {
  en: {
    label: "Phone preview of the Royal Fades booking page. Scroll inside it.",
    shop: "Royal Fades",
    place: "Calgary, AB",
    open: "Open now",
    call: "Call",
    directions: "Directions",
    hours: "Hours",
    hoursRows: [["Tue–Wed", "10 am – 7 pm"], ["Thu–Fri", "10 am – 8 pm"], ["Sat", "9 am – 5 pm"]],
    services: "Services",
    book: "Book",
    items: [["Fresh fade", "45 min · $40"], ["Beard trim", "20 min · $20"], ["Fade + beard", "60 min · $55"], ["Kids fade", "30 min · $25"]],
    team: "Our barbers",
    barbers: [["SA", "Sam"], ["JA", "Jay"], ["TH", "Theo"]],
    openDemo: "Try the booking demo",
  },
  fr: {
    label: "Aperçu sur téléphone de la page de réservation de Royal Fades. Faites défiler à l'intérieur.",
    shop: "Royal Fades",
    place: "Calgary (Alb.)",
    open: "Ouvert",
    call: "Appeler",
    directions: "Itinéraire",
    hours: "Heures",
    hoursRows: [["Mar.–mer.", "10 h – 19 h"], ["Jeu.–ven.", "10 h – 20 h"], ["Sam.", "9 h – 17 h"]],
    services: "Services",
    book: "Réserver",
    items: [["Dégradé", "45 min · 40 $"], ["Taille de barbe", "20 min · 20 $"], ["Dégradé + barbe", "60 min · 55 $"], ["Dégradé enfant", "30 min · 25 $"]],
    team: "Nos barbiers",
    barbers: [["SA", "Sam"], ["JA", "Jay"], ["TH", "Theo"]],
    openDemo: "Essayer la démo de réservation",
  },
  es: {
    label: "Vista en teléfono de la página de reservas de Royal Fades. Desplácese dentro.",
    shop: "Royal Fades",
    place: "Calgary, AB",
    open: "Abierto",
    call: "Llamar",
    directions: "Cómo llegar",
    hours: "Horario",
    hoursRows: [["Mar–mié", "10:00 – 19:00"], ["Jue–vie", "10:00 – 20:00"], ["Sáb", "9:00 – 17:00"]],
    services: "Servicios",
    book: "Reservar",
    items: [["Degradado", "45 min · $40"], ["Arreglo de barba", "20 min · $20"], ["Degradado + barba", "60 min · $55"], ["Corte infantil", "30 min · $25"]],
    team: "Nuestros barberos",
    barbers: [["SA", "Sam"], ["JA", "Jay"], ["TH", "Theo"]],
    openDemo: "Probar la demo de reservas",
  },
};

/**
 * Home hero phone (P17, P18): a phone frame whose screen scrolls through the Royal Fades booking page
 * (cover photo, shop card, hours, services with Book buttons, team). The screen is a scroll region the
 * visitor can swipe or use with the keyboard; nothing auto-plays, so reduced motion needs no special
 * case. The link under it opens the real demo.
 */
export function PhoneBookingDemo() {
  const { locale } = useLocale();
  const c = COPY[locale];
  return (
    <div className="ah-phone-mock" data-testid="hero-phone">
      <div className="ah-phone-screen" role="region" aria-label={c.label} tabIndex={0}>
        <div className="ah-ph-cover" style={{ backgroundImage: "url(/portal/barber.jpg)" }} aria-hidden />
        <div className="ah-ph-card">
          <span className="ah-ph-logo" aria-hidden>RF</span>
          <p className="ah-ph-shop">{c.shop}</p>
          <p className="ah-ph-place">{c.place} · {c.open}</p>
          <p className="ah-ph-btns"><b>{c.call}</b><b>{c.directions}</b></p>
        </div>
        <p className="ah-ph-h">{c.hours}</p>
        <ul className="ah-ph-rows">
          {c.hoursRows.map(([d, h]) => (
            <li key={d}><span>{d}</span><span>{h}</span></li>
          ))}
        </ul>
        <p className="ah-ph-h">{c.services}</p>
        <ul className="ah-ph-list">
          {c.items.map(([name, meta]) => (
            <li key={name}>
              <span><b>{name}</b><i>{meta}</i></span>
              <em>{c.book}</em>
            </li>
          ))}
        </ul>
        <p className="ah-ph-h">{c.team}</p>
        <ul className="ah-ph-team">
          {c.barbers.map(([ini, name]) => (
            <li key={name}><span aria-hidden>{ini}</span>{name}</li>
          ))}
        </ul>
      </div>
      <Link href="/book/royal-fades" className="ah-phone-open">
        {c.openDemo} →
      </Link>
    </div>
  );
}
