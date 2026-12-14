"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CATEGORIES, ITEMS, countFor } from "@/lib/data";
import { useSite, type Status } from "./SiteContext";
import { IntentLink, Reveal, rvClass, useReveal } from "./ui";

/* phones/tablets start with 4 listings, desktop with 6; "View all" expands */
const smallScreen = () => window.matchMedia("(max-width:1020px)").matches;

function usePageSize() {
  const [size, setSize] = useState(6);
  useEffect(() => {
    const update = () => setSize(smallScreen() ? 4 : 6);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

const STATUSES: { key: Status; label: string }[] = [
  { key: "all", label: "st_all" },
  { key: "available", label: "st_avail" },
  { key: "sold", label: "st_sold" },
];

export default function Yard() {
  const { t, lang, catLabel, cat, status, q, expanded, setCat, setStatus, setQ, setExpanded, resetFilters } = useSite();
  const pageSize = usePageSize();
  const [searchOpen, setSearchOpen] = useState(false);
  const [search, setSearch] = useState(q);
  const searchRef = useRef<HTMLInputElement>(null);
  const [toolsRef, toolsShown] = useReveal();
  const [manRef, manShown] = useReveal();

  /* "Show everything" clears the box too */
  useEffect(() => {
    if (q === "") setSearch("");
  }, [q]);

  const list = useMemo(
    () =>
      ITEMS.filter((it) => {
        if (cat !== "all" && it.cat !== cat) return false;
        if (status !== "all" && it.status !== status) return false;
        if (q) {
          const hay = `${it.t} ${it.catLabel} ${it.spec} ${it.price}`.toLowerCase();
          if (!hay.includes(q.toLowerCase())) return false;
        }
        return true;
      }),
    [cat, status, q],
  );
  const show = expanded ? list : list.slice(0, pageSize);
  const renderKey = `${cat}|${status}|${q}|${expanded}|${pageSize}|${lang}`;
  const statusText = (s: string) => (s === "available" ? t("st_avail") : t("st_sold"));
  const catTxt = cat === "all" ? t("all_equipment") : catLabel(cat);

  return (
    <section className={`block${searchOpen ? " search-open" : ""}`} id="yard" style={{ paddingTop: 56, background: "var(--storm-pale)" }}>
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("inv_title")}</h2>
          </div>
          <p id="resultLine" aria-live="polite">
            {t("showing")} {show.length} {t("of")} {list.length} — {catTxt}
            {q ? ` · “${q}”` : ""}
          </p>
        </Reveal>

        <div ref={toolsRef} className={rvClass(`yard-tools${searchOpen ? " search-open" : ""}`, toolsShown)}>
          <label className="yt-field yt-cat">
            <span>{t("lbl_category")}</span>
            <select aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">
                {t("all_equipment")} — {ITEMS.length} {t("listings")}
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
          <button
            type="button"
            className="yt-search-btn"
            aria-label="Search inventory"
            aria-expanded={searchOpen ? "true" : "false"}
            aria-controls="searchInput"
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
            <input
              ref={searchRef}
              type="search"
              id="searchInput"
              placeholder={t("search_ph")}
              aria-label="Search equipment"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setQ(e.target.value.trim());
              }}
            />
          </label>
          <div className="yt-status" role="group" aria-label="Filter by status">
            {STATUSES.map((s) => (
              <button key={s.key} type="button" aria-pressed={status === s.key ? "true" : "false"} onClick={() => setStatus(s.key)}>
                {t(s.label)}
              </button>
            ))}
          </div>
        </div>

        <div ref={manRef} className={rvClass("manifest", manShown)} role="list" style={list.length === 0 ? { display: "none" } : undefined}>
          {show.map((it, i) => (
            <a
              /* new key on every filter change, so the row-in animation replays like the original */
              key={`${renderKey}-${i}`}
              className="mrow"
              role="listitem"
              style={{ animationDelay: `${Math.min(i * 35, 280)}ms` }}
              href={it.url}
              target="_blank"
              rel="noopener"
            >
              <span className="idx">{String(i + 1).padStart(2, "0")}</span>
              {it.img ? (
                <span className="mthumb">
                  <img className="thumb" src={it.img} alt={it.alt || it.t} loading="lazy" />
                </span>
              ) : (
                <span className="thumb-panel">
                  <b>{it.panel || it.t}</b>
                  <span>Photo on listing</span>
                </span>
              )}
              <span className="mmain">
                <span className="mcat">{it.catLabel}</span>
                <h3>{it.t}</h3>
                <p className="mspec">{it.spec}</p>
                <span className="mdetail">
                  <span>
                    {t("lbl_status")} <b>{statusText(it.status)}</b>
                  </span>
                  <span>
                    {t("lbl_category")} <b>{catLabel(it.cat)}</b>
                  </span>
                  <span className="md-open">{t("open_listing")} →</span>
                </span>
              </span>
              <span className="mright">
                <span className={`pill ${it.status === "available" ? "avail" : "sold"}`}>{statusText(it.status)}</span>
                <span className="mprice">
                  {it.was ? <s>{it.was}</s> : null}
                  {it.price}
                </span>
                <span className="mgo">View →</span>
              </span>
            </a>
          ))}
        </div>

        <div className="viewall" hidden={list.length <= pageSize}>
          <button className="btn-y" type="button" onClick={() => setExpanded(!expanded)}>
            {expanded ? t("show_less") : `${t("view_all")} ${list.length} ${t("listings")}`}
          </button>
        </div>

        <div className={`empty${list.length === 0 ? " show" : ""}`}>
          <h3>Nothing matches your search</h3>
          <p>Try a different search term, or pick another category above.</p>
          <div className="empty-actions">
            <IntentLink className="btn-y" intent="Buy equipment">
              Ask Q to find it
            </IntentLink>
            <button className="btn-y ghost" type="button" onClick={resetFilters}>
              Show everything
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
