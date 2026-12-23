"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { preload } from "@/lib/preload";
import Link from "next/link";
import { API_BASE } from "./CatalogContext";
import VideoFacade from "./VideoFacade";
import { defaultVideoPoster } from "@/lib/img";

/* One photo or video, as the CMS gallery API gives it. */
type Item = {
  id: number | string;
  kind: "image" | "video";
  src: string;
  youtube?: string;
  poster?: string;
  title: string;
  caption?: string;
  alt?: string;
};

/* Shown until the CMS gallery has its own photos and videos: pictures and
   the company video already used on the site. */
const STARTER: Item[] = [
  { id: "s1", kind: "image", src: "/assets/images/wireline-truck-at-sunset.webp", title: "Wireline truck at sunset", alt: "Wireline truck parked at sunset" },
  { id: "s2", kind: "video", src: "https://www.youtube.com/watch?v=C5ikghG8vzk", youtube: "C5ikghG8vzk", poster: "/assets/images/about-video-poster.webp", title: "Quantum Resource Facilius", alt: "Company video" },
  { id: "s3", kind: "image", src: "/assets/images/slickline-service-truck.webp", title: "Slickline service truck", alt: "Slickline service truck" },
  { id: "s4", kind: "image", src: "/assets/images/cased-hole-2013-peterbilt.webp", title: "Cased hole truck, 2013 Peterbilt", alt: "Cased hole truck on a 2013 Peterbilt" },
  { id: "s5", kind: "image", src: "/assets/images/swab-rig-2015-kenworth-t800.webp", title: "Swab rig, 2015 Kenworth T800", alt: "Swab rig on a 2015 Kenworth T800" },
  { id: "s6", kind: "image", src: "/assets/images/warrior-logging-system.webp", title: "Warrior logging system", alt: "Warrior logging system panels" },
  { id: "s7", kind: "image", src: "/assets/images/coiled-tubing-unit.webp", title: "Coiled tubing unit", alt: "Coiled tubing unit" },
  { id: "s8", kind: "image", src: "/assets/images/pumpjack-at-sunset.webp", title: "Pumpjack at sunset", alt: "Pumpjack at sunset" },
  { id: "s9", kind: "image", src: "/assets/images/perforating-guns.webp", title: "Perforating guns", alt: "Perforating guns" },
  { id: "s10", kind: "image", src: "/assets/images/slickline-company-trucks.webp", title: "Slickline company trucks", alt: "Row of slickline company trucks" },
  { id: "s11", kind: "image", src: "/assets/images/cased-hole-2011-peterbilt-348.webp", title: "Cased hole truck, 2011 Peterbilt 348", alt: "Cased hole truck on a 2011 Peterbilt 348" },
  { id: "s12", kind: "image", src: "/assets/images/drilling-rig.webp", title: "Drilling rig", alt: "Drilling rig" },
  { id: "s13", kind: "image", src: "/assets/images/frac-equipment.webp", title: "Frac equipment", alt: "Frac equipment on site" },
  { id: "s14", kind: "image", src: "/assets/images/oilfield-truck-at-sunset.webp", title: "Oilfield truck at sunset", alt: "Oilfield truck at sunset" },
];

type Filter = "all" | "image" | "video";

const thumbOf = (it: Item) => it.kind === "image" ? it.src : it.poster || (it.youtube ? defaultVideoPoster : "");
const num = (n: number) => String(n).padStart(2, "0");

/* The grid's rhythm: in every run of eight tiles, the first is big (2×2)
   and the sixth is wide (2×1), so the wall never looks like a plain table. */
const tileClass = (i: number) => (i % 8 === 0 ? " g-big" : i % 8 === 5 ? " g-wide" : "");

