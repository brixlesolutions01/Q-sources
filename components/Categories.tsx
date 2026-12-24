"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CAT_ALTS, CAT_IMGS, CATEGORIES, COMPANIES_KEY } from "@/lib/data";
import { usePreloadNear } from "@/lib/preload";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import CatIcon from "./CatIcon";
import { Arrow, Reveal, rvClass, useReveal } from "./ui";
import { sized } from "@/lib/img";

/* Horizontal category cards; clicking one opens that category page. Prev / next
   scroll about a page of cards and disable at the ends. On phones the
   cards become a grid of 6 with "View All Categories" for the rest. */
export default function Categories() {
  const { t, catLabel } = useSite();
  const { forSaleIn, forSale } = useCatalog();
  const trackRef = useRef<HTMLDivElement | null>(null);
  /* carousel cards off to the side are fetched before the arrows reach them */
  const secRef = useRef<HTMLElement>(null);
  usePreloadNear(secRef, [...CATEGORIES.map((c) => CAT_IMGS[c.key]).filter(Boolean), "/assets/images/cat/slickline-company-trucks.webp"]);
  const [rvRef, shown] = useReveal();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [showAll, setShowAll] = useState(false);
  /* the search bar starts open; its × folds it away to the icon */
  const [searchOpen, setSearchOpen] = useState(true);
  const [q, setQ] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const toggleSearch = () => {
    const open = !searchOpen;
    setSearchOpen(open);
    if (open) setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 60);
  };
  /* suggestions while typing: matching categories, then matching products.
     A category opens its category page; a product opens its own page. */
  const [active, setActive] = useState(-1);
  const [listOpen, setListOpen] = useState(false);
  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (term.length < 1) return [] as { kind: "cat" | "product"; href: string; label: string; meta: string; img?: string | null }[];
    const words = term.split(/\s+/);
    const hit = (s: string) => words.every((w) => s.toLowerCase().includes(w));
    const cats = CATEGORIES.filter((c) => hit(`${c.label} ${catLabel(c.key)}`))
      .slice(0, 3)
      .map((c) => ({ kind: "cat" as const, href: `/all-equipment/?cat=${c.key}`, label: catLabel(c.key), meta: `${forSaleIn(c.key)} ${forSaleIn(c.key) === 1 ? t("listing") : t("listings")}` }));
    const prods = forSale.filter((it) => hit(`${it.t} ${it.spec}`))
      .slice(0, 6)
      .map((it) => ({ kind: "product" as const, href: it.url, label: it.t, meta: it.price || it.catLabel, img: it.img }));
    return [...cats, ...prods];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, forSale, catLabel, forSaleIn, t]);
  const showList = searchOpen && listOpen && q.trim().length > 0;
  /* Enter: the highlighted suggestion, otherwise every match on All Equipment */
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (active >= 0 && suggestions[active]) {
      window.location.assign(suggestions[active].href);
      return;
    }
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
    <section ref={secRef} className="block cats-sec" id="categories">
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
                onChange={(e) => {
                  setQ(e.target.value);
                  setActive(-1);
                  setListOpen(true);
                }}
                onFocus={() => setListOpen(true)}
                onBlur={() => setTimeout(() => setListOpen(false), 160)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    if (showList) setListOpen(false);
                    else setSearchOpen(false);
                  } else if (e.key === "ArrowDown" && suggestions.length) {
                    e.preventDefault();
                    setListOpen(true);
                    setActive((a) => (a + 1) % suggestions.length);
                  } else if (e.key === "ArrowUp" && suggestions.length) {
                    e.preventDefault();
                    setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
                  }
                }}
                role="combobox"
                aria-expanded={showList ? "true" : "false"}
                aria-controls="cat-suggest"
                aria-activedescendant={active >= 0 ? `cs-opt-${active}` : undefined}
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
            {showList ? (
              <div className="cs-suggest" id="cat-suggest" role="listbox">
                {suggestions.length === 0 ? (
                  <p className="cs-empty">No matches. Press Enter to search all equipment.</p>
                ) : (
                  suggestions.map((s, i) => (
                    <Link
                      key={s.href}
                      id={`cs-opt-${i}`}
                      role="option"
                      aria-selected={i === active ? "true" : "false"}
                      className={`cs-opt${i === active ? " is-active" : ""}${s.kind === "cat" ? " is-cat" : ""}`}
                      href={s.href}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActive(i)}
                    >
                      {s.kind === "cat" ? (
                        <span className="cs-thumb cs-cat-ico">
                          <CatIcon cat={CATEGORIES.find((c) => `/all-equipment/?cat=${c.key}` === s.href)?.key || ""} />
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
            const n = forSaleIn(c.key);
            return (
              <Link key={c.key} className="ccard" aria-label={`See ${c.label}`} href={`/all-equipment/?cat=${c.key}`}>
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
                <span className="cc-arrow arrow-plain" aria-hidden="true">
                  <Arrow />
                </span>
              </Link>
            );
          })}
          {/* Companies for Sale sits after the equipment categories */}
          <Link className="ccard ccard-co" aria-label={`See ${t("nav_companies")}`} href="/all-equipment/?cat=companies-for-sale">
            <span className="cc-media">
              <img src="/assets/images/cat/slickline-company-trucks.webp" alt="Slickline company trucks, oilfield companies for sale" loading="lazy" />
            </span>
            <span className="cc-badge" aria-hidden="true">
              {plural(forSaleIn(COMPANIES_KEY))}
            </span>
            <span className="cc-body">
              <span className="cc-name">{t("nav_companies")}</span>
              <span className="cc-count">{plural(forSaleIn(COMPANIES_KEY))}</span>
            </span>
            <span className="cc-arrow arrow-plain" aria-hidden="true">
              <Arrow />
            </span>
          </Link>
        </div>
        </div>
        <button
          type="button"
          className={`cat-all-btn${CATEGORIES.length + 1 > 6 ? " has-extra" : ""}`}
          aria-expanded={showAll ? "true" : "false"}
          onClick={() => setShowAll((s) => !s)}
        >
          {showAll ? t("show_less") : t("view_all_cats")}
        </button>
      </div>
    </section>
  );
}
