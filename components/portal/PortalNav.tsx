"use client";

import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { usePortalCopy } from "@/lib/i18n/context";

export function PortalNav({ demoHref, showRequest = true }: { demoHref: string; showRequest?: boolean }) {
  const t = usePortalCopy();

  return (
    <header className="portal-nav">
      <Link href="/" className="display text-xl text-ice portal-nav-brand text-shimmer">
        Bookfront
      </Link>
      <div className="portal-nav-tools">
        <LanguageSwitch />
        <a className="portal-nav-call" href={t.phoneHref}>
          <span className="portal-nav-call-kicker">{t.callForDetails}</span>
          <span className="portal-nav-call-num">{t.phoneDisplay}</span>
        </a>
      </div>
      <div className="portal-nav-actions">
        <a href={demoHref} className="btn btn-glass text-sm">
          {t.seeDemo}
        </a>
        {showRequest && (
          <Link href="/request" className="btn btn-primary text-sm">
            {t.getSite}
          </Link>
        )}
      </div>
    </header>
  );
}
