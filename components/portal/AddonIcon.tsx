"use client";

import type { ReactNode } from "react";
import { LiveLine } from "@/components/portal/StageMotion";

/** Plain line marks in the same stroke as the SMS, globe and language icons (home page, 2026-11-19). */
const LINE_ICONS: Record<string, ReactNode> = {
  calendar: (
    <>
      <rect x="4" y="5.5" width="16" height="14.5" rx="2.5" />
      <path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5 5" />
    </>
  ),
  tap: (
    <>
      <path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11" />
      <path d="M12 10.5a1.5 1.5 0 0 1 3 0V12a1.5 1.5 0 0 1 3 0v3.5a5.5 5.5 0 0 1-5.5 5.5h-.6a5 5 0 0 1-4.1-2.1L5 15.2a1.5 1.5 0 0 1 2.3-1.9L9 15" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 12.3l2.7 2.7L16 9.6" />
    </>
  ),
  bell: (
    <>
      <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15z" />
      <path d="M10 20.5a2 2 0 0 0 4 0" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </>
  ),
  lock: (
    <>
      <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
      <path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" />
    </>
  ),
};

/** Small looping mark for an add-on. The phone uses the same bars as the receptionist. */
export function AddonIcon({ kind }: { kind: string }) {
  if (kind === "phone") {
    return (
      <span className="addon-ico addon-ico-phone" aria-hidden>
        <LiveLine />
      </span>
    );
  }
  if (kind === "chat") {
    return (
      <span className="addon-ico addon-ico-chat" aria-hidden>
        <i /><i /><i />
      </span>
    );
  }
  if (kind === "star")
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        {/* Official Google "G" mark */}
        <svg viewBox="0 0 48 48" width="22" height="22">
          <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z" />
          <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z" />
          <path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z" />
          <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z" />
        </svg>
      </span>
    );
  if (kind === "camera")
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        {/* Instagram glyph */}
        <svg viewBox="0 0 24 24" width="22" height="22">
          <defs>
            <linearGradient id="ig-grad" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#feda75" />
              <stop offset="0.3" stopColor="#fa7e1e" />
              <stop offset="0.6" stopColor="#d62976" />
              <stop offset="1" stopColor="#962fbf" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#ig-grad)" />
          <circle cx="12" cy="12" r="4.4" fill="none" stroke="#fff" strokeWidth="1.8" />
          <circle cx="17.3" cy="6.7" r="1.2" fill="#fff" />
        </svg>
      </span>
    );
  if (kind === "megaphone") return <span className="addon-ico addon-ico-mega" aria-hidden />;
  if (kind === "sms")
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" />
          <path d="M9.5 8.5h5M9.5 11.5h3.5" />
          <circle cx="12" cy="18" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      </span>
    );
  if (kind === "globe")
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.8 2.6 15.2 0 18M12 3c-2.6 2.8-2.6 15.2 0 18" />
        </svg>
      </span>
    );
  if (kind === "lang")
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 5h9M7.5 3v2M5 5c.6 3.5 3 6.5 6 8M10 5c-.8 3.6-3.4 6.8-6.5 8.2" />
          <path d="M13 21l4-9 4 9M14.4 18h5.2" />
        </svg>
      </span>
    );
  const line = LINE_ICONS[kind];
  if (line)
    return (
      <span className="addon-ico addon-ico-brand" aria-hidden>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          {line}
        </svg>
      </span>
    );
  return (
    <span className="addon-ico addon-ico-ads" aria-hidden>
      <i /><i /><i />
    </span>
  );
}
