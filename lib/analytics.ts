/**
 * Google Analytics 4, loaded only after the visitor accepts analytics on the consent banner,
 * and only on the live site (never the test site or a demo shop's subdomain).
 * The measurement ID is public (it is in the page source of any site that uses GA).
 * Empty = analytics is off.
 */
export const GA_MEASUREMENT_ID: string = "G-EPWLW6BHQG";

/** Hosts that are measured. */
export const ANALYTICS_HOSTS = ["bookfront.ca", "www.bookfront.ca"];

type Gtag = (...args: unknown[]) => void;

/** Records an event if analytics is running; does nothing otherwise. Never pass personal details. */
export function track(event: string, params: Record<string, string | number> = {}): void {
  if (typeof window === "undefined") return;
  const gtag = (window as unknown as { gtag?: Gtag }).gtag;
  if (gtag) gtag("event", event, params);
}
