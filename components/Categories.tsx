"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { CAT_ALTS, CAT_IMGS, CATEGORIES } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import CatIcon from "./CatIcon";
import { Arrow, Reveal, rvClass, useReveal } from "./ui";

/* Horizontal category cards; clicking one opens that category page. Prev / next
   scroll about a page of cards and disable at the ends. On phones the
   cards become a grid of 6 with "View All Categories" for the rest. */
export default function Categories() {
  const { t, catLabel } = useSite();
  const { countFor } = useCatalog();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [rvRef, shown] = useReveal();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const toggleSearch = () => {
    const open = !searchOpen;
    setSearchOpen(open);
    if (open) setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 60);
  };
  /* search every listing: opens All Equipment with the results */
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    window.location.assign(term ? `/all-equipment/?q=${encodeURIComponent(term)}` : "/all-equipment/");
  };

  const update = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setAtStart(el.scrollLeft <= 4);
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [update]);

  const step = () => {
    const el = trackRef.current;
    return el ? Math.max(300, Math.min(el.clientWidth * 0.85, 620)) : 300;
  };
  const plural = (n: number) => `${n} ${n === 1 ? t("listing") : t("listings")}`;

  return (
    <section className="block cats-sec" id="categories">
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("cats_title")}</h2>
          </div>
          <div className={`cat-search${searchOpen ? " open" : ""}`}>
            <form className="cs-form" role="search" onSubmit={submit} aria-hidden={searchOpen ? undefined : "true"}>
              <input
                ref={searchRef}
                type="search"
                name="q"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") setSearchOpen(false);
                }}
                placeholder={t("hero_search_ph")}
                aria-label={t("hero_search_ph")}
                enterKeyHint="search"
                autoComplete="off"
                tabIndex={searchOpen ? 0 : -1}
              />
              <button type="submit" className="cs-go" aria-label={t("lbl_search")} tabIndex={searchOpen ? 0 : -1}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
            <button type="button" className="cs-toggle" aria-label={searchOpen ? "Close search" : t("hero_search_ph")} aria-expanded={searchOpen ? "true" : "false"} onClick={toggleSearch}>
              {searchOpen ? (
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                  <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
                  <path d="M15.5 15.5 20.5 20.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              )}
            </button>
          </div>
        </Reveal>
        <div className="cat-slider">
        <button
          type="button"
          className="cat-side prev arrow-btn"
          aria-label="Previous categories"
          disabled={atStart}
          onClick={() => trackRef.current?.scrollBy({ left: -step(), behavior: "smooth" })}
        >
          <Arrow dir="left" />
        </button>
        <button
          type="button"
          className="cat-side next arrow-btn"
          aria-label="Next categories"
          disabled={atEnd}
          onClick={() => trackRef.current?.scrollBy({ left: step(), behavior: "smooth" })}
        >
          <Arrow />
        </button>
        <div
          ref={(n) => {
            trackRef.current = n;
            rvRef(n);
          }}
          className={rvClass(`cat-track${showAll ? " show-all" : ""}`, shown)}
          aria-label="Equipment categories"
        >
          {CATEGORIES.map((c) => {
            const img = CAT_IMGS[c.key];
            const n = countFor(c.key);
            return (
              <Link key={c.key} className="ccard" aria-label={`See ${c.label}`} href={`/category/${c.key}/`}>
                {img ? (
                  <span className="cc-media">
                    <img src={img} alt={CAT_ALTS[c.key] || c.label} loading="lazy" />
                  </span>
                ) : (
                  <span className="cc-media cc-panel">
                    <CatIcon cat={c.key} />
                    <span>{c.label}</span>
                  </span>
                )}
                <span className="cc-badge" aria-hidden="true">
                  {plural(n)}
                </span>
                <span className="cc-body">
                  <span className="cc-name">{catLabel(c.key)}</span>
                  <span className="cc-count">{plural(n)}</span>
                </span>
                <span className="cc-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            );
          })}
        </div>
        </div>
        <button
          type="button"
          className={`cat-all-btn${CATEGORIES.length > 6 ? " has-extra" : ""}`}
          aria-expanded={showAll ? "true" : "false"}
          onClick={() => setShowAll((s) => !s)}
        >
          {showAll ? t("show_less") : t("view_all_cats")}
        </button>
      </div>
    </section>
  );
}
