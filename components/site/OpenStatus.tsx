"use client";

import { useLocale, useSiteChrome } from "@/lib/i18n/context";
import { openStatus } from "@/lib/site/open-status";
import type { TenantSite } from "@/lib/site/types";
import { useLocalNow } from "@/lib/time/use-clock";

/** Live "Open now until 7 pm" line, computed in the shop's timezone. */
export function OpenStatusPill({ site, compact = false }: { site: TenantSite; compact?: boolean }) {
  const now = useLocalNow(site.timezone);
  const { locale } = useLocale();
  const chrome = useSiteChrome();
  const status = now ? openStatus(site, now, locale) : null;
  return (
    <p
      className={`m-0 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/6 ${
        compact ? "px-2.5 py-1 text-xs" : "px-3 py-1.5 text-sm"
      } font-medium`}
      aria-live="polite"
    >
      <span
        aria-hidden
        className={`h-2 w-2 shrink-0 rounded-full ${
          status?.open ? "bg-lamp shadow-[0_0_10px_var(--lamp)]" : "bg-chrome/60"
        }`}
      />
      <span className={status?.open ? "text-lamp" : "text-chrome"}>{(compact ? status?.short : status?.label) ?? chrome.checkingHours}</span>
    </p>
  );
}
