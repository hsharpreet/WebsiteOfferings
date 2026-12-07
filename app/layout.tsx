import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, IBM_Plex_Mono } from "next/font/google";
import "@fontsource-variable/unbounded";
import "@fontsource-variable/onest";
import { Analytics } from "@/components/legal/Analytics";
import { ConsentBanner } from "@/components/legal/ConsentBanner";
import { MetaPixel } from "@/components/legal/MetaPixel";
import { LocaleProvider } from "@/lib/i18n/context";
import { rootMetadata } from "@/lib/seo";
import { THEME_COLORS, THEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

// "After hours" (demo 3) type: Bricolage Grotesque for the sans, IBM Plex Mono for the mono.
// Loaded from Google Fonts so no new npm dependency is needed; the CSS variables are consumed
// by `.ah` in app/styles/after-hours/base.css.
const ahSans = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-ah-sans", display: "swap" });
const ahMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-ah-mono", display: "swap" });

export const metadata: Metadata = rootMetadata();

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
    <html lang="en-CA" className={`${ahSans.variable} ${ahMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body><LocaleProvider>{children}<Suspense fallback={null}><ConsentBanner /></Suspense><Suspense fallback={null}><Analytics /><MetaPixel /></Suspense></LocaleProvider></body>
    </html>
  );
}
