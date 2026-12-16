"use client";

import { useState, type FormEvent } from "react";
import { useSite } from "./SiteContext";

/* A single search field right under the home hero. It searches every
   listing: Enter (or the arrow) opens All Equipment with the results. */
export default function HomeSearch() {
  const { t } = useSite();
  const [q, setQ] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    window.location.assign(term ? `/all-equipment/?q=${encodeURIComponent(term)}` : "/all-equipment/");
  };
  return (
    <section className="hs-band">
      <div className="wrap">
        <form className="home-search" role="search" onSubmit={submit}>
          <svg className="hs-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5 20.5 20.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            name="q"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("hero_search_ph")}
            aria-label={t("hero_search_ph")}
            enterKeyHint="search"
            autoComplete="off"
          />
          <button type="submit" aria-label={t("lbl_search")}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </form>
      </div>
    </section>
  );
}
