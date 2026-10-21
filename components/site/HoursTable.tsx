"use client";

import type { TenantSite, Weekday } from "@/lib/site/types";
import { useSiteChrome } from "@/lib/i18n/context";
import { formatMinutes } from "@/lib/time/local";
import { useLocalNow } from "@/lib/time/use-clock";

/** Week starts Monday, as people read shop hours in Canada. */
const ORDER: Weekday[] = [1, 2, 3, 4, 5, 6, 0];

export function HoursTable({ site }: { site: TenantSite }) {
  const chrome = useSiteChrome();
  const today = useLocalNow(site.timezone)?.weekday ?? null;

  return (
    <table className="w-full border-collapse text-[0.95rem]">
      <caption className="sr-only">{chrome.hoursCaption}</caption>
      <tbody>
        {ORDER.map((d) => {
          const windows = site.hours.filter((w) => w.weekday === d);
          const isToday = d === today;
          return (
            <tr key={d} className={isToday ? "text-lamp" : undefined}>
              <th scope="row" className="py-1.5 pr-4 text-left font-medium">
                {chrome.weekdays[d]}
                {isToday && <span className="ml-2 text-xs font-normal opacity-80">{chrome.today}</span>}
              </th>
              <td className={`py-1.5 text-right tabular-nums ${windows.length ? "" : "text-chrome"}`}>
                {windows.length
                  ? windows.map((w) => `${formatMinutes(w.open)} ${chrome.to} ${formatMinutes(w.close)}`).join(", ")
                  : chrome.closed}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
