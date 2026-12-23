"use client";

import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { altFor, COMPANIES_KEY, productUrl, type Product } from "@/lib/data";
import { PICKS } from "@/lib/galleryPicks";
import { noCopies, sized, srcSetFor } from "@/lib/img";
import { preload } from "@/lib/preload";
import { API_BASE, useCatalog } from "./CatalogContext";
import { SOCIAL } from "./icons";
import { IntentLink, Reveal } from "./ui";
import VideoFacade from "./VideoFacade";

/* One photo or video added in Admin > Gallery. */
type CmsItem = { id: number | string; kind: "image" | "video"; src: string; youtube?: string; poster?: string; title: string; caption?: string; alt?: string };

type Photo = { id: string; src: string; w: number; h: number; caption: string; alt: string; text?: string; measure?: boolean; sold?: boolean; href?: string };
type Video = { id: string; title: string; text?: string; youtube?: string; src?: string; poster?: string };

const YOUTUBE = SOCIAL.find((s) => s.label === "YouTube")!.href;

/* From the official channel, checked 23 December 2026. Videos added in
   Admin > Gallery take their place. */
const VIDEOS: Video[] = [
  {
    id: "v1",
    youtube: "dalVWibDhiw",
    poster: "/assets/images/video-slickline-quick-rig.webp",
    title: "Slickline Quick Rig",
    text: "A slickline quick rig on a 2002 Peterbilt, with its crane and drum. Published October 2020.",
  },
  {
    id: "v2",
    youtube: "TCnpb-pGIgw",
    poster: "/assets/images/video-plug-and-perf-truck.webp",
    title: "Plug & Perf Truck",
    text: "A plug and perf wireline truck with a Warrior logging system. Published November 2020.",
  },
];

/* at most this many photos of units in each section; photos added in
   Admin > Gallery come on top */
const MAX = 40;
const ofPrimary = (p: Product) => p.categories.includes("slickline") || p.categories.includes("e-line-cased-hole");
const PAST_ONLY = new Set(PICKS.filter((k) => k.pastOnly).map((k) => k.src));

/* The chosen photos of the current (or sold) units, then one photo of every
   other unit in the CMS, slickline and E-Line first, so a unit that is added,
   sold or given new photos in the admin always shows. A photo that is also on
   a sold unit counts as past, never as current. */
function photosOf(products: Product[], sold: boolean): Photo[] {
  /* a company for sale repeats photos of single units: those units decide */
  const single = products.filter((p) => !p.categories.includes(COMPANIES_KEY));
  const past = new Set([...PAST_ONLY, ...single.filter((p) => p.sold).flatMap((p) => p.images)]);
  const units = single.filter((p) => p.sold === sold);
  const out: Photo[] = [];
  const shown = new Set<string>();
  const allowed = (src: string) => !shown.has(src) && (sold || !past.has(src));
  const add = (x: Photo) => {
    out.push(x);
    shown.add(x.src);
  };
  for (const { pastOnly: _, ...k } of PICKS) {
    const p = allowed(k.src) ? units.find((u) => u.images.includes(k.src)) : undefined;
    if (p) add({ id: k.src, ...k, sold, href: sold ? undefined : productUrl(p.slug) });
  }
  const others = units.filter((u) => !u.images.some((src) => shown.has(src))).sort((x, y) => Number(ofPrimary(y)) - Number(ofPrimary(x)));
  for (const p of others) {
    const i = p.images.findIndex(allowed);
    if (i >= 0) add({ id: p.slug, src: p.images[i], ...UNKNOWN, caption: p.title, alt: altFor(p, i), sold, href: sold ? undefined : productUrl(p.slug) });
  }
  return out.slice(0, MAX);
}

/* Photos from the CMS come without a size: they are taken as 4:3 until the
   browser has read the real shape, so an upright photo is never cropped. */
const UNKNOWN = { w: 4, h: 3, measure: true };

