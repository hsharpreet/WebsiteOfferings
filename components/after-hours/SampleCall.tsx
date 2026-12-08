"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useAutoReplay } from "@/components/after-hours/use-auto-replay";
import { usePagesCopy } from "@/lib/i18n/context";

/**
 * The written sample call (no audio). It plays by itself once it scrolls into view, then loops
 * with a 5-second pause after the last line so there is time to read; Pause / Replay stays.
 * With reduced motion the whole call is shown at once and nothing plays. Copy comes from lib/i18n
 * (EN + FR; ES shows English for now, WEB-135).
 */
export function SampleCall() {
  const p = usePagesCopy();
  const a = p.ai;
  const turns = a.sampleTurns;
  const { ref, shown, armed, playing, reduced, toggle } = useAutoReplay(turns.length);

  return (
    <figure id="sample-call" className="ah-slip" ref={ref}>
      <figcaption className="ah-slip-cap">
        <span>{a.sampleCaption}</span>
        {!reduced && (
          <button type="button" className="ah-btn ah-btn-line ah-btn-small" onClick={toggle} aria-pressed={playing}>
            {playing ? a.pause : a.replayAgain}
          </button>
        )}
      </figcaption>
      <ol className={armed ? "ah-slip-live" : undefined}>
        {turns.map((turn, i) => (
          <li
            key={i}
            className={`ah-turn ${turn.who === "AI" ? "ah-turn-ai" : "ah-turn-caller"}${i < shown ? " is-on" : ""}`}
            style={{ "--i": i } as CSSProperties}
          >
            <b>{turn.who}</b>
            <span>{turn.line}</span>
          </li>
        ))}
      </ol>
      <p className="ah-slip-text">
        <b>{a.sampleTextLabel}</b> {a.sampleText}{" "}
        <Link href="/messaging#how-texts-work" className="ah-link">
          {a.textsReplay.seeLink} →
        </Link>
      </p>
      <p className="ah-soft ah-small" role="status">
        {reduced ? a.sampleReduced : ""}
      </p>
    </figure>
  );
}
