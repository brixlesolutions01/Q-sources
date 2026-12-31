import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./colors.css";
import "./fonts.css";
import "./globals.css";
import { preload } from "react-dom";
import { CatalogProvider } from "@/components/CatalogContext";
import SiteChrome from "@/components/SiteChrome";
import { SiteProvider } from "@/components/SiteContext";
import { GA_ID, GA_SCRIPT } from "@/lib/analytics";
import { LIVE } from "@/lib/live";
import { SITE_URL } from "@/lib/seo";

/* Staging site: it must never be indexed by search engines (see CLAUDE.md).
   Every build gets these tags, except the live website's (npm run build:live). */
const HIDDEN_FROM_SEARCH: Metadata = {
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
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...(LIVE ? { robots: { index: true, follow: true, "max-image-preview": "large" } } : HIDDEN_FROM_SEARCH),
  icons: {
    /* square WebP icons (the old one was 64×60, so browsers squeezed the Q); the Q fills the square (1px edge). ?v=3 makes browsers fetch the new ones.
       The home-screen icon stays PNG: iPhones only accept PNG there, and it loads only when someone adds the site to a home screen. */
    icon: [
      { url: "/assets/images/q-resources-favicon-32.webp?v=3", type: "image/webp", sizes: "32x32" },
      { url: "/assets/images/q-resources-favicon.webp?v=3", type: "image/webp", sizes: "64x64" },
    ],
    apple: { url: "/assets/images/apple-touch-icon.png?v=2", sizes: "180x180" },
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
      {/* Google Analytics 4: live website only (lib/analytics.ts) */}
      {GA_ID && (
        <head>
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
          <script dangerouslySetInnerHTML={{ __html: GA_SCRIPT }} />
        </head>
      )}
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

