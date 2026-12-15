import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./colors.css";
import "./globals.css";
import { CatalogProvider } from "@/components/CatalogContext";
import SiteChrome from "@/components/SiteChrome";
import { SiteProvider } from "@/components/SiteContext";


/* Staging site: it must never be indexed by search engines (see CLAUDE.md). */
export const metadata: Metadata = {
  title: "Quantum Resource Facilius — Oilfield Equipment",
  description:
    "Quantum Resource Facilius, LLC — Used Oilfield and Wireline Equipment. Sell, find, and project-manage energy equipment.",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
    nosnippet: true,
    noimageindex: true,
    notranslate: true,
    "max-snippet": 0,
    "max-image-preview": "none",
    "max-video-preview": 0,
    googleBot: { index: false, follow: false, noarchive: true, nosnippet: true, noimageindex: true, notranslate: true },
  },
  other: {
    "googlebot-news": "noindex, nofollow, nosnippet",
    bingbot: "noindex, nofollow, noarchive, nosnippet",
    slurp: "noindex, nofollow, noarchive, nosnippet",
    duckduckbot: "noindex, nofollow",
    yandex: "noindex, nofollow, noarchive",
    baiduspider: "noindex, nofollow, noarchive",
  },
  icons: {
    icon: { url: "/assets/images/q-resources-favicon.png", type: "image/png" },
    shortcut: { url: "/assets/images/q-resources-favicon.png", type: "image/png" },
    apple: "/assets/images/q-resources-logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Anton&family=Manrope:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500;600&family=Unbounded:wght@700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CatalogProvider>
          <SiteProvider>
            <SiteChrome>{children}</SiteChrome>
          </SiteProvider>
        </CatalogProvider>
      </body>
    </html>
  );
}

