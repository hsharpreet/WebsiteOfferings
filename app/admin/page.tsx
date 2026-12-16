import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { AdminView } from "@/components/admin/AdminView";
import { ADMIN_COOKIE, adminEnabled, isAdminCookieValid } from "@/lib/admin/auth";
import { loadAdminOverview } from "@/lib/admin/data";
import type { AdminOverviewResponse } from "@/lib/admin/types";
import { PRIVATE_ROBOTS } from "@/lib/seo";
import { getSite, listClientSites, listDemoSlugs } from "@/lib/site/get-site";

/**
 * Bookfront's private admin portal (WEB-081, Phase 1 view-only).
 * Cookie authentication is verified on the server:
 * - ADMIN_PASSWORD unset (< 12 chars) -> 404 (never falls back to LEADS_PASSWORD).
 * - No valid bf_admin cookie (including a bf_leads cookie) -> renders ONLY AdminLoginForm.
 * - Valid bf_admin cookie -> loads overview on the server and renders AdminView.
 */
export const metadata: Metadata = {
  title: "Admin | Bookfront",
  robots: PRIVATE_ROBOTS,
};

export async function AdminGate() {
  await connection();
  if (!adminEnabled()) {
    notFound();
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE)?.value;
  if (!isAdminCookieValid(token)) {
    return (
      <main className="leads-wrap">
        <AdminLoginForm />
      </main>
    );
  }

  let initial: AdminOverviewResponse | null = null;
  let initialError = "";
  try {
    initial = await loadAdminOverview();
  } catch (err) {
    console.error("[admin] initial overview failed", err);
    initialError = "Could not load admin overview. Try Refresh.";
  }

  // Client shops first, then demos: each links to its booking settings (WEB-089 step 6b).
  const clients = listClientSites();
  const demos = await Promise.all(listDemoSlugs().map((slug) => getSite(slug)));
  const shops = [...clients, ...demos.filter((s) => s !== null)].map((s) => ({ slug: s.slug, name: s.name }));

  return <AdminView initial={initial} initialError={initialError} shops={shops} />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={null}>
      <AdminGate />
    </Suspense>
  );
}
