import type { Metadata } from "next";
import { DemoShopView } from "@/components/demo-shop/DemoShopView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/demo-shop");

export default function DemoShopPage() {
  return <DemoShopView />;
}
