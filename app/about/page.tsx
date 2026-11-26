import type { Metadata } from "next";
import { AboutView } from "@/components/portal/AboutView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/about");

export default function AboutPage() {
  return <AboutView />;
}
