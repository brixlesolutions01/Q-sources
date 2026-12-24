"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import Footer from "./Footer";
import { Header, TopStrip } from "./Header";
import { takeSection } from "./ui";
import WhatsAppButton from "./WhatsAppButton";

/* The website's header and footer, on every page except the admin panel. */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";
  const admin = pathname.startsWith("/admin");
  /* opened from a link to one of the page's sections (SectionLink): go there */
  useEffect(() => {
    const id = takeSection(pathname);
    if (!id) return;
    const raf = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "instant", block: "start" }));
    return () => cancelAnimationFrame(raf);
  }, [pathname]);
  if (admin) return <>{children}</>;
  return (
    <>
      <TopStrip />
      <Header />
      {children}
      <Footer />
      <WhatsAppButton />
    </>
  );
}
