"use client";

import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";

export function FlipCard({
  front,
  back,
  hint,
  backLabel,
  className = "",
  autoCloseMs = 0,
}: {
  front: ReactNode;
  back: ReactNode;
  hint: string;
  backLabel: string;
  className?: string;
  /** Close this tile on its own, counted from the moment it was opened. */
  autoCloseMs?: number;
}) {
  const [open, setOpen] = useState(false);
  const backId = useId();
  const timer = useRef<number | null>(null);

  function clearTimer() {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  }

  function openCard() {
    setOpen(true);
    clearTimer();
    if (autoCloseMs > 0) {
      timer.current = window.setTimeout(() => setOpen(false), autoCloseMs);
    }
  }

  function closeCard() {
    clearTimer();
    setOpen(false);
  }

  useEffect(() => () => clearTimer(), []);

  function onBackClick(event: MouseEvent) {
    if ((event.target as HTMLElement).closest("a")) return;
    closeCard();
  }

  return (
    <div className={`flip${open ? " is-open" : ""} ${className}`}>
      <div className="flip-inner">
        <div className="flip-face flip-front">
          <button
            type="button"
            className="flip-hit"
            aria-expanded={open}
            aria-controls={backId}
            tabIndex={open ? -1 : 0}
            onClick={openCard}
          >
            {front}
            <span className="flip-hint">{hint}</span>
          </button>
        </div>
        <div
          className="flip-face flip-back"
          id={backId}
          role="button"
          tabIndex={open ? 0 : -1}
          onClick={onBackClick}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              closeCard();
            }
          }}
        >
          <div className="flip-back-body">{back}</div>
          <span className="flip-hint">{backLabel}</span>
        </div>
      </div>
    </div>
  );
}
