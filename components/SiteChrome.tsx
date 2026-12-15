"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Footer from "./Footer";
import { Header, TopStrip } from "./Header";

/* The website's header and footer, on every page except the admin panel. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const admin = (usePathname() ?? "").startsWith("/admin");
  if (admin) return <>{children}</>;
  return (
    <>
      <TopStrip />
      <Header />
      {children}
      <Footer />
    </>
  );
}
