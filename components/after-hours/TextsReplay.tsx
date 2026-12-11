"use client";

import { useAutoReplay } from "@/components/after-hours/use-auto-replay";
import { demoTexts } from "@/lib/booking/texts-demo";
import { useLocale, usePagesCopy } from "@/lib/i18n/context";

/**
 * "How the texts work": the four texts a client gets, shown as phone bubbles that appear one by
 * one (same night slip as the AI receptionist transcript). Autoplays in view, loops after 5 s,
 * static list with reduced motion. The wording comes from lib/booking/texts.ts.
 */
export function TextsReplay({
  id = "how-texts-work",
  title,
  lead,
}: {
  id?: string;
  /** Replace the default heading and intro (the home page does). */
  title?: string;
  lead?: string;
}) {
  const { locale } = useLocale();
  const t = usePagesCopy().ai.textsReplay;
  const texts = demoTexts(locale);
  const { ref, shown, armed, playing, reduced, toggle } = useAutoReplay(texts.length, { stepMs: 2200 });

  return (
    <section id={id} className="ah-night ah-band-tight" aria-labelledby={`${id}-title`}>
      <div className="ah-wrap ah-texts">
        <div className="ah-texts-words">
          <h2 id={`${id}-title`}>{title ?? t.title}</h2>
          <p className="ah-lead">{lead ?? t.lead}</p>
        </div>
        <figure className="ah-slip" ref={ref}>
          <figcaption className="ah-slip-cap">
            <span>{t.caption}</span>
            {!reduced && (
              <button type="button" className="ah-btn ah-btn-line ah-btn-small" onClick={toggle} aria-pressed={playing}>
                {playing ? t.pause : t.replay}
              </button>
            )}
          </figcaption>
          <ol className={`ah-msgs${armed ? " ah-slip-live" : ""}`}>
            {texts.map((m, i) => (
              <li
                key={m.kind}
                className={`ah-msg${i < shown ? " is-on" : ""}${i === shown - 1 ? " is-now" : ""}`}
                data-kind={m.kind}
              >
                <span className="ah-msg-label">{t.steps[i]}</span>
                <p className="ah-msg-bubble">{m.body}</p>
              </li>
            ))}
          </ol>
          <p className="ah-soft ah-small" role="status">
            {reduced ? t.reduced : ""}
          </p>
        </figure>
      </div>
    </section>
  );
}
