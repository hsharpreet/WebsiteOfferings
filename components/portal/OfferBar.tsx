"use client";

import Link from "next/link";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { usePortalCopy } from "@/lib/i18n/context";
import { christmasPromoVisible } from "@/lib/pricing";
import { useOfferNow } from "@/components/portal/use-offer-now";

/** `now` is injectable so tests can hide the promo after COUPON_ENDS_MS. */
export function OfferBar({ now }: { now?: number }) {
  const t = usePortalCopy();
  const at = useOfferNow(now);
  if (!christmasPromoVisible(at)) return null;

  return (
    <div className="portal-offer">
      <span className="portal-offer-brand">
        <CanadaFlag />
        <span className="portal-offer-brand-text">{t.builtIn}</span>
      </span>
      <span className="portal-offer-off">{t.offerKicker}</span>
      <span className="portal-offer-line">{t.offerLine}</span>
      <span className="portal-offer-rise">{t.offerPricesRise}</span>
      <Link href="/offer" className="portal-offer-terms">{t.offerTerms}</Link>
      <Link href="/offer" className="portal-offer-short">{t.offerShort}</Link>
    </div>
  );
}
