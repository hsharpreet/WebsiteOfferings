import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import { Analytics } from "@/components/legal/Analytics";
import { ConsentBanner } from "@/components/legal/ConsentBanner";
import { MetaPixel } from "@/components/legal/MetaPixel";
import { LocaleProvider } from "@/lib/i18n/context";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bookfront",
  description: "Websites with built-in booking for Canadian barbers, salons and local service businesses.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-CA" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body><LocaleProvider>{children}<ConsentBanner /><Suspense fallback={null}><Analytics /><MetaPixel /></Suspense></LocaleProvider></body>
    </html>
  );
}
