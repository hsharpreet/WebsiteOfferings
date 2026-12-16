import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { BookingOff } from "@/components/booking/BookingOff";
import { EmbedBooking } from "@/components/booking/EmbedBooking";
import { inhouseBookingOff } from "@/lib/booking/kill-switch";
import { safeBookingUrl } from "@/lib/site/booking-action";
import { ShopBookingPage } from "@/components/booking/ShopBookingPage";
import { PROFILE_BY_SLUG } from "@/lib/demo/royal-fades-profile";
import { readShopBusy } from "@/lib/booking/get-repo";
import { getBookingSiteOrBase } from "@/lib/booking/settings-store";
import { getSite, listAllSlugs } from "@/lib/site/get-site";
import type { TenantSite } from "@/lib/site/types";

/**
 * Embeddable booking page (WEB-089). A shop's own site shows it in an iframe; /embed.js (step 3)
 * injects that iframe. Not indexed: the shop's own page is the one that should rank.
 * Framing is allowed for this path only (see next.config.ts).
 */
export function generateStaticParams() {
  return listAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/book/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) return {};
  return { title: `${site.name} | Book online`, robots: { index: false, follow: false } };
}

/** Read on every request: availability is never cached. */
async function LiveBooking({ base }: { base: TenantSite }) {
  await connection();
  const site = (await getBookingSiteOrBase(base.slug)) ?? base;
  // Kill switch (step 8): the shop's other booking link and phone, no slot grid.
  if (inhouseBookingOff(site.slug)) {
    const { slug, name, content, bookingUrl } = site;
    return <BookingOff slug={slug} name={name} phone={content.contact.phone ?? ""} bookingUrl={safeBookingUrl(bookingUrl)} />;
  }
  const busy = await readShopBusy(site);
  // Shops with a showcase profile (the Royal Fades demo) get the full booking-only product page.
  const profile = PROFILE_BY_SLUG[site.slug];
  if (profile) return <ShopBookingPage site={site} profile={profile} busy={busy} />;
  return <EmbedBooking site={site} busy={busy} />;
}

export default async function BookPage({ params }: PageProps<"/book/[slug]">) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) notFound();
  return (
    <Suspense fallback={null}>
      <LiveBooking base={site} />
    </Suspense>
  );
}
