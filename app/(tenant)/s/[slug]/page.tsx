import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TenantSitePage } from "@/components/site/TenantSitePage";
import { getSite, listDemoSlugs } from "@/lib/site/get-site";

/**
 * Temporary path-based route (/s/<slug>) for previewing tenant sites.
 * Week 2 replaces this with hostname routing: <slug>.ROOT_DOMAIN and custom domains.
 */
export function generateStaticParams() {
  return listDemoSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/s/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) return {};
  return {
    title: `${site.name} | Book online`,
    description: site.content.hero.subheadline,
  };
}

export default async function TenantPage({ params }: PageProps<"/s/[slug]">) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) notFound();
  return <TenantSitePage site={site} />;
}
