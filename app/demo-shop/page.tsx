import type { Metadata } from "next";
import { DemoShopView } from "@/components/demo-shop/DemoShopView";

export const metadata: Metadata = {
  title: "Live demo: book a call, get the texts | Bookfront",
  description:
    "Try Bookfront's booking for yourself. Book a free 15-minute call and get the confirmation and reminder texts your own clients would get.",
};

export default function DemoShopPage() {
  return <DemoShopView />;
}
