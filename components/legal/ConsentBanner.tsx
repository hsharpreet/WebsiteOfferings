"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { CONSENT_KEY, makeConsent, parseConsent } from "@/lib/consent";
import { isEmbedPath } from "@/lib/embed-path";
import { useConsentCopy } from "@/lib/i18n/context";

const EVENT = "bookfront-consent";
// Set when storage is blocked (private mode) so the choice still sticks for this visit.
let decidedThisVisit = false;

/** Reset in-memory visit state (used by unit tests). */
export function resetConsentVisitForTest() {
  decidedThisVisit = false;
}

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
 * Cookie consent bar. Shows once until the visitor chooses; the choice lives only in
 * their browser (localStorage). Essential cookies always run — this gates optional
 * analytics (GA4) and, separately, marketing (the Meta Pixel).
 * Two equal-size, equal-prominence buttons ("Essential only" and "Accept all") satisfy
 * Quebec Law 25 and Google Consent Mode v2, plus a small "Choose" toggle for granular
 * analytics / ads selection. Server render never shows it, avoiding hydration flash.
 */
export function ConsentBanner() {
  const t = useConsentCopy();
  const pathname = usePathname();
  // Never inside a shop's embedded booking page (/book/*) or manage link (/m/*).
  const show = useSyncExternalStore(subscribe, needsChoice, () => false) && !isEmbedPath(pathname);
  const [choosing, setChoosing] = useState(false);
  const [analyticsOn, setAnalyticsOn] = useState(false);
  const [adsOn, setAdsOn] = useState(false);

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
        <div className="consent-main">
          <div className="consent-text">
            <p className="consent-title">{t.title}</p>
            <p className="consent-body">
              {t.body}{" "}
              <Link href="/privacy" className="consent-link">{t.privacy}</Link>
            </p>
          </div>
          <div className="consent-actions">
            <div className="consent-buttons">
              <button
                type="button"
                className="btn btn-primary consent-btn"
                onClick={() => decide(false, false)}
              >
                {t.essentialOnly}
              </button>
              <button
                type="button"
                className="btn btn-primary consent-btn"
                onClick={() => decide(true, true)}
              >
                {t.acceptAll}
              </button>
            </div>
            <button
              type="button"
              className="consent-choose"
              aria-expanded={choosing}
              aria-controls="consent-custom-panel"
              onClick={() => setChoosing((prev) => !prev)}
            >
              {t.choose}
            </button>
          </div>
        </div>

        {choosing && (
          <div id="consent-custom-panel" className="consent-custom">
            <div className="consent-options">
              <label className="consent-option">
                <input
                  type="checkbox"
                  checked={analyticsOn}
                  onChange={(e) => setAnalyticsOn(e.target.checked)}
                />
                <span>
                  <strong>{t.analyticsLabel}</strong> — {t.analyticsDesc}
                </span>
              </label>
              <label className="consent-option">
                <input
                  type="checkbox"
                  checked={adsOn}
                  onChange={(e) => setAdsOn(e.target.checked)}
                />
                <span>
                  <strong>{t.adsLabel}</strong> — {t.adsDesc}
                </span>
              </label>
            </div>
            <button
              type="button"
              className="btn btn-glass consent-save"
              onClick={() => decide(analyticsOn, adsOn)}
            >
              {t.saveChoices}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
