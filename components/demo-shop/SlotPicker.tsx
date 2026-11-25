"use client";

import { useEffect, useState } from "react";
import type { BookingLocale } from "@/lib/demo-shop/reminders";
import type { SlotDay } from "@/lib/demo-shop/slots";

/** How many days show before "More dates". */
const FIRST_DAYS = 5;

const EN_LABELS = {
  loading: "Loading open times…",
  failed: "We could not load the open times. Please refresh the page, or email hello@bookfront.ca.",
  empty: "No open times in the next three weeks. Please email hello@bookfront.ca.",
  more: "More dates",
  day: "Day",
  times: "Times",
  zone: "All times are Alberta time (Mountain).",
};

/** Day chips (the first five, then "More dates"), then time chips. Times arrive already labelled in Alberta time by the server. */
export function SlotPicker({
  value,
  onChange,
  type = "call_15",
  locale = "en",
  labels,
}: {
  value: string;
  onChange: (iso: string, label: string) => void;
  /** The 15-minute call omits this and keeps today's picker. */
  type?: "call_15" | "appt_30";
  locale?: BookingLocale;
  labels?: typeof EN_LABELS;
}) {
  const copy = labels ?? EN_LABELS;
  const [days, setDays] = useState<SlotDay[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState("");
  const [allDays, setAllDays] = useState(false);

  useEffect(() => {
    let live = true;
    const q = new URLSearchParams();
    if (type === "appt_30") {
      q.set("type", "appt_30");
      if (locale === "fr" || locale === "es") q.set("lang", locale);
    }
    const query = q.toString();
    fetch(`/api/demo-shop/slots${query ? `?${query}` : ""}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json: { days: SlotDay[] }) => {
        if (!live) return;
        setDays(json.days);
        setDay((current) => current || json.days[0]?.date || "");
      })
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [type, locale]);

  if (failed) return <p className="ds-note" role="alert">{copy.failed}</p>;
  if (!days) return <p className="ds-note">{copy.loading}</p>;
  if (days.length === 0) return <p className="ds-note">{copy.empty}</p>;

  const active = days.find((d) => d.date === day) ?? days[0];
  const shown = allDays ? days : days.slice(0, FIRST_DAYS);

  return (
    <div>
      <div className="ds-days" role="tablist" aria-label={copy.day}>
        {shown.map((d) => (
          <button
            key={d.date}
            type="button"
            role="tab"
            aria-selected={d.date === active.date}
            className={`ds-chip${d.date === active.date ? " is-on" : ""}`}
            onClick={() => setDay(d.date)}
          >
            {d.label}
          </button>
        ))}
        {!allDays && days.length > FIRST_DAYS && (
          <button type="button" className="ds-chip ds-more" onClick={() => setAllDays(true)}>
            {copy.more}
          </button>
        )}
      </div>
      <div className="ds-times" role="radiogroup" aria-label={`${copy.times} ${active.label}`}>
        {active.slots.map((s) => (
          <button
            key={s.iso}
            type="button"
            role="radio"
            aria-checked={value === s.iso}
            className={`ds-chip ds-time${value === s.iso ? " is-on" : ""}`}
            onClick={() => onChange(s.iso, `${active.label} at ${s.time}`)}
          >
            {s.time}
          </button>
        ))}
      </div>
      <p className="ds-note">{copy.zone}</p>
    </div>
  );
}
