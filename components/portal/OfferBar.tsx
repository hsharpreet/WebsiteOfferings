"use client";

import Link from "next/link";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { usePortalCopy } from "@/lib/i18n/context";

export function OfferBar() {
  const t = usePortalCopy();

  return (
    <div className="portal-offer">
      <span className="portal-offer-brand">
        <CanadaFlag />
        <span className="portal-offer-brand-text">{t.builtIn}</span>
      </span>
      <span className="portal-offer-off">{t.offerKicker}</span>
      <span className="portal-offer-line">{t.offerLine}</span>
      <Link href="/offer" className="portal-offer-terms">{t.offerTerms}</Link>
      <Link href="/offer" className="portal-offer-short">{t.offerShort}</Link>
    </div>
  );
}
