"use client";

import Link from "next/link";
import { useSite } from "./SiteContext";

/* Top of All Equipment: the breadcrumb, the page title and a short
   description, then the products straight away (no hero band). */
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
      <h1>{t("ae_h1")}</h1>
      <p className="ae-desc">{t("ae_desc")}</p>
    </header>
  );
}
