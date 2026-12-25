"use client";

import Link from "next/link";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { altFor, categoryUrl, COMPANIES_KEY, DEFAULT_CATEGORIES, productUrl, type Category, serviceUrl, type Product } from "@/lib/data";
import { PICKS } from "@/lib/galleryPicks";
import { noCopies, sized, srcSetFor } from "@/lib/img";
import { API_BASE, useCatalog } from "./CatalogContext";
import { SOCIAL } from "./icons";
import { Arrow, IntentLink, Reveal, SectionLink } from "./ui";
import PhotoViewer from "./PhotoViewer";
import VideoFacade from "./VideoFacade";

/* One photo or video added in Admin > Gallery. */
type CmsItem = { id: number | string; kind: "image" | "video"; src: string; youtube?: string; poster?: string; title: string; caption?: string; alt?: string };

/* cats: the unit's categories (for the filter); detail: a close-up, shown smaller */
type Photo = { id: string; src: string; w: number; h: number; caption: string; alt: string; text?: string; measure?: boolean; sold?: boolean; href?: string; cats?: string[]; detail?: boolean };
type Video = { id: string; title: string; text?: string; youtube?: string; src?: string; poster?: string };

const YOUTUBE = SOCIAL.find((s) => s.label === "YouTube")!.href;

/* From the official channel, checked 23 December 2026. Videos added in
   Admin > Gallery take their place. The covers are the videos' own opening
   frames: YouTube has no clearer still of these two. */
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

/* small videos beside the big one */
const BESIDE = 2;

function VideoCard({ v, feature, span = 0 }: { v: Video; feature?: boolean; span?: number }) {
  return (
    <article className={feature ? "gl-feature" : undefined} style={feature && span ? { gridRow: `span ${span}` } : undefined}>
      {v.youtube ? (
        <VideoFacade src={`https://www.youtube.com/embed/${v.youtube}`} title={v.title} poster={v.poster || undefined} />
      ) : (
        <video src={v.src} poster={v.poster || undefined} controls preload="none" playsInline aria-label={v.title} />
      )}
      <h3>{v.title}</h3>
      {v.text ? <p>{v.text}</p> : null}
    </article>
  );
}

/* at most this many photos of units in each section; photos added in
   Admin > Gallery come on top */
const MAX = 40;
/* photos shown before "Show all" (whole rows, so a little more is fine) */
const FIRST = 9;
/* photos of trucks in the hero, taken out of the "All" wall below it */
const HERO = 3;
const ofPrimary = (p: Product) => p.categories.includes("slickline") || p.categories.includes("e-line-cased-hole");
const PAST_ONLY = new Set(PICKS.filter((k) => k.pastOnly).map((k) => k.src));
const single = (products: Product[]) => products.filter((p) => !p.categories.includes(COMPANIES_KEY));

/* The chosen photos of the current (or sold) units, then one photo of every
   other unit in the CMS, slickline and E-Line first, so a unit that is added,
   sold or given new photos in the admin always shows. A photo that is also on
   a sold unit counts as past, never as current. */
