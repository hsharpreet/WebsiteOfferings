import type { Metadata } from "next";
import Link from "next/link";
import { OfferBar } from "@/components/portal/OfferBar";
import { PortalNav } from "@/components/portal/PortalNav";
import { listClientSites } from "@/lib/site/get-site";

/**
 * Hidden client gallery. Not linked from the homepage and not indexed — a private URL
 * to share example sites prepared for real prospects/clients. Lives at /clients.
 */
export const metadata: Metadata = {
  title: "Client sites — Bookfront",
  description: "Example sites prepared for Bookfront clients.",
  robots: { index: false, follow: false },
};

export default function ClientsPage() {
  const sites = listClientSites();

  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "5%", left: "20%" }} />
        <div className="glow glow-blue" style={{ top: "70%", right: "15%" }} />
      </div>

      <div className="portal-top">
        <OfferBar />
        <PortalNav demoHref="/#demos" showRequest={false} />
      </div>

      <div className="intake-wrap">
        <div className="pane intake-pane">
          <p className="portal-eyebrow">Private · share by link</p>
          <h1 className="display text-2xl mb-2 text-ice">Client example sites</h1>
          <p className="text-chrome mb-6 text-sm">
            Sites prepared for real clients. This page isn&apos;t linked from the homepage or indexed by
            search engines — share the link only when asked.
          </p>

          <ul className="flex flex-col gap-3 list-none p-0 m-0">
            {sites.map((site) => (
              <li key={site.slug}>
                <Link href={`/s/${site.slug}`} className="pane portal-demo-card block">
                  <h2 className="portal-demo-name">{site.name}</h2>
                  <p className="portal-demo-location">{site.content.contact.address}</p>
                  <p className="portal-demo-desc">{site.content.hero.subheadline}</p>
                  <span className="portal-demo-link">Open site →</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
