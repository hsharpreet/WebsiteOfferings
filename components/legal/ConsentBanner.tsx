"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CONSENT_KEY, makeConsent, parseConsent } from "@/lib/consent";
import { isEmbedPath } from "@/lib/embed-path";
import { useConsentCopy } from "@/lib/i18n/context";

const EVENT = "bookfront-consent";
// Set when storage is blocked (private mode) so the choice still sticks for this visit.
let decidedThisVisit = false;

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function needsChoice(): boolean {
  if (decidedThisVisit) return false;
  try {
    return !parseConsent(localStorage.getItem(CONSENT_KEY));
  } catch {
    return true; // storage blocked: still offer the choice
  }
}

/**
 * Cookie/CASL consent bar. Shows once until the visitor chooses; the choice lives
 * only in their browser (localStorage). Essential cookies always run — this gates
 * optional analytics and, separately, marketing (the Meta Pixel). Declining is as easy
 * as accepting (one tap each, no extra step). Server render never shows it (no storage
 * there), so there is no hydration flash.
 */
export function ConsentBanner() {
  const t = useConsentCopy();
  const pathname = usePathname();
  // Never inside a shop's embedded booking page (/book/*): not our banner to show there.
  const show = useSyncExternalStore(subscribe, needsChoice, () => false) && !isEmbedPath(pathname);

  function decide(analytics: boolean, marketing: boolean) {
    decidedThisVisit = true;
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(makeConsent(analytics, marketing)));
    } catch {
      // Can't persist (private mode) — the flag above honours the choice for this visit.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  if (!show) return null;

  return (
    <div className="consent" role="dialog" aria-label={t.title} aria-live="polite">
      <div className="consent-inner">
        <div className="consent-text">
          <p className="consent-title">{t.title}</p>
          <p className="consent-body">
            {t.body}{" "}
            <Link href="/privacy" className="consent-link">{t.privacy}</Link>
          </p>
        </div>
        <div className="consent-actions">
          <button type="button" className="btn btn-glass consent-btn" onClick={() => decide(false, false)}>
            {t.decline}
          </button>
          <button type="button" className="btn btn-glass consent-btn" onClick={() => decide(true, false)}>
            {t.analyticsOnly}
          </button>
          <button type="button" className="btn btn-primary consent-btn" onClick={() => decide(true, true)}>
            {t.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
