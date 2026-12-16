"use client";

import Link from "next/link";
import { useSite } from "./SiteContext";

/* Top of All Equipment: a small dark band with the page title and the
   site's equipment line. */
export default function EquipmentHero() {
  const { t } = useSite();
  return (
    <section className="ae-hero">
      <div className="wrap">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/all-equipment/" aria-current="page">
            {t("nav_all")}
          </Link>
        </nav>
        <h1>{t("nav_all")}</h1>
        <p>{t("hero_sub")}</p>
      </div>
    </section>
  );
}
