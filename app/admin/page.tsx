import type { Metadata } from "next";
import { AdminView } from "@/components/admin/AdminView";
import { PRIVATE_ROBOTS } from "@/lib/seo";

/** Bookfront's private admin portal (WEB-081, Phase 1 view-only). Data requires the owner password cookie. */
export const metadata: Metadata = {
  title: "Admin | Bookfront",
  robots: PRIVATE_ROBOTS,
};

export default function AdminPage() {
  return <AdminView />;
}
