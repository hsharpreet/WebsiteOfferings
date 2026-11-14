"use client";

import { useEffect, useState } from "react";
import type { SlotDay } from "@/lib/demo-shop/slots";

/** How many days show before "More dates". */
const FIRST_DAYS = 5;

/** Day chips (the first five, then "More dates"), then time chips. Times arrive already labelled in Alberta time by the server. */
export function SlotPicker({ value, onChange }: { value: string; onChange: (iso: string, label: string) => void }) {
  const [days, setDays] = useState<SlotDay[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [day, setDay] = useState("");
  const [allDays, setAllDays] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/demo-shop/slots", { cache: "no-store" })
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
  }, []);

  if (failed) return <p className="ds-note" role="alert">We could not load the open times. Please refresh the page, or email hello@bookfront.ca.</p>;
  if (!days) return <p className="ds-note">Loading open times…</p>;
  if (days.length === 0) return <p className="ds-note">No open times in the next three weeks. Please email hello@bookfront.ca.</p>;

  const active = days.find((d) => d.date === day) ?? days[0];
  const shown = allDays ? days : days.slice(0, FIRST_DAYS);

  return (
    <div>
      <div className="ds-days" role="tablist" aria-label="Day">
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
            More dates
          </button>
        )}
      </div>
      <div className="ds-times" role="radiogroup" aria-label={`Times on ${active.label}, Alberta time`}>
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
      <p className="ds-note">All times are Alberta time (Mountain).</p>
    </div>
  );
}
