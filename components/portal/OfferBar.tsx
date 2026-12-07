"use client";

import Link from "next/link";
import { usePortalCopy } from "@/lib/i18n/context";
import { christmasPromoVisible } from "@/lib/pricing";
import { useOfferNow } from "@/components/portal/use-offer-now";

/** `now` is injectable so tests can hide the promo after COUPON_ENDS_MS. */
export function OfferBar({ now }: { now?: number }) {
  const t = usePortalCopy();
  const at = useOfferNow(now);
  if (!christmasPromoVisible(at)) return null;

  return (
    <div className="ah-offer">
      <div className="ah-wrap">
        <p className="ah-offer-line">
          <Link href="/pricing#codes" className="ah-offer-desktop">
            {t.offerDesk}
          </Link>
          <Link href="/offer" className="ah-offer-phone">
            {t.offerPhone}
          </Link>
        </p>
      </div>
    </div>
  );
}
