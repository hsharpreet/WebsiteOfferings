"use client";

import { useEffect, useRef } from "react";
import { canTrackNow, purchaseEvent, trackMeta } from "@/lib/meta-pixel";

const EVENT = "bookfront-consent";

/**
 * Purchase on the thank-you page and on /onboarding, after a paid Checkout session.
 * Same session id both times, so Meta counts one purchase. No name, email, or phone.
 */
export function PurchaseEvent({ eventId, value }: { eventId: string; value: number }) {
  const fired = useRef(false);

  useEffect(() => {
    const send = () => {
      if (fired.current) return;
      const event = purchaseEvent(value, eventId);
      if (!event || !canTrackNow()) return;
      fired.current = true;
      trackMeta(event);
    };
    send();
    window.addEventListener(EVENT, send);
    return () => window.removeEventListener(EVENT, send);
  }, [eventId, value]);

  return null;
}