function useShapes(photos: Photo[]): Photo[] {
  const [shapes, setShapes] = useState<Record<string, [number, number]>>({});
  const asked = useRef(new Set<string>());
  useEffect(() => {
    for (const { src, measure } of photos) {
      if (!measure || asked.current.has(src)) continue;
      asked.current.add(src);
      const small = srcSetFor(src)?.split(" ")[0] ?? src;
      const im = new Image();
      im.onload = () => {
        if (im.naturalWidth) setShapes((s) => ({ ...s, [src]: [im.naturalWidth, im.naturalHeight] }));
      };
      /* older uploads have no small copy */
      im.onerror = () => {
        if (im.src.endsWith(src)) return;
        im.src = src;
      };
      im.src = small;
    }
  }, [photos]);
  return useMemo(() => photos.map((x) => (x.measure && shapes[x.src] ? { ...x, w: shapes[x.src][0], h: shapes[x.src][1] } : x)), [photos, shapes]);
}

const ar = (x: Photo) => x.w / x.h;

/* Splits the photos, in order, into rows of about the same height (each row's
   shapes add up to nearly the same width), so no row is left half empty. */
function rowsOf(photos: Photo[], target: number): Photo[][] {
  const n = photos.length;
  if (!n) return [];
  const total = photos.reduce((s, x) => s + ar(x), 0);
  const rows = Math.min(n, Math.max(1, Math.round(total / target)));
  const goal = total / rows;
  /* cost[r][i]: the best split of the first i photos into r rows */
  const cost = Array.from({ length: rows + 1 }, () => Array<number>(n + 1).fill(Infinity));
  const from = Array.from({ length: rows + 1 }, () => Array<number>(n + 1).fill(0));
  cost[0][0] = 0;
  for (let r = 1; r <= rows; r++)
    for (let i = r; i <= n; i++) {
      let sum = 0;
      for (let j = i - 1; j >= r - 1; j--) {
        sum += ar(photos[j]);
        const c = cost[r - 1][j] + (sum - goal) ** 2;
        if (c < cost[r][i]) {
          cost[r][i] = c;
          from[r][i] = j;
        }
      }
    }
  const out: Photo[][] = [];
  for (let r = rows, i = n; r > 0; r--) {
    out.unshift(photos.slice(from[r][i], i));
    i = from[r][i];
  }
  return out;
}

/* Rows of whole photos: each one is as wide as its shape needs, so every row
   fills the width and nothing is cropped. Phones get their own, narrower rows
   (--pw: a photo's width in its phone row), so both sides end level there too.
   lead: how many photos share the big first row. */
function Wall({ photos, onOpen, lead = 0, target }: { photos: Photo[]; onOpen: (i: number) => void; lead?: number; target: number }) {
  const rows = useMemo(() => [...(lead ? [photos.slice(0, lead)] : []), ...rowsOf(photos.slice(lead), target)], [photos, lead, target]);
  const phone = useMemo(() => {
    const width = new Map<string, string>();
    for (const row of [...photos.slice(0, lead).map((x) => [x]), ...rowsOf(photos.slice(lead), 2.3)]) {
      const sum = row.reduce((s, x) => s + ar(x), 0);
      for (const x of row) width.set(x.id, `calc((100% - ${(row.length - 1) * 10}px) * ${(ar(x) / sum).toFixed(4)} - 1px)`);
    }
    return width;
  }, [photos, lead]);
  let i = -1;
  return (
    <div className={`gl-wall${lead ? " has-lead" : ""}`} role="list">
      {rows.map((row) => (
        <div className="gl-row" role="presentation" key={row[0]?.id} style={{ maxWidth: Math.round(row.reduce((s, x) => s + ar(x), 0) * 520) }}>
          {row.map((x) => {
            const at = ++i;
            return (
              <figure key={x.id} role="listitem" style={{ flexGrow: ar(x), "--pw": phone.get(x.id) } as CSSProperties}>
                <button type="button" onClick={() => onOpen(at)} aria-label={`View full screen: ${x.caption}`}>
                  <img
                    src={sized(x.src, 1000)}
                    srcSet={srcSetFor(x.src)}
                    sizes={at < lead ? "(max-width:760px) 100vw, 50vw" : "(max-width:760px) 50vw, 36vw"}
                    data-src={x.src}
                    onError={noCopies}
                    width={x.w}
                    height={x.h}
                    style={{ aspectRatio: `${x.w} / ${x.h}` }}
                    alt={x.alt}
                    loading={at < lead ? "eager" : "lazy"}
                  />
                </button>
                <figcaption>
                  {x.caption}
                  {x.sold ? <span className="gl-sold">Sold</span> : null}
                </figcaption>
              </figure>
            );
          })}
        </div>
      ))}
    </div>
  );
}

