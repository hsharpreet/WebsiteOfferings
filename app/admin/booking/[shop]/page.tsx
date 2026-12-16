import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { CalendarLinks, type CalendarLink } from "@/components/admin/CalendarLinks";
import { ShopSettingsForm } from "@/components/admin/ShopSettingsForm";
import { ADMIN_COOKIE, adminEnabled, isAdminCookieValid } from "@/lib/admin/auth";
import { getBookingSiteOrBase } from "@/lib/booking/settings-store";
import { createFeedToken, feedConfigured, feedVersion } from "@/lib/calendar/feed-token";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { getSite } from "@/lib/site/get-site";

/** One shop's booking settings (WEB-089 step 6b). Same owner-password gate as /admin. */
export const metadata: Metadata = {
  title: "Booking settings | Bookfront",
  robots: PRIVATE_ROBOTS,
};

type Props = { params: Promise<{ shop: string }> };

async function Gate({ params }: Props) {
  await connection();
  if (!adminEnabled()) notFound();

  const cookieStore = await cookies();
  if (!isAdminCookieValid(cookieStore.get(ADMIN_COOKIE)?.value)) {
    return (
      <main className="leads-wrap">
        <AdminLoginForm />
      </main>
    );
  }

  const site = await getSite((await params).shop);
  if (!site) notFound();

  let links: CalendarLink[] | null = null;
  if (feedConfigured()) {
    const staff = (await getBookingSiteOrBase(site.slug))?.staff ?? site.staff;
    const version = await feedVersion(site.slug);
    links = [{ id: "all", name: "" }, ...staff].map(({ id, name }) => ({
      id,
      name,
      path: `/api/feed/${createFeedToken({ shop: site.slug, staffId: id }, version)}.ics`,
    }));
  }

  return (
    <main className="leads-wrap">
      <ShopSettingsForm shop={site.slug} shopName={site.name} />
      <CalendarLinks links={links} />
    </main>
  );
}

export default function ShopSettingsPage({ params }: Props) {
  return (
    <Suspense fallback={null}>
      <Gate params={params} />
    </Suspense>
  );
}
