"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, CONTACT_FORM_URL, CONTACT_PHONE, type Item } from "@/lib/data";
import site from "@/content/site.json";
import { useCatalog } from "./CatalogContext";
import { useSite, type Status } from "./SiteContext";
import { IntentLink, rvClass, useReveal } from "./ui";
import { sized } from "@/lib/img";

/* A listing's two buttons: Enquire Now opens the request form on Contact with
   the listing named in it; Details opens the listing's page. Details also
   stretches over the whole card or row (CSS), so a click anywhere else on it
   opens the page as before. */
function ListingCtas({ it }: { it: Item }) {
  const { t } = useSite();
  return (
    <span className="lc-ctas">
      <IntentLink className="lc-enq" intent="Buy equipment" details={it.t} cat={it.cat} aria-label={`${t("feat_enquire")}: ${it.t}`}>
        {t("feat_enquire")}
      </IntentLink>
      <Link className="lc-det" href={it.url} aria-label={`${t("feat_details")}: ${it.t}`}>
        {t("feat_details")}
      </Link>
    </span>
  );
}

/* One listing row — same markup as the home page inventory. */
export function ListingRow({ it, i }: { it: Item; i: number }) {
  const { t, catLabel } = useSite();
  const statusText = it.status === "available" ? t("st_avail") : t("st_sold");
  return (
    <div className="mrow" role="listitem" style={{ animationDelay: `${Math.min(i * 35, 280)}ms` }}>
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
      <div className="mmain">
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
      </div>
      <div className="mright">
        <span className={`pill ${it.status === "available" ? "avail" : "sold"}`}>{statusText}</span>
        <span className="mprice">
          {it.was ? <s>{it.was}</s> : null}
          {it.price}
        </span>
        <ListingCtas it={it} />
      </div>
    </div>
  );
}

/* One listing as an upright card: picture on top, details under it. */
export function ListingCard({ it, i }: { it: Item; i: number }) {
  const { t } = useSite();
  const statusText = it.status === "available" ? t("st_avail") : t("st_sold");
  return (
    <div className="pcard" role="listitem" style={{ animationDelay: `${Math.min(i * 35, 280)}ms` }}>
      <span className="pc-media">
        {it.img ? (
          <img src={sized(it.img, 600)} alt={it.alt || it.t} loading="lazy" />
        ) : (
          <span className="pc-panel">
            <b>{it.panel || it.t}</b>
          </span>
        )}
        <span className={`pill ${it.status === "available" ? "avail" : "sold"}`}>{statusText}</span>
      </span>
      <div className="pc-body">
        <span className="mcat">{it.catLabel}</span>
        <h3>{it.t}</h3>
        <p className="pc-spec">{it.spec}</p>
        <div className="pc-foot">
          <span className="mprice">
            {it.was ? <s>{it.was}</s> : null}
            {it.price}
          </span>
          <ListingCtas it={it} />
        </div>
      </div>
    </div>
  );
}

const STATUSES: { key: Status; label: string }[] = [
  { key: "all", label: "st_all" },
  { key: "available", label: "st_avail" },
  { key: "sold", label: "st_sold" },
];

/* A full list of listings with status + search filters (and a category
   filter on All Equipment). scope: "all", a category key, or
   "companies-for-sale". An empty list renders nothing.
   sidebar: categories as a list on the left and the listings as upright
   cards on the right (All Equipment). */
export default function Listing({ scope, withCategory = false, sidebar = false }: { scope: string; withCategory?: boolean; sidebar?: boolean }) {
  const { t, catLabel } = useSite();
  const { itemsIn, countFor } = useCatalog();
  const items = itemsIn(scope);
  const [cat, setCat] = useState("all");
  const [status, setStatus] = useState<Status>("all");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  /* All Equipment opened from the home page search (?q=) or from a category in
     the header menu (?cat=): start with that search / category. The header sends
     "ae-url" when it changes the address while this page is already open. */
  useEffect(() => {
    if (!sidebar) return;
    const term = new URLSearchParams(window.location.search).get("q");
    if (term) setQ(term.slice(0, 100));
    /* the header passes the category it is opening; otherwise read the address */
    const readCat = (e?: Event) => {
      const sent = e instanceof CustomEvent ? String(e.detail || "") : null;
      const key = sent ?? (new URLSearchParams(window.location.search).get("cat") || "");
      setCat(CATEGORIES.some((c) => c.key === key) ? key : "all");
    };
    readCat();
    window.addEventListener("ae-url", readCat);
    window.addEventListener("popstate", readCat);
    return () => {
      window.removeEventListener("ae-url", readCat);
      window.removeEventListener("popstate", readCat);
    };
  }, [sidebar]);
  /* the chosen category stays in the address, so reload and Back keep it */
  const pickCat = (key: string) => {
    setCat(key);
    if (!sidebar) return;
    const url = new URL(window.location.href);
    if (key === "all") url.searchParams.delete("cat");
    else url.searchParams.set("cat", key);
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
  };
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

  if (sidebar) {
    const catBtn = (key: string, label: string, n: number) => (
      <li key={key}>
        <button type="button" aria-pressed={cat === key ? "true" : "false"} onClick={() => pickCat(key)}>
          <span>{label}</span>
          <span className="cnt">{n}</span>
        </button>
      </li>
    );
    return (
      <div className="ae-layout">
        <aside className="ae-side" aria-label="Equipment categories">
          <h2>{t("nav_categories")}</h2>
          <ul>
            {catBtn("all", t("all_equipment"), items.length)}
            {CATEGORIES.map((c) => catBtn(c.key, catLabel(c.key), countFor(c.key)))}
          </ul>
          <div className="ae-help">
            <b>{site.pages.about.ctaTitle}</b>
            <a className="ae-phone" href={CONTACT_PHONE.href} dir="ltr">
              {CONTACT_PHONE.label}
            </a>
            <Link className="btn-o" href={CONTACT_FORM_URL}>
              {site.pages.about.ctaButton}
            </Link>
          </div>
        </aside>
        <div className="ae-main">
          <div className="ae-tools">
            <label className="yt-field ae-search">
              <span>{t("lbl_search")}</span>
              <input type="search" placeholder={t("search_ph")} aria-label="Search equipment" value={q} onChange={(e) => setQ(e.target.value)} />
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
          <div className="pgrid" role="list" style={list.length === 0 ? { display: "none" } : undefined}>
            {list.map((it, i) => (
              <ListingCard key={`${renderKey}-${it.slug}`} it={it} i={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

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
