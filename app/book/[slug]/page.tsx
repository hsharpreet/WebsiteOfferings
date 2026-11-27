import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EmbedBooking } from "@/components/booking/EmbedBooking";
import { getSite, listAllSlugs } from "@/lib/site/get-site";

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

export default async function BookPage({ params }: PageProps<"/book/[slug]">) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) notFound();
  return (
    <Suspense fallback={null}>
      <EmbedBooking site={site} />
    </Suspense>
  );
}
