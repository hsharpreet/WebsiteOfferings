import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import { Analytics } from "@/components/legal/Analytics";
import { ConsentBanner } from "@/components/legal/ConsentBanner";
import { LocaleProvider } from "@/lib/i18n/context";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bookfront",
  description: "Websites with built-in booking for Canadian barbers, salons and local service businesses.",
};

export const viewport: Viewport = {
  themeColor: "#0c1422",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA">
      <body><LocaleProvider>{children}<ConsentBanner /><Suspense fallback={null}><Analytics /></Suspense></LocaleProvider></body>
    </html>
  );
}
