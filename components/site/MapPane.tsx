"use client";

import { useState } from "react";

/**
 * Directions first, map on request. Loading Google Maps only when asked keeps the page fast
 * and avoids sending every visitor's IP to Google on page load.
 */
export function MapPane({ query, label }: { query: string; label: string }) {
  const [showMap, setShowMap] = useState(false);
  const q = encodeURIComponent(query);

  if (showMap) {
    return (
      <iframe
        title={`Map showing ${label}`}
        src={`https://www.google.com/maps?q=${q}&output=embed`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="block h-full min-h-72 w-full rounded-[22px] border-0 [filter:invert(0.9)_hue-rotate(180deg)_saturate(0.6)_brightness(0.95)]"
      />
    );
  }

  return (
    <div className="relative flex h-full min-h-72 flex-col justify-end overflow-hidden rounded-[22px] p-5">
      {/* A quiet street-grid drawing, standing in for the map until it's requested */}
      <svg aria-hidden className="absolute inset-0 h-full w-full opacity-40" preserveAspectRatio="xMidYMid slice" viewBox="0 0 400 300">
        <defs>
          <radialGradient id="pin-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ff4d5e" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ff4d5e" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g stroke="rgba(174,184,200,0.45)" strokeWidth="1" fill="none">
          <path d="M-10 70 L410 40" />
          <path d="M-10 150 L410 130" />
          <path d="M-10 230 L410 215" />
          <path d="M60 -10 L90 310" />
          <path d="M170 -10 L190 310" />
          <path d="M290 -10 L300 310" />
        </g>
        <path d="M-10 270 C 80 240, 140 300, 230 260 S 360 250, 410 270 L410 310 L-10 310 Z" fill="rgba(76,125,255,0.35)" />
        <circle cx="190" cy="138" r="46" fill="url(#pin-glow)" />
        <circle cx="190" cy="138" r="7" fill="#ff4d5e" stroke="#fff" strokeWidth="2.5" />
      </svg>
      <div className="relative flex flex-wrap gap-3">
        <a
          className="btn btn-primary flex-1"
          href={`https://www.google.com/maps/dir/?api=1&destination=${q}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions
        </a>
        <button type="button" className="btn btn-glass flex-1" onClick={() => setShowMap(true)}>
          Show map
        </button>
      </div>
    </div>
  );
}
