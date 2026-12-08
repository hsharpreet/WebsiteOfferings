"use client";

import { useState, type CSSProperties } from "react";
import { usePagesCopy } from "@/lib/i18n/context";

/**
 * The written sample call (no audio). "Replay" shows it line by line; all of it is on the page
 * without it. Copy comes from lib/i18n (EN + FR; ES shows English for now, WEB-135).
 */
export function SampleCall() {
  const p = usePagesCopy();
  const a = p.ai;
  const [run, setRun] = useState(0);
  const [note, setNote] = useState("");

  const play = () => {
    setRun((n) => n + 1);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setNote(still ? a.sampleReduced : a.samplePlaying);
    const slip = document.getElementById("sample-call");
    slip?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  };

  return (
    <figure id="sample-call" className="ah-slip">
      <figcaption className="ah-slip-cap">
        <span>{a.sampleCaption}</span>
        <button type="button" className="ah-btn ah-btn-line ah-btn-small" onClick={play}>
          {run ? a.replayAgain : a.replay}
        </button>
      </figcaption>
      <ol key={run} className={run ? "ah-slip-play" : undefined}>
        {a.sampleTurns.map((turn, i) => (
          <li
            key={i}
            className={`ah-turn ${turn.who === "AI" ? "ah-turn-ai" : "ah-turn-caller"}`}
            style={{ "--i": i } as CSSProperties}
          >
            <b>{turn.who}</b>
            <span>{turn.line}</span>
          </li>
        ))}
      </ol>
      <p className="ah-slip-text">
        <b>{a.sampleTextLabel}</b> {a.sampleText}
      </p>
      <p className="ah-soft ah-small" role="status">
        {note}
      </p>
    </figure>
  );
}
