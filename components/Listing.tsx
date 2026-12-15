"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { CATEGORIES, type Item } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite, type Status } from "./SiteContext";
import { rvClass, useReveal } from "./ui";
import { sized } from "@/lib/img";

/* One listing row — same markup as the home page inventory. */
export function ListingRow({ it, i }: { it: Item; i: number }) {
  const { t, catLabel } = useSite();
  const statusText = it.status === "available" ? t("st_avail") : t("st_sold");
  return (
    <Link className="mrow" role="listitem" style={{ animationDelay: `${Math.min(i * 35, 280)}ms` }} href={it.url}>
      <span className="idx">{String(i + 1).padStart(2, "0")}</span>
      {it.img ? (
        <span className="mthumb">
          <img className="thumb" src={sized(it.img, 400)} alt={it.alt || it.t} loading="lazy" />
        </span>
      ) : (
        <span className="thumb-panel">
          <b>{it.panel || it.t}</b>
        </span>
      )}
      <span className="mmain">
        <span className="mcat">{it.catLabel}</span>
        <h3>{it.t}</h3>
        <p className="mspec">{it.spec}</p>
        <span className="mdetail">
          <span>
            {t("lbl_status")} <b>{statusText}</b>
          </span>
          {it.cat ? (
            <span>
              {t("lbl_category")} <b>{catLabel(it.cat)}</b>
            </span>
          ) : null}
        </span>
      </span>
      <span className="mright">
        <span className={`pill ${it.status === "available" ? "avail" : "sold"}`}>{statusText}</span>
        <span className="mprice">
          {it.was ? <s>{it.was}</s> : null}
          {it.price}
        </span>
        <span className="mgo">View →</span>
      </span>
    </Link>
  );
}

const STATUSES: { key: Status; label: string }[] = [
  { key: "all", label: "st_all" },
  { key: "available", label: "st_avail" },
  { key: "sold", label: "st_sold" },
];

/* A full list of listings with status + search filters (and a category
   filter on All Equipment). scope: "all", a category key, or
   "companies-for-sale". An empty list renders nothing. */
export default function Listing({ scope, withCategory = false }: { scope: string; withCategory?: boolean }) {
  const { t, catLabel } = useSite();
  const { itemsIn, countFor } = useCatalog();
  const items = itemsIn(scope);
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState<Status>("all");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const [toolsRef, toolsShown] = useReveal();
  const [manRef, manShown] = useReveal();

  const list = useMemo(() => {
    const inCat = cat === "all" ? null : new Set(itemsIn(cat).map((it) => it.slug));
    const needle = q.trim().toLowerCase();
    return items.filter((it) => {
      if (inCat && !inCat.has(it.slug)) return false;
      if (status !== "all" && it.status !== status) return false;
      if (needle && !`${it.t} ${it.catLabel} ${it.spec} ${it.price}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [items, itemsIn, cat, status, q]);

  if (items.length === 0) return null;
  const renderKey = `${cat}|${status}|${q}`;

  return (
    <>
      <div ref={toolsRef} className={rvClass(`yard-tools${withCategory ? "" : " no-cat"}${searchOpen ? " search-open" : ""}`, toolsShown)}>
        {withCategory ? (
          <label className="yt-field yt-cat">
            <span>{t("lbl_category")}</span>
            <select aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">
                {t("all_equipment")} — {items.length} {t("listings")}
              </option>
              {CATEGORIES.map((c) => {
                const n = countFor(c.key);
                return (
                  <option key={c.key} value={c.key}>
                    {catLabel(c.key)} — {n} {n === 1 ? t("listing") : t("listings")}
                  </option>
                );
              })}
            </select>
          </label>
        ) : null}
        <button
          type="button"
          className="yt-search-btn"
          aria-label="Search listings"
          aria-expanded={searchOpen ? "true" : "false"}
          onClick={() => {
            const open = !searchOpen;
            setSearchOpen(open);
            if (open) setTimeout(() => searchRef.current?.focus(), 0);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="M15.5 15.5L21 21" />
          </svg>
        </button>
        <label className="yt-field yt-search">
          <span>{t("lbl_search")}</span>
          <input ref={searchRef} type="search" placeholder={t("search_ph")} aria-label="Search equipment" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="yt-status" role="group" aria-label="Filter by status">
          {STATUSES.map((s) => (
            <button key={s.key} type="button" aria-pressed={status === s.key ? "true" : "false"} onClick={() => setStatus(s.key)}>
              {t(s.label)}
            </button>
          ))}
        </div>
      </div>
      <p className="list-count" aria-live="polite">
        {t("showing")} {list.length} {t("of")} {items.length}
      </p>
      <div ref={manRef} className={rvClass("manifest", manShown)} role="list" style={list.length === 0 ? { display: "none" } : undefined}>
        {list.map((it, i) => (
          <ListingRow key={`${renderKey}-${it.slug}`} it={it} i={i} />
        ))}
      </div>
    </>
  );
}
