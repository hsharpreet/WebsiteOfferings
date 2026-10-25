"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CONSENT_KEY, makeConsent, parseConsent } from "@/lib/consent";
import { useConsentCopy } from "@/lib/i18n/context";

/**
 * Cookie/CASL consent bar. Shows once until the visitor chooses; the choice lives
 * only in their browser (localStorage). Essential cookies always run — this gates
 * optional analytics only. Declining is as easy as accepting (one tap each).
 */
export function ConsentBanner() {
  const t = useConsentCopy();
  const [show, setShow] = useState(false);

  useEffect(() => {
    try {
      if (!parseConsent(localStorage.getItem(CONSENT_KEY))) setShow(true);
    } catch {
      // Storage blocked (private mode): still offer the choice for this visit.
      setShow(true);
    }
  }, []);

  function decide(analytics: boolean) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify(makeConsent(analytics)));
    } catch {
      // Can't persist (private mode) — honour the choice for this view and move on.
    }
    setShow(false);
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
          <button type="button" className="btn btn-glass consent-btn" onClick={() => decide(false)}>
            {t.decline}
          </button>
          <button type="button" className="btn btn-primary consent-btn" onClick={() => decide(true)}>
            {t.accept}
          </button>
        </div>
      </div>
    </div>
  );
}
