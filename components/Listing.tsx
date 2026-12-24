"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AE_FILTERS, allEquipmentUrl, CATEGORIES, COMPANIES_KEY, type Item } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite, type Status } from "./SiteContext";
import CatIcon from "./CatIcon";
import { IntentLink, rvClass, useReveal } from "./ui";
import { sized } from "@/lib/img";

/* A listing's two buttons: Enquire Now opens the request form on Contact with
   the listing named in it; Details opens the listing's page. Details also
   stretches over the whole card or row (CSS), so a click anywhere else on it
   opens the page as before. */
/* A card shows whole details only, never a cut-off "…": the first details of
   the listing, as many as fit in about two lines (always at least one). */
function shortSpec(spec: string, max = 80) {
  const parts = spec.split(" · ").map((p) => p.trim()).filter(Boolean);
  const out: string[] = [];
  for (const p of parts) {
    const next = [...out, p].join(" · ");
    if (out.length && next.length > max) break;
    out.push(p);
    if (next.length > max) break;
  }
  return out.join(" · ");
}

function ListingCtas({ it }: { it: Item }) {
  const { t } = useSite();
  return (
    <span className="lc-ctas">
      {/* a sold unit can only be viewed: no Enquire Now */}
      {it.status === "sold" ? null : (
      <IntentLink className="lc-enq" intent="Buy equipment" details={it.t} cat={it.cat} aria-label={`${t("feat_enquire")}: ${it.t}`}>
        {t("feat_enquire")}
      </IntentLink>
      )}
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
        <h3 translate="no">{it.t}</h3>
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
        <span className="mprice" translate="no">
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
        <h3 translate="no">{it.t}</h3>
        <p className="pc-spec">{shortSpec(it.spec)}</p>
        <div className="pc-foot">
          <span className="mprice" translate="no">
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
export default function Listing({ scope, withCategory = false, sidebar = false, initialCat = "all" }: { scope: string; withCategory?: boolean; sidebar?: boolean; initialCat?: string }) {
  const { t, catLabel } = useSite();
  const { itemsIn, countFor } = useCatalog();
  const items = itemsIn(scope);
  const [cat, setCat] = useState(initialCat);
  const [status, setStatus] = useState<Status>("all");
  const [q, setQ] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  /* All Equipment filters: which statuses show, and which groups are unfolded
     (both open on desktop, folded on phones and tablets) */
  const [showAvail, setShowAvail] = useState(true);
  const [showSold, setShowSold] = useState(true);
  const [openCats, setOpenCats] = useState(true);
  const [openAvail, setOpenAvail] = useState(true);
  /* phones: the filters live in a panel that slides up from the bottom,
     opened by the button beside the search box */
  const [sheetOpen, setSheetOpen] = useState(false);
  useEffect(() => {
    /* tablets: groups start folded (phones keep them open inside the panel) */
    if (sidebar && window.matchMedia("(min-width:761px) and (max-width:1020px)").matches) {
      setOpenCats(false);
      setOpenAvail(false);
    }
  }, [sidebar]);
  useEffect(() => {
    if (!sheetOpen) return;
    const mq = window.matchMedia("(max-width:760px)");
    const close = () => {
      if (!mq.matches) setSheetOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    document.documentElement.classList.add("ae-sheet-lock");
    window.addEventListener("keydown", onKey);
    mq.addEventListener("change", close);
    return () => {
      document.documentElement.classList.remove("ae-sheet-lock");
      window.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", close);
    };
  }, [sheetOpen]);
  /* All Equipment opened from the home page search (?q=) or at a category's
     address (/all-equipment/<key>/): start with that search / category. The
     header sends "ae-url" when it opens a category while this page is open.
     An old link with ?cat=<key> is moved to the new address. */
  useEffect(() => {
    if (!sidebar) return;
    const params = new URLSearchParams(window.location.search);
    const term = params.get("q");
    if (term) setQ(term.slice(0, 100));
    const old = params.get("cat");
    if (old !== null) {
      params.delete("cat");
      const rest = params.toString();
      window.history.replaceState(window.history.state, "", allEquipmentUrl(old) + (rest ? `?${rest}` : "") + window.location.hash);
    }
    /* the header passes the category it is opening; otherwise read the address */
    const readCat = (e?: Event) => {
      const sent = e instanceof CustomEvent ? String(e.detail || "") : null;
      const key = sent ?? window.location.pathname.match(/^\/all-equipment\/([^/]+)\/?$/)?.[1] ?? "";
      setCat(AE_FILTERS.includes(key) ? key : "all");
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
    window.history.replaceState(window.history.state, "", allEquipmentUrl(key) + window.location.search + window.location.hash);
  };
  const searchRef = useRef<HTMLInputElement>(null);
  /* All Equipment search: suggestions while typing, as on the home page.
     A category filters this page to it; a product opens its own page. */
  const [sugActive, setSugActive] = useState(-1);
  const [sugOpen, setSugOpen] = useState(false);
  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!sidebar || term.length < 1) return [] as { kind: "cat" | "product"; key: string; href: string; label: string; meta: string; img?: string | null }[];
    const words = term.split(/\s+/);
    const hit = (s: string) => words.every((w) => s.toLowerCase().includes(w));
    const cats = CATEGORIES.filter((c) => hit(`${c.label} ${catLabel(c.key)}`))
      .slice(0, 3)
      .map((c) => ({ kind: "cat" as const, key: c.key, href: allEquipmentUrl(c.key), label: catLabel(c.key), meta: `${countFor(c.key)} ${countFor(c.key) === 1 ? t("listing") : t("listings")}` }));
    const prods = items
      .filter((it) => hit(`${it.t} ${it.spec}`))
      .slice(0, 6)
      .map((it) => ({ kind: "product" as const, key: it.slug, href: it.url, label: it.t, meta: it.price || it.catLabel, img: it.img }));
    return [...cats, ...prods];
  }, [sidebar, q, items, catLabel, countFor, t]);
  const showSug = sidebar && sugOpen && q.trim().length > 0;
  const chooseSug = (i: number) => {
    const s = suggestions[i];
    if (!s) return;
    if (s.kind === "cat") {
      pickCat(s.key);
      setQ("");
      setSugOpen(false);
      setSugActive(-1);
    } else window.location.assign(s.href);
  };
  const [toolsRef, toolsShown] = useReveal();
  const [manRef, manShown] = useReveal();

  const list = useMemo(() => {
    const inCat = cat === "all" ? null : new Set(itemsIn(cat).map((it) => it.slug));
    const needle = q.trim().toLowerCase();
    return items.filter((it) => {
      if (inCat && !inCat.has(it.slug)) return false;
      if (status !== "all" && it.status !== status) return false;
      if (sidebar && !showAvail && it.status === "available") return false;
      if (sidebar && !showSold && it.status === "sold") return false;
      if (needle && !`${it.t} ${it.catLabel} ${it.spec} ${it.price}`.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [items, itemsIn, cat, status, q, sidebar, showAvail, showSold]);

  if (items.length === 0) return null;
  const renderKey = `${cat}|${status}|${q}|${showAvail}|${showSold}`;

  if (sidebar) {
    const catBtn = (key: string, label: string, n: number) => (
      <li key={key}>
        <button type="button" aria-pressed={cat === key ? "true" : "false"} onClick={() => pickCat(key)}>
          <span className="ae-opt-l">
            <span className="ae-check" aria-hidden="true" />
            {label}
          </span>
          <span className="cnt">{n}</span>
        </button>
      </li>
    );
    const nAvail = items.filter((it) => it.status === "available").length;
    const nActive = (cat !== "all" ? 1 : 0) + (showAvail && showSold ? 0 : 1);
    const statusBtn = (on: boolean, set: (v: boolean) => void, label: string, n: number) => (
      <li>
        <button type="button" role="checkbox" aria-checked={on ? "true" : "false"} onClick={() => set(!on)}>
          <span className="ae-opt-l">
            <span className="ae-check" aria-hidden="true" />
            {label}
          </span>
          <span className="cnt">{n}</span>
        </button>
      </li>
    );
    /* a filter group: its title folds the list open and shut with the arrow */
    const group = (id: string, title: string, open: boolean, setOpen: (v: boolean) => void, body: React.ReactNode) => (
      <div className={`ae-group${open ? " open" : ""}`}>
        <button type="button" className="ae-group-btn" aria-expanded={open ? "true" : "false"} aria-controls={id} onClick={() => setOpen(!open)}>
          <span>{title}</span>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        {open ? (
          <ul className="ae-opts" id={id}>
            {body}
          </ul>
        ) : null}
      </div>
    );
    return (
      <>
      {/* search on its own row: a search icon inside the box, no label above it */}
      <div className="ae-search-wrap">
      <div className="ae-search-bar">
      <label className="ae-search-row">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <path d="M15.5 15.5 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        <input
          type="search"
          placeholder={t("search_ph")}
          aria-label="Search equipment"
          value={q}
          autoComplete="off"
          role="combobox"
          aria-expanded={showSug ? "true" : "false"}
          aria-controls="ae-suggest"
          aria-activedescendant={showSug && sugActive >= 0 ? `ae-opt-${sugActive}` : undefined}
          onChange={(e) => {
            setQ(e.target.value);
            setSugActive(-1);
            setSugOpen(true);
          }}
          onFocus={() => setSugOpen(true)}
          onBlur={() => setTimeout(() => setSugOpen(false), 160)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setSugOpen(false);
            else if (e.key === "ArrowDown" && suggestions.length) {
              e.preventDefault();
              setSugOpen(true);
              setSugActive((a) => (a + 1) % suggestions.length);
            } else if (e.key === "ArrowUp" && suggestions.length) {
              e.preventDefault();
              setSugActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
            } else if (e.key === "Enter") {
              e.preventDefault();
              if (showSug && sugActive >= 0) chooseSug(sugActive);
              else setSugOpen(false);
            }
          }}
        />
      </label>
      <button
        type="button"
        className="ae-filter-btn"
        aria-label={`${t("ae_filters")}${nActive ? ` (${nActive})` : ""}`}
        aria-expanded={sheetOpen ? "true" : "false"}
        aria-controls="ae-filters-panel"
        onClick={() => setSheetOpen(true)}
      >
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="16" cy="7" r="2.4" fill="none" stroke="currentColor" strokeWidth="2.2" />
          <circle cx="10" cy="17" r="2.4" fill="none" stroke="currentColor" strokeWidth="2.2" />
        </svg>
        <span className="ae-filter-txt">{t("ae_filters")}</span>
        {nActive ? <span className="ae-filter-badge">{nActive}</span> : null}
      </button>
      </div>
      {showSug ? (
        <div className="cs-suggest ae-suggest" id="ae-suggest" role="listbox">
          {suggestions.length === 0 ? (
            <p className="cs-empty">No matches.</p>
          ) : (
            suggestions.map((s, i) => (
              <Link
                key={s.kind + s.key}
                id={`ae-opt-${i}`}
                role="option"
                aria-selected={i === sugActive ? "true" : "false"}
                className={`cs-opt${i === sugActive ? " is-active" : ""}${s.kind === "cat" ? " is-cat" : ""}`}
                href={s.href}
                onMouseDown={(e) => e.preventDefault()}
                onMouseEnter={() => setSugActive(i)}
                onClick={(e) => {
                  if (s.kind === "cat") {
                    e.preventDefault();
                    chooseSug(i);
                  }
                }}
              >
                {s.kind === "cat" ? (
                  <span className="cs-thumb cs-cat-ico">
                    <CatIcon cat={s.key} />
                  </span>
                ) : s.img ? (
                  <img className="cs-thumb" src={sized(s.img, 120)} alt="" loading="lazy" />
                ) : (
                  <span className="cs-thumb" />
                )}
                <span className="cs-text">
                  <b>{s.label}</b>
                  <small>
                    {s.kind === "cat" ? t("lbl_category") : ""}
                    {s.kind === "cat" && s.meta ? " · " : ""}
                    {s.meta}
                  </small>
                </span>
              </Link>
            ))
          )}
        </div>
      ) : null}
      </div>
      <div className="ae-layout">
        {sheetOpen ? <div className="ae-sheet-bg" onClick={() => setSheetOpen(false)} aria-hidden="true" /> : null}
        <aside id="ae-filters-panel" className={`ae-side${sheetOpen ? " sheet-open" : ""}`} aria-label={t("ae_filters")}>
          <div className="ae-side-head">
            <h2>{t("ae_filters")}</h2>
            <button type="button" className="ae-sheet-x" aria-label="Close filters" onClick={() => setSheetOpen(false)}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="ae-filters">
            {group(
              "aeCats",
              t("nav_categories"),
              openCats,
              setOpenCats,
              <>
                {catBtn("all", t("all_equipment"), items.length)}
                {CATEGORIES.map((c) => catBtn(c.key, catLabel(c.key), countFor(c.key)))}
                {catBtn(COMPANIES_KEY, t("nav_companies"), countFor(COMPANIES_KEY))}
              </>,
            )}
            {group(
              "aeAvail",
              t("ae_availability"),
              openAvail,
              setOpenAvail,
              <>
                {statusBtn(showAvail, setShowAvail, t("st_avail"), nAvail)}
                {statusBtn(showSold, setShowSold, t("st_sold"), items.length - nAvail)}
              </>,
            )}
          </div>
          <button type="button" className="btn-o ae-sheet-go" onClick={() => setSheetOpen(false)}>
            {t("ae_show_results")} ({list.length})
          </button>
        </aside>
        <div className="ae-main">
          <div className="pgrid" role="list" style={list.length === 0 ? { display: "none" } : undefined}>
            {list.map((it, i) => (
              <ListingCard key={`${renderKey}-${it.slug}`} it={it} i={i} />
            ))}
          </div>
          {/* how many are shown, at the end of the list: out of the chosen category */}
          <p className="list-count ae-count" aria-live="polite">
            {t("showing")} {list.length} {t("of")} {cat === "all" ? items.length : countFor(cat)}
          </p>
        </div>
      </div>
      </>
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
