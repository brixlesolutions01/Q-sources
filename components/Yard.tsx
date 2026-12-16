"use client";

import Link from "next/link";
import { useState } from "react";
import { useCatalog } from "./CatalogContext";
import { ListingCard, ListingRow } from "./Listing";
import { useSite } from "./SiteContext";
import { Reveal, rvClass, useReveal } from "./ui";

/* the home page shows six listings; "View all" opens All Equipment */
const PAGE_SIZE = 6;

export default function Yard() {
  const { t, lang } = useSite();
  const { ITEMS } = useCatalog();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [toolsRef, toolsShown] = useReveal();
  const [manRef, manShown] = useReveal();

  const list = ITEMS;
  const show = list.slice(0, PAGE_SIZE);
  const renderKey = `${view}|${lang}`;

  return (
    <section className="block" id="yard" style={{ background: "var(--storm-pale)" }}>
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("inv_title")}</h2>
          </div>
        </Reveal>

        <div ref={toolsRef} className={rvClass("yard-tools yard-simple", toolsShown)}>
          <div className="yt-view" role="group" aria-label="View">
            <button type="button" aria-label="Grid view" title="Grid view" aria-pressed={view === "grid" ? "true" : "false"} onClick={() => setView("grid")}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
                <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
                <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
                <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1" />
              </svg>
            </button>
            <button type="button" aria-label="List view" title="List view" aria-pressed={view === "list" ? "true" : "false"} onClick={() => setView("list")}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <rect x="4" y="5" width="16" height="3" rx="1" />
                <rect x="4" y="10.5" width="16" height="3" rx="1" />
                <rect x="4" y="16" width="16" height="3" rx="1" />
              </svg>
            </button>
          </div>
        </div>

        <div
          ref={manRef}
          className={rvClass(view === "grid" ? "pgrid yard-grid" : "manifest yard-list", manShown)}
          role="list"
          style={list.length === 0 ? { display: "none" } : undefined}
        >
          {show.map((it, i) =>
            /* new key on every filter or view change, so the entry animation replays */
            view === "grid" ? (
              <ListingCard key={`${renderKey}-${i}`} it={it} i={i} />
            ) : (
              <ListingRow key={`${renderKey}-${i}`} it={it} i={i} />
            ),
          )}
        </div>

        <div className="viewall" hidden={list.length <= PAGE_SIZE}>
          <Link className="btn-y" href="/all-equipment/">
            {`${t("view_all")} ${t("listings")}`}
          </Link>
        </div>

      </div>
    </section>
  );
}
