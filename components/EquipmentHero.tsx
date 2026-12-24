"use client";

import Link from "next/link";
import { COMPANIES_KEY, categoryUrl } from "@/lib/data";
import { useCategory } from "./Listing";
import { useSite } from "./SiteContext";

/* Top of All Equipment and of each category: the breadcrumb, the page title
   and a short description, then the products straight away (no hero band). */
export default function EquipmentHero() {
  const { t, catLabel } = useSite();
  const cat = useCategory();
  const all = cat === "all";
  const label = cat === COMPANIES_KEY ? t("nav_companies") : catLabel(cat);
  return (
    <header className="ae-head">
      <nav className="crumbs" aria-label="Breadcrumb">
        <Link href="/">Home</Link>
        <span aria-hidden="true"> / </span>
        <Link href="/all-equipment/" aria-current={all ? "page" : undefined}>
          {t("nav_all")}
        </Link>
        {all ? null : (
          <span key={cat}>
            <span aria-hidden="true"> / </span>
            <Link href={categoryUrl(cat)} aria-current="page">
              {label}
            </Link>
          </span>
        )}
      </nav>
      <h1 key={cat}>{all ? t("ae_h1") : label}</h1>
      <p className="ae-desc">{t("ae_desc")}</p>
    </header>
  );
}
