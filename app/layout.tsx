import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./colors.css";
import "./fonts.css";
import "./globals.css";
import { preload } from "react-dom";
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
  /* the two fonts every page shows first (headings, text); the rest load as needed */
  preload("/fonts/anton-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  preload("/fonts/manrope-latin.woff2", { as: "font", type: "font/woff2", crossOrigin: "" });
  return (
    <html lang="en" suppressHydrationWarning>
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

