"use client";

import Link from "next/link";
import { useSite } from "./SiteContext";

/* Top of All Equipment: just the breadcrumb and the page title, then the
   products straight away (no hero band). */
export default function EquipmentHero() {
  const { t } = useSite();
  return (
    <header className="ae-head">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/all-equipment/" aria-current="page">
          {t("nav_all")}
        </Link>
      </nav>
      <h1>{t("nav_all")}</h1>
    </header>
  );
}
