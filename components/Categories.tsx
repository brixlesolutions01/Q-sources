"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CAT_ALTS, CAT_IMGS, CATEGORIES } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import CatIcon from "./CatIcon";
import { Reveal, rvClass, useReveal } from "./ui";

/* Horizontal category cards; clicking one filters the yard. Prev / next
   scroll about a page of cards and disable at the ends. On phones the
   cards become a grid of 6 with "View All Categories" for the rest. */
export default function Categories() {
  const { t, catLabel, goCategory } = useSite();
  const { countFor } = useCatalog();
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [rvRef, shown] = useReveal();
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [showAll, setShowAll] = useState(false);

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
          <div style={{ display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
            <p>{t("cats_desc")}</p>
            <div className="cat-nav">
              <button
                type="button"
                aria-label="Previous categories"
                disabled={atStart}
                onClick={() => trackRef.current?.scrollBy({ left: -step(), behavior: "smooth" })}
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next categories"
                disabled={atEnd}
                onClick={() => trackRef.current?.scrollBy({ left: step(), behavior: "smooth" })}
              >
                →
              </button>
            </div>
          </div>
        </Reveal>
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
              <button key={c.key} type="button" className="ccard" aria-label={`See ${c.label} in inventory`} onClick={() => goCategory(c.key)}>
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
              </button>
            );
          })}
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
