"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";

const COPY = {
  en: { title: "Call us to book", body: "Online booking is paused right now.", link: "Book online", none: "Please contact the shop to book." },
  fr: { title: "Appelez-nous pour réserver", body: "La réservation en ligne est suspendue pour le moment.", link: "Réserver en ligne", none: "Veuillez communiquer avec le commerce pour réserver." },
  es: { title: "Llámenos para reservar", body: "La reserva en línea está en pausa por ahora.", link: "Reservar en línea", none: "Comuníquese con el local para reservar." },
};

/** What /book/<shop> shows while the kill switch is on (WEB-089 step 8). */
export function BookingOff({ slug, name, phone, bookingUrl }: { slug: string; name: string; phone: string; bookingUrl: string | null }) {
  const lang = useSearchParams().get("lang");
  const t = COPY[lang === "fr" || lang === "es" ? lang : "en"];
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The embed script sizes the frame from this message.
    if (ref.current && window.parent !== window) {
      window.parent.postMessage({ type: "bookfront:height", slug, height: Math.ceil(ref.current.scrollHeight) }, "*");
    }
  }, [slug]);
  const button = "flex min-h-12 items-center justify-center rounded-xl px-4 font-semibold";
  return (
    <div ref={ref} className="mx-auto flex max-w-md flex-col gap-3 bg-white p-4 text-center text-slate-900">
      <p className="text-sm text-slate-600">{name}</p>
      <h1 className="text-xl font-semibold">{t.title}</h1>
      <p>{t.body}</p>
      {bookingUrl && (
        <a className={`${button} bg-slate-900 text-white`} href={bookingUrl} target="_blank" rel="noopener noreferrer">
          {t.link}
        </a>
      )}
      {phone ? (
        <a className={`${button} border border-slate-300`} href={`tel:${phone.replace(/[^\d+]/g, "")}`}>
          {phone}
        </a>
      ) : (
        !bookingUrl && <p>{t.none}</p>
      )}
    </div>
  );
}
