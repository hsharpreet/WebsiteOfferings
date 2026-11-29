/**
 * Resolves header and mobile-bar booking/fallback actions for a TenantSite (WEB-085 step 14).
 *
 * Rules:
 * 1. If `site.bookingUrl` is a valid http(s) URL -> open it in a new tab (`rel="noopener"`), EN/FR/ES label.
 * 2. Else if `site.isDemo` -> keep the interactive demo BookingSheet button.
 * 3. Else (client site without `bookingUrl`) -> call (`tel:`) / directions (Google Maps) fallback.
 */
import type { SiteChrome } from "@/lib/i18n/chrome";
import type { TenantSite } from "@/lib/site/types";

export interface SiteActionLink {
  href: string;
  label: string;
  newTab: boolean;
}

export type SiteActions =
  | {
      mode: "booking_url";
      header: SiteActionLink;
      mobile: [SiteActionLink];
    }
  | {
      mode: "demo_sheet";
      headerLabel: string;
      mobileLabel: string;
    }
  | {
      mode: "fallback";
      header: SiteActionLink | null;
      mobile: SiteActionLink[];
    };

/** Validates and returns an http(s) booking URL, or null when absent/unsafe. */
export function safeBookingUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return null;
    return trimmed;
  } catch {
    return null;
  }
}

/** Builds a `tel:` href from `phoneE164` or `content.contact.phone`, or null if no digits exist. */
export function phoneTelHref(site: Pick<TenantSite, "phoneE164" | "content">): string | null {
  const e164 = site.phoneE164?.trim();
  if (e164 && /^\+\d{7,15}$/.test(e164)) return `tel:${e164}`;
  const digits = (site.content.contact.phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `tel:+1${digits}`;
  if (digits.length === 11 && digits.startsWith("1")) return `tel:+${digits}`;
  if (digits.length >= 7) return `tel:${digits}`;
  return null;
}

/** Builds a Google Maps directions URL from `mapQuery` or `address`, or null if both are empty. */
export function directionsUrl(site: Pick<TenantSite, "content">): string | null {
  const query = (site.content.contact.mapQuery || site.content.contact.address || "").trim();
  if (!query) return null;
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
}

export function resolveSiteActions(
  site: Pick<TenantSite, "bookingUrl" | "isDemo" | "phoneE164" | "content">,
  chrome: Pick<SiteChrome, "book" | "call" | "directions">,
): SiteActions {
  const bookingUrl = safeBookingUrl(site.bookingUrl);
  if (bookingUrl) {
    const link: SiteActionLink = { href: bookingUrl, label: chrome.book, newTab: true };
    return { mode: "booking_url", header: link, mobile: [link] };
  }

  if (site.isDemo) {
    return {
      mode: "demo_sheet",
      headerLabel: chrome.book,
      mobileLabel: site.content.hero.ctaLabel || chrome.book,
    };
  }

  const tel = phoneTelHref(site);
  const dir = directionsUrl(site);
  const callLink: SiteActionLink | null = tel ? { href: tel, label: chrome.call, newTab: false } : null;
  const dirLink: SiteActionLink | null = dir ? { href: dir, label: chrome.directions, newTab: true } : null;
  const mobile: SiteActionLink[] = [callLink, dirLink].filter((item): item is SiteActionLink => item !== null);

  return {
    mode: "fallback",
    header: callLink ?? dirLink,
    mobile,
  };
}
