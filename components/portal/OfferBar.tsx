"use client";

import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { usePortalCopy } from "@/lib/i18n/context";

export function OfferBar() {
  const t = usePortalCopy();

  return (
    <div className="portal-offer">
      <span className="portal-offer-brand">
        <CanadaFlag />
        {t.builtIn}
      </span>
      <span className="portal-offer-off">{t.offerKicker}</span>
      <span className="portal-offer-line">{t.offerLine}</span>
    </div>
  );
}