export default function Gallery() {
  const [items, setItems] = useState<Item[]>(STARTER);
  const [filter, setFilter] = useState<Filter>("all");
  const [open, setOpen] = useState<number | null>(null);

  /* the CMS gallery replaces the starter pictures as soon as it has anything */
  useEffect(() => {
    let live = true;
    fetch(`${API_BASE}/gallery.php`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live && d && Array.isArray(d.items) && d.items.length) setItems(d.items);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const counts = useMemo(
    () => ({ all: items.length, image: items.filter((i) => i.kind === "image").length, video: items.filter((i) => i.kind === "video").length }),
    [items]
  );
  const shown = useMemo(() => (filter === "all" ? items : items.filter((i) => i.kind === filter)), [items, filter]);

  const tabs: [Filter, string][] = [
    ["all", "All"],
    ["image", "Photos"],
    ["video", "Videos"],
  ];

  return (
    <section className="block gal-sec">
      <div className="wrap">
        {/* breadcrumb and title on the page itself, no dark band (like All Equipment) */}
        <header className="ae-head gal-head">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true"> / </span>
            <Link href="/gallery/" aria-current="page">
              Gallery
            </Link>
          </nav>
          <h1>Gallery</h1>
        </header>
        <div className="gal-bar">
          <div className="gal-tabs" role="tablist" aria-label="Show">
            {tabs.map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={filter === key}
                className={filter === key ? "on" : undefined}
                onClick={() => setFilter(key)}
                disabled={key !== "all" && counts[key] === 0}
              >
                {label}
                <span className="gal-n">{counts[key]}</span>
              </button>
            ))}
          </div>
          <p className="gal-hint">Tap any tile to view it full screen.</p>
        </div>

        <ul className="gal-grid" key={filter}>
          {shown.map((it, i) => (
            <li key={it.id} className={`gal-tile${tileClass(i)}${it.kind === "video" ? " is-video" : ""}`} style={{ animationDelay: `${Math.min(i, 10) * 45}ms` }}>
              <button type="button" onClick={() => setOpen(i)} aria-label={`${it.kind === "video" ? "Play video" : "View photo"}: ${it.title || it.alt || ""}`}>
                {thumbOf(it) ? (
                  <img src={thumbOf(it)} alt={it.alt || it.title} loading={i < 4 ? "eager" : "lazy"} />
                ) : (
                  <video src={`${it.src}#t=0.5`} muted preload="metadata" playsInline aria-hidden="true" />
                )}
                <span className="gal-no" aria-hidden="true">
                  {num(i + 1)}
                </span>
                {it.kind === "video" ? (
                  <span className="gal-play" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path d="M8 5.5v13l11-6.5z" />
                    </svg>
                  </span>
                ) : null}
                <span className="gal-cap">
                  <span className="gal-kind">{it.kind === "video" ? "Video" : "Photo"}</span>
                  {it.title ? <b>{it.title}</b> : null}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>

      {open !== null && shown[open] ? <Viewer items={shown} index={open} onIndex={setOpen} onClose={() => setOpen(null)} /> : null}
    </section>
  );
}

/* Full-screen viewer: arrows, keys (← → Esc), swipe, and a strip of thumbnails. */
function Viewer({ items, index, onIndex, onClose }: { items: Item[]; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const it = items[index];
  const n = items.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const strip = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);
  /* the photos either side load in the background, so next/previous is instant */
  useEffect(() => {
    preload([-2, -1, 1, 2].map((d) => items[(index + d + n) % n]).filter((x) => x && x.kind === "image").map((x) => x.src));
  }, [index, n, items]);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    document.documentElement.classList.add("gal-lock");
    return () => {
      document.documentElement.classList.remove("gal-lock");
      prev?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  /* keep the current thumbnail in view */
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`);
    el?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  return (
    <div
      className="gal-view"
      role="dialog"
      aria-modal="true"
      aria-label={it.title || "Gallery"}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="gv-top">
        <span className="gv-count">
          <b>{num(index + 1)}</b> / {num(n)}
        </span>
        <button ref={closeBtn} type="button" className="gv-x" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="gv-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="gv-media" key={it.id}>
          {it.kind === "image" ? (
            <img src={it.src} alt={it.alt || it.title} />
          ) : it.youtube ? (
            <div className="gv-yt">
              <VideoFacade src={`https://www.youtube.com/embed/${it.youtube}`} title={it.title || "Video"} poster={it.poster || undefined} />
            </div>
          ) : (
            <video src={it.src} poster={it.poster || undefined} controls autoPlay playsInline />
          )}
        </div>
        {n > 1 ? (
          <>
            <button type="button" className="arrow-btn gv-prev" onClick={() => go(-1)} aria-label="Previous">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className="arrow-btn gv-next" onClick={() => go(1)} aria-label="Next">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      <div className="gv-foot">
        <div className="gv-text">
          <span className="gal-kind">{it.kind === "video" ? "Video" : "Photo"}</span>
          {it.title ? <h2>{it.title}</h2> : null}
          {it.caption ? <p>{it.caption}</p> : null}
        </div>
        {n > 1 ? (
          <div className="gv-strip" ref={strip}>
            {items.map((x, i) => (
              <button key={x.id} type="button" data-i={i} className={i === index ? "on" : undefined} onClick={() => onIndex(i)} aria-label={`Show ${i + 1}: ${x.title || x.alt || ""}`}>
                {thumbOf(x) ? <img src={thumbOf(x)} alt="" loading="lazy" /> : <video src={`${x.src}#t=0.5`} muted preload="metadata" aria-hidden="true" />}
                {x.kind === "video" ? <span className="gv-dot" aria-hidden="true" /> : null}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