function photosOf(products: Product[], sold: boolean): Photo[] {
  /* a company for sale repeats photos of single units: those units decide */
  const units0 = single(products);
  const past = new Set([...PAST_ONLY, ...units0.filter((p) => p.sold).flatMap((p) => p.images)]);
  const units = units0.filter((p) => p.sold === sold);
  const out: Photo[] = [];
  const shown = new Set<string>();
  const allowed = (src: string) => !shown.has(src) && (sold || !past.has(src));
  const add = (x: Photo) => {
    out.push(x);
    shown.add(x.src);
  };
  /* a company's own photos (its pickups, tools, yard) come after the units' */
  const companies = sold ? [] : products.filter((p) => !p.sold && p.categories.includes(COMPANIES_KEY));
  for (const { pastOnly: _, ...k } of PICKS) {
    const p = allowed(k.src) ? (units.find((u) => u.images.includes(k.src)) ?? companies.find((u) => u.images.includes(k.src))) : undefined;
    if (p) add({ id: k.src, ...k, sold, cats: p.categories, href: sold ? undefined : productUrl(p.slug) });
  }
  const others = [...units, ...companies].filter((u) => !u.images.some((src) => shown.has(src))).sort((x, y) => Number(ofPrimary(y)) - Number(ofPrimary(x)));
  for (const p of others) {
    const i = p.images.findIndex(allowed);
    if (i >= 0) add({ id: p.slug, src: p.images[i], ...UNKNOWN, caption: p.title, alt: altFor(p, i), sold, cats: p.categories, href: sold ? undefined : productUrl(p.slug) });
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

/* Trucks in tall rows of two or three photos, close-ups in lower rows of three
   or four between them (a row's height is the page width divided by its
   shapes' sum). Photos keep their order within each kind. */
function mixRows(photos: Photo[]): Photo[][] {
  const t = rowsOf(photos.filter((x) => !x.detail), 3);
  const d = rowsOf(photos.filter((x) => x.detail), 4.6);
  const out: Photo[][] = [];
  for (let i = 0; i < Math.max(t.length, d.length); i++) {
    if (t[i]) out.push(t[i]);
    if (d[i]) out.push(d[i]);
  }
  return out;
}

/* Rows of whole photos: each one is as wide as its shape needs, so every row
   fills the width and nothing is cropped. Phones get their own rows of about
   two (--pw: a photo's width in its phone row), so both sides end level there
   too. Only the first rows show until "Show all"; the viewer always gets every
   photo, in the order shown. */
/* dark: the section is dark, so "Show all" is orange there; black on light */
function Wall({ photos, onOpen, more, label, dark }: { photos: Photo[]; onOpen: (items: Photo[], i: number) => void; more: string; label: string; dark?: boolean }) {
  const [all, setAll] = useState(false);
  const rows = useMemo(() => mixRows(photos), [photos]);
  const order = useMemo(() => rows.flat(), [rows]);
  const shown = useMemo(() => {
    if (all) return rows;
    const out: Photo[][] = [];
    let n = 0;
    for (const r of rows) {
      if (n >= FIRST) break;
      out.push(r);
      n += r.length;
    }
    return out;
  }, [rows, all]);
  const count = shown.reduce((s, r) => s + r.length, 0);
  const phone = useMemo(() => {
    const width = new Map<string, string>();
    for (const row of rowsOf(shown.flat(), 2.3)) {
      const sum = row.reduce((s, x) => s + ar(x), 0);
      for (const x of row) width.set(x.id, `calc((100% - ${(row.length - 1) * 10}px) * ${(ar(x) / sum).toFixed(4)} - 1px)`);
    }
    return width;
  }, [shown]);
  let i = -1;
  return (
    <>
      <div className="gl-wall" role="list" aria-label={label}>
        {shown.map((row) => (
          <div className={`gl-row${row[0]?.detail ? " is-detail" : ""}`} role="presentation" key={row[0]?.id} style={{ maxWidth: Math.round(row.reduce((s, x) => s + ar(x), 0) * 520) }}>
            {row.map((x) => {
              const at = ++i;
              return (
                <figure key={x.id} role="listitem" style={{ flexGrow: ar(x), "--pw": phone.get(x.id) } as CSSProperties}>
                  <button type="button" onClick={() => onOpen(order, at)} aria-label={`View full screen: ${x.caption}`}>
                    <img
                      src={sized(x.src, 1000)}
                      srcSet={srcSetFor(x.src)}
                      sizes={x.detail ? "(max-width:760px) 50vw, 25vw" : "(max-width:760px) 50vw, 50vw"}
                      data-src={x.src}
                      onError={noCopies}
                      width={x.w}
                      height={x.h}
                      style={{ aspectRatio: `${x.w} / ${x.h}` }}
                      alt={x.alt}
                      loading={at < 4 ? "eager" : "lazy"}
                    />
                  </button>
                  <figcaption>
                    <span>{x.caption}</span>
                    {x.href ? (
                      <Link href={x.href} className="gl-unit">
                        View this unit <Arrow />
                      </Link>
                    ) : null}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        ))}
      </div>
      {count < photos.length ? (
        <div className="gl-more">
          <button type="button" className={dark ? "btn-o" : "btn-y"} onClick={() => setAll(true)}>
            {more.replace("{n}", String(photos.length))}
          </button>
        </div>
      ) : null}
    </>
  );
}

/* The hero's big photo beside two stacked ones, every photo whole: --big is the
   width at which the big one is exactly as tall as the two others and the 10px
   gap between them. */
function mosaicOf([a, b, c]: Photo[]): CSSProperties {
  const k = 1 / (1 / ar(b) + 1 / ar(c));
  return { "--big": `calc((100% - ${(10 - 10 * k).toFixed(2)}px) * ${(ar(a) / (ar(a) + k)).toFixed(4)})` } as CSSProperties;
}

/* short names for the filter chips */
const CHIP: Record<string, string> = {
  "e-line-cased-hole": "E-Line & Cased Hole",
  slickline: "Slickline",
  "support-equipment": "Support Equipment",
  "swab-rigs": "Swab Rigs",
  "downhole-tooling": "Downhole Tooling",
  "coiled-tubing": "Coiled Tubing",
  pce: "Pressure Control",
};

/* the short name, unless the category was renamed in the admin */
const chipOf = (c: Category) => (CHIP[c.key] && DEFAULT_CATEGORIES.some((d) => d.key === c.key && d.label === c.label) ? CHIP[c.key] : c.label);

/* the category shown on a photo in the viewer: slickline or E-Line first */
const categoryOf = (keys: string[], all: Category[]) => {
  const mine = all.filter((c) => c.key !== COMPANIES_KEY && keys.includes(c.key));
  const c = mine.find((x) => x.key === "slickline") ?? mine.find((x) => x.key === "e-line-cased-hole") ?? mine[0];
  return c && chipOf(c);
};

export default function Gallery() {
  const { products, categories } = useCatalog();
  const [cms, setCms] = useState<CmsItem[]>([]);
  const [open, setOpen] = useState<{ items: Photo[]; i: number; label: string } | null>(null);
  const [filter, setFilter] = useState("all");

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
  /* sold units, then the photos added in the admin */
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
  /* the same counts as the home page and All Equipment: every listing */
  const inStock = products.filter((p) => !p.sold).length;
  const handled = products.filter((p) => p.sold).length;

  /* the hero shows the first truck photos; "All" below starts after them */
  const hero = useMemo(() => focus.filter((x) => !x.detail).slice(0, HERO), [focus]);
  const chips = useMemo(() => {
    const out = categories.filter((c) => focus.some((x) => x.cats?.includes(c.key)));
    return [{ key: "all", label: "All" }, ...out.map((c) => ({ key: c.key, label: chipOf(c) }))];
  }, [focus, categories]);
  const shown = useMemo(() => {
    if (filter === "all") return focus.filter((x) => !hero.includes(x));
    return focus.filter((x) => x.cats?.includes(filter));
  }, [focus, hero, filter]);
  /* a filter that no longer has photos (the catalog changed) goes back to All */
  useEffect(() => {
    if (filter !== "all" && !chips.some((c) => c.key === filter)) setFilter("all");
  }, [chips, filter]);

  const stats = [
    { id: "equipment-in-focus", n: inStock, label: inStock === 1 ? "listing for sale" : "listings for sale" },
    { id: "previously-handled", n: handled, label: "previously handled" },
  ].filter((s) => s.n > 0);

  return (
    <>
      <section className="gl-hero">
        <div className="wrap gl-hero-in">
          <div className="gl-hero-text">
            <nav className="crumbs" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true"> / </span>
              <Link href="/gallery/" aria-current="page">
                Gallery
              </Link>
            </nav>
            <h1>Oilfield Equipment Gallery</h1>
            <p>
              Explore our portfolio of past and present oilfield equipment through photography and videos, featuring slickline units, E-Line
              equipment, and other specialized oilfield equipment.
            </p>
            {stats.length ? (
              <ul className="gl-stats">
                {stats.map((s) => (
                  <li key={s.id}>
                    <SectionLink section={s.id}>
                      <b>{s.n}</b> {s.label}
                    </SectionLink>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
          {hero.length === HERO ? (
            <div className="gl-mosaic" style={mosaicOf(hero)}>
              {hero.map((x, i) => (
                <button key={x.id} type="button" onClick={() => setOpen({ items: focus, i: focus.indexOf(x), label: "Current inventory" })} aria-label={`View full screen: ${x.caption}`}>
                  <img
                    src={sized(x.src, 1000)}
                    srcSet={srcSetFor(x.src)}
                    sizes={i ? "(max-width:760px) 50vw, 25vw" : "(max-width:760px) 100vw, 36vw"}
                    data-src={x.src}
                    onError={noCopies}
                    width={x.w}
                    height={x.h}
                    style={{ aspectRatio: `${x.w} / ${x.h}` }}
                    alt={x.alt}
                    fetchPriority={i ? undefined : "high"}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section className="block gl-focus" id="equipment-in-focus" aria-labelledby="gl-focus-title">
        <div className="wrap">
          <div className="gl-focus-head">
            <h2 id="gl-focus-title">Equipment in Focus</h2>
            {chips.length > 2 ? (
              <div className="gl-chips" role="group" aria-label="Show equipment">
                {chips.map((c) => (
                  <button key={c.key} type="button" className={filter === c.key ? "on" : undefined} aria-pressed={filter === c.key} onClick={() => setFilter(c.key)}>
                    {c.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <Wall
            key={filter}
            photos={shown}
            label="Equipment in focus"
            more="Show all {n} photos"
            onOpen={(items, i) => setOpen({ items, i, label: "Current inventory" })}
          />
          <p className="gl-links">
            These units are in our current inventory. See the listings: <Link href={categoryUrl("slickline")}>Slickline equipment</Link>,{" "}
            <Link href={categoryUrl("e-line-cased-hole")}>E-Line and cased hole equipment</Link> or <Link href="/all-equipment/">all equipment</Link>.
          </p>
        </div>
      </section>

      {past.length ? (
        <section className="block gl-past" id="previously-handled" aria-labelledby="gl-past-title">
          <div className="wrap">
            <Reveal className="gl-head">
              {handled ? <span className="gl-tally">{handled} {handled === 1 ? "unit" : "units"} handled · not for sale</span> : null}
              <h2 id="gl-past-title">Previously Handled Equipment</h2>
              <p>
                Explore equipment previously handled by <span className="gl-nb">Q-Resources</span>, reflecting our experience across a range of oilfield equipment categories. It is
                shown as a record of past work and is not for sale.
              </p>
            </Reveal>
            <Wall dark photos={past} label="Previously handled equipment" more="Show all {n} photos" onOpen={(items, i) => setOpen({ items, i, label: "Previously handled" })} />
          </div>
        </section>
      ) : null}

      <section className="block gl-videos" id="equipment-videos" aria-labelledby="gl-videos-title">
        <div className="wrap">
          <Reveal className="gl-head">
            <h2 id="gl-videos-title">Equipment Videos</h2>
            <p>Take a closer look at oilfield equipment through videos from the official <span className="gl-nb">Q-Resources</span> YouTube channel.</p>
          </Reveal>
          {/* the first video big with two beside it; more go in rows of small ones below */}
          <div className={`gl-video-grid${videos.length > 1 ? " has-feature" : ""}${videos.length > BESIDE ? " is-level" : ""}`}>
            {videos.slice(0, BESIDE + 1).map((v, i) => (
              <VideoCard key={v.id} v={v} feature={i === 0} span={Math.min(videos.length - 1, BESIDE)} />
            ))}
          </div>
          {videos.length > BESIDE + 1 ? (
            <div className="gl-video-grid gl-video-more">
              {videos.slice(BESIDE + 1).map((v) => (
                <VideoCard key={v.id} v={v} />
              ))}
            </div>
          ) : null}
          <div className="gl-channel">
            <p>Videos show equipment as it was when filmed. For units available now, see the current inventory.</p>
            <a className="btn-y" href={YOUTUBE} target="_blank" rel="noopener noreferrer">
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
                Our <Link href={serviceUrl("find")}>equipment sourcing</Link> capabilities extend beyond our currently listed inventory. Share your
                equipment requirements with our team, and we can help you identify suitable opportunities.
              </p>
            </div>
            <div className="gl-cta-btns">
              <IntentLink className="btn-o" intent="Buy equipment">
                Request Equipment
              </IntentLink>
              <Link className="hcta" href="/all-equipment/">
                Browse Available Equipment
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {open && open.items[open.i] ? (
        <PhotoViewer
          items={open.items.map((x) => ({
            src: x.src,
            alt: x.alt,
            caption: x.caption,
            text: x.text,
            href: x.href,
            tags: [open.label, ...(x.cats ? [categoryOf(x.cats, categories)].filter((c): c is string => !!c) : [])],
          }))}
          label={open.label}
          index={open.i}
          onIndex={(i) => setOpen({ ...open, i })}
          onClose={() => setOpen(null)}
        />
      ) : null}
    </>
  );
}
