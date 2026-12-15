import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ManageBooking } from "@/components/booking/ManageBooking";
import { getManageView } from "@/lib/booking/manage";
import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { MANAGE_COPY } from "@/lib/i18n/manage";
import type { Locale } from "@/lib/i18n/types";
import { getBookingSite } from "@/lib/booking/settings-store";

/**
 * Customer manage page `/m/<token>` (WEB-089 step 5).
 * View, move (re-checked with `resolveSlot`) and cancel, in EN/FR/ES.
 * No cookie banner, no GA, no Meta Pixel (`isEmbedPath` covers `/m/*`), `noindex`.
 * Opening this page never mutates state (link previews / scanners fetch URLs).
 */
export const metadata: Metadata = {
  title: "Manage your appointment | Bookfront",
  robots: { index: false, follow: false },
};

function parseLang(raw: string | string[] | undefined): Locale | undefined {
  const v = Array.isArray(raw) ? raw[0] : raw;
  return v === "en" || v === "fr" || v === "es" ? v : undefined;
}

function NotFoundCard({ locale }: { locale: Locale }) {
  const t = MANAGE_COPY[locale];
  return (
    <main className="mx-auto min-h-screen w-full max-w-[520px] bg-white p-4 text-slate-900">
      <section className="rounded-2xl border border-slate-200 p-5">
        <h1 className="m-0 text-xl font-semibold">{t.notFoundHeading}</h1>
        <p className="m-0 mt-2 text-sm text-slate-600">{t.notFoundBody}</p>
      </section>
      <footer className="mt-4 border-t border-slate-200 pt-3 text-xs text-slate-600">{t.poweredBy}</footer>
    </main>
  );
}

async function ManageInner({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  await connection();
  const [{ token }, query] = await Promise.all([params, searchParams]);
  const lang = parseLang(query.lang);
  // A production build never exposes the in-memory repo: it needs the flag and the database.
  if (process.env.NODE_ENV === "production" && !bookingRepoAvailable()) {
    return <NotFoundCard locale={lang ?? "en"} />;
  }
  const data = await getManageView({ repo: getBookingRepo(), getSite: getBookingSite }, token);
  if (!data) return <NotFoundCard locale={lang ?? "en"} />;
  return <ManageBooking initial={data} initialLang={lang} />;
}

export default function ManageBookingPage(props: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  return (
    <Suspense fallback={null}>
      <ManageInner {...props} />
    </Suspense>
  );
}
