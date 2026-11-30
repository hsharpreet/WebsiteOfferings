"use client";

import { useEffect, useState } from "react";

type PauseState = {
  available: boolean;
  paused: boolean;
  count: number;
  updatedAt: string | null;
  updatedBy: string | null;
};

function pausedOn(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Edmonton",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/**
 * Shared weekday call-list pause switch used on both /leads and /admin (WEB-066 + WEB-081).
 * Single source of truth: app_settings.leads_daily_paused, accessed via /api/leads/daily on /leads
 * or /api/admin/daily on /admin so the two password cookies stay completely separate.
 */
export function DailyPauseSwitch({ endpoint = "/api/leads/daily" }: { endpoint?: string }) {
  const [state, setState] = useState<PauseState | "loading" | "error">("loading");
  const [note, setNote] = useState("");

  useEffect(() => {
    let gone = false;
    void fetch(endpoint, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error(String(res.status));
        const json = (await res.json()) as PauseState;
        if (!gone) setState(json);
      })
      .catch(() => {
        if (!gone) setState("error");
      });
    return () => {
      gone = true;
    };
  }, [endpoint]);

  const flip = async () => {
    if (state === "loading" || state === "error" || !state.available) return;
    setNote("");
    const next = !state.paused;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paused: next }),
    });
    if (res.status === 503) {
      setState({ ...state, available: false, paused: false });
      return;
    }
    if (!res.ok) {
      setNote("Could not save that. Try again.");
      return;
    }
    setState((await res.json()) as PauseState);
  };

  const known = state !== "loading" && state !== "error" ? state : null;
  const unavailable = state === "error" || (known !== null && !known.available);
  const paused = known?.paused === true;
  const count = known?.count ?? 30;
  const label = state === "loading" ? "…" : unavailable ? "unavailable" : paused ? "Paused" : "On";

  return (
    <section className="pane leads-pause" aria-label="Daily new businesses">
      <div className="leads-pause-row">
        <p className="leads-pause-label">
          Daily new businesses: <strong>{label}</strong>
        </p>
        {known?.available && (
          <button
            type="button"
            role="switch"
            aria-checked={!paused}
            className="btn btn-glass leads-pause-btn"
            onClick={() => void flip()}
          >
            {paused ? "Turn on" : "Pause"}
          </button>
        )}
      </div>
      <p className="leads-sub">
        Adds {count} {count === 1 ? "business" : "businesses"} each weekday at 7:30 AM Alberta time
      </p>
      {paused && known?.updatedAt && (
        <p className="leads-sub">
          Paused on {pausedOn(known.updatedAt)} by {known.updatedBy || "leads dashboard"}
        </p>
      )}
      {note && (
        <p className="onb-problems" role="alert">
          {note}
        </p>
      )}
    </section>
  );
}
