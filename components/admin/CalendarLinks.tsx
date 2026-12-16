"use client";

import { useState, useSyncExternalStore } from "react";
import { adminBookingCopy } from "@/lib/i18n/admin-booking";
import { useLocale } from "@/lib/i18n/context";

export interface CalendarLink {
  /** "all" or a staff id. */
  id: string;
  /** Staff name; unused for "all". */
  name: string;
  path: string;
}

const noSubscribe = () => () => {};

/** Subscribe links on /admin/booking/[shop] (WEB-018). `links` is null when the server has no secret. */
export function CalendarLinks({ links }: { links: CalendarLink[] | null }) {
  const t = adminBookingCopy[useLocale().locale];
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");
  const [copied, setCopied] = useState("");

  const copy = async (id: string, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
    } catch {
      setCopied("");
    }
  };

  return (
    <section className="pane admin-panel shopset-section">
      <h2 className="leads-title">{t.calTitle}</h2>
      {links === null ? (
        <p className="leads-sub">{t.calOff}</p>
      ) : (
        <>
          <p className="leads-sub">{t.calPrivate}</p>
          {links.map((link) => {
            const url = `${origin}${link.path}`;
            const label = link.id === "all" ? t.calShop : link.name;
            return (
              <div key={link.id} className="shopset-field">
                <label>
                  <span>{label}</span>
                  <input type="text" readOnly value={url} onFocus={(e) => e.target.select()} />
                </label>
                <button type="button" className="btn" onClick={() => copy(link.id, url)} aria-label={`${t.calCopy}: ${label}`}>
                  {copied === link.id ? t.calCopied : t.calCopy}
                </button>
              </div>
            );
          })}
          <ul className="leads-sub">
            <li>{t.calGoogle}</li>
            <li>{t.calApple}</li>
            <li>{t.calOutlook}</li>
          </ul>
          <p className="leads-sub">{t.calNoReset}</p>
        </>
      )}
    </section>
  );
}