export default function Gallery() {
  const { products } = useCatalog();
  const [cms, setCms] = useState<CmsItem[]>([]);
  const [open, setOpen] = useState<{ set: "focus" | "past"; i: number } | null>(null);

  useEffect(() => {
    let live = true;
    fetch(`${API_BASE}/gallery.php`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (live && d && Array.isArray(d.items)) setCms(d.items);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  const focus = useShapes(useMemo(() => photosOf(products, false), [products]));
  /* sold units, then the photos added in the admin. Those carry no "Sold" mark:
     only a unit marked sold in the CMS does. */
  const past = useShapes(useMemo<Photo[]>(
    () => [
      ...photosOf(products, true),
      ...cms
        .filter((g) => g.kind === "image")
        .map((g) => ({ id: `cms-${g.id}`, src: g.src, ...UNKNOWN, caption: g.title || "Previously handled equipment", text: g.caption, alt: g.alt || g.title || "Previously handled oilfield equipment" })),
    ],
    [products, cms],
  ));
  const videos = useMemo<Video[]>(() => {
    const own = cms.filter((g) => g.kind === "video").map((g) => ({ id: `cms-${g.id}`, title: g.title || "Equipment video", text: g.caption, youtube: g.youtube, src: g.src, poster: g.poster }));
    return own.length ? own : VIDEOS;
  }, [cms]);

  const photos = open ? (open.set === "focus" ? focus : past) : [];

  return (
    <>
      <section className="block gl-focus">
        <div className="wrap">
          <header className="ae-head">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true"> / </span>
              <Link href="/gallery/" aria-current="page">
                Gallery
              </Link>
            </nav>
            <h1>Oilfield Equipment Gallery</h1>
            <p className="ae-desc">
              Explore our portfolio of past and present oilfield equipment through photography and videos, featuring slickline units, E-Line
              equipment, and other specialized oilfield equipment.
            </p>
          </header>

          <h2 id="equipment-in-focus">Equipment in Focus</h2>
          <Wall photos={focus} lead={2} target={3.7} onOpen={(i) => setOpen({ set: "focus", i })} />
          <p className="gl-links">
            These units are in our current inventory. See the listings: <Link href="/category/slickline/">Slickline equipment</Link>,{" "}
            <Link href="/category/e-line-cased-hole/">E-Line and cased hole equipment</Link> or <Link href="/all-equipment/">all equipment</Link>.
          </p>
        </div>
      </section>

      {past.length ? (
        <section className="block gl-past" aria-labelledby="previously-handled">
          <div className="wrap">
            <Reveal className="gl-head">
              <h2 id="previously-handled">Previously Handled Equipment</h2>
              <p>
                Explore equipment previously handled by <span className="gl-nb">Q-Resources</span>, reflecting our experience across a range of oilfield equipment categories. It is
                shown as a record of past work and is not for sale.
              </p>
            </Reveal>
            <Wall photos={past} target={4.4} onOpen={(i) => setOpen({ set: "past", i })} />
          </div>
        </section>
      ) : null}

      <section className="block gl-videos" aria-labelledby="equipment-videos">
        <div className="wrap">
          <Reveal className="gl-head">
            <h2 id="equipment-videos">Equipment Videos</h2>
            <p>Take a closer look at oilfield equipment through videos from the official <span className="gl-nb">Q-Resources</span> YouTube channel.</p>
          </Reveal>
          <div className="gl-video-grid">
            {videos.map((v) => (
              <article key={v.id}>
                {v.youtube ? (
                  <VideoFacade src={`https://www.youtube.com/embed/${v.youtube}`} title={v.title} poster={v.poster || undefined} />
                ) : (
                  <video src={v.src} poster={v.poster || undefined} controls preload="none" playsInline aria-label={v.title} />
                )}
                <h3>{v.title}</h3>
                {v.text ? <p>{v.text}</p> : null}
              </article>
            ))}
          </div>
          <div className="gl-channel">
            <p>Videos show equipment as it was when filmed. For units available now, see the current inventory.</p>
            <a className="gl-btn-line" href={YOUTUBE} target="_blank" rel="noopener noreferrer">
              Visit Our YouTube Channel
            </a>
          </div>
        </div>
      </section>

      <section className="block q-cta-sec" aria-labelledby="gl-cta">
        <div className="wrap">
          <Reveal className="svc-cta has-text gl-cta">
            <div className="q-cta-copy">
              <h2 id="gl-cta">Looking for Similar Equipment?</h2>
              <p>
                Our <Link href="/services/#find">equipment sourcing</Link> capabilities extend beyond our currently listed inventory. Share your
                equipment requirements with our team, and we can help you identify suitable opportunities.
              </p>
            </div>
            <div className="gl-cta-btns">
              <IntentLink className="btn-o" intent="Buy equipment">
                Request Equipment
              </IntentLink>
              <Link className="gl-btn-line" href="/all-equipment/">
                Browse Available Equipment
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {open && photos[open.i] ? (
        <Viewer
          items={photos}
          index={open.i}
          label={open.set === "focus" ? "Current inventory" : "Previously handled"}
          onIndex={(i) => setOpen({ set: open.set, i })}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  );
}

const num = (n: number) => String(n).padStart(2, "0");

/* Full-screen viewer: arrows, keys (← → Esc), swipe, and a strip of thumbnails. */
function Viewer({ items, index, label, onIndex, onClose }: { items: Photo[]; index: number; label: string; onIndex: (i: number) => void; onClose: () => void }) {
  const it = items[index];
  const n = items.length;
  const go = useCallback((d: number) => onIndex((index + d + n) % n), [index, n, onIndex]);
  const box = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const touch = useRef<number | null>(null);

  /* the photos either side load in the background, so next/previous is instant */
  useEffect(() => {
    preload([-1, 1, 2].map((d) => items[(index + d + n) % n].src));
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
      else if (e.key === "Tab" && box.current) {
        /* Tab stays inside the viewer */
        const all = [...box.current.querySelectorAll<HTMLElement>("button,a[href]")];
        const first = all[0];
        const last = all[all.length - 1];
        const at = document.activeElement;
        if (!box.current.contains(at) || (e.shiftKey ? at === first : at === last)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  /* keep the current thumbnail in view */
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  return (
    <div
      ref={box}
      className="gal-view"
      role="dialog"
      aria-modal="true"
      aria-label={`${label}: photos`}
      onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0].clientX : null)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (strip.current?.contains(e.target as Node)) return;
        if (Math.abs(dx) > 50) go((dx < 0 ? 1 : -1) * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1));
      }}
    >
      <div className="gv-top">
        <span className="gv-count" aria-live="polite">
          <b>{num(index + 1)}</b> / {num(n)}
        </span>
        <button ref={closeBtn} type="button" className="gv-x" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="gv-stage" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="gv-media" key={it.id} onClick={(e) => e.target === e.currentTarget && onClose()}>
          <img src={it.src} alt={it.alt} />
        </div>
        {n > 1 ? (
          <>
            <button type="button" className="arrow-btn gv-prev" onClick={() => go(-1)} aria-label="Previous photo">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M15 5l-7 7 7 7" />
              </svg>
            </button>
            <button type="button" className="arrow-btn gv-next" onClick={() => go(1)} aria-label="Next photo">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </>
        ) : null}
      </div>

      <div className="gv-foot">
        <div className="gv-text">
          <span className="gal-kind">{it.sold ? "Sold" : label}</span>
          <p className="gv-title">{it.caption}</p>
          {it.text ? <p className="gv-more">{it.text}</p> : null}
          {it.href ? <Link href={it.href}>View this listing</Link> : null}
        </div>
        {n > 1 ? (
          <div className="gv-strip" ref={strip}>
            {items.map((x, i) => (
              <button key={x.id} type="button" data-i={i} className={i === index ? "on" : undefined} aria-current={i === index} onClick={() => onIndex(i)} aria-label={`Photo ${i + 1}: ${x.caption}`}>
                <img src={sized(x.src, 240)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
