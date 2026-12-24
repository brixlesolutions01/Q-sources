"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { productUrl, type Product } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { ListingCard } from "./Listing";
import { Arrow } from "./ui";

/* Related equipment, the same rule on every product page: 4 to 6 listings,
   about 70% from the product's own category and the rest from other
   categories.
   - 4 or more others in its category: 4 of them and 2 from other categories (6).
   - 3: those 3 and 1 from another category (4).
   - fewer: what there is, topped up from other categories to 4.
   Only units for sale are shown, never sold ones. Its own category: newest
   first. Other categories: picked at random. The random pick is
   seeded by the product's slug, so a page always shows the same picks (and the
   pre-built page matches what the browser draws) while each product gets its
   own mix. */
const SAME = 4;
const MIN = 4;
const OTHER = 2;

/* a small seeded random (mulberry32) */
function seeded(text: string) {
  let a = 0;
  for (const ch of text) a = (Math.imul(a, 31) + ch.charCodeAt(0)) | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffled<T>(list: T[], rand: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/* Slides with the arrows, a swipe or the trackpad. */
export default function RelatedSlider({ p }: { p: Product }) {
  const { itemsIn } = useCatalog();
  const track = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const self = productUrl(p.slug);
  const seen = new Set([self]);
  const fresh = (it: { url: string }) => !seen.has(it.url) && !!seen.add(it.url);
  /* itemsIn lists them newest first */
  const pool = p.categories.flatMap((k) => itemsIn(k)).filter((it) => it.status !== "sold" && fresh(it));
  const others = shuffled(itemsIn("all").filter((it) => it.status !== "sold" && !seen.has(it.url)), seeded(p.slug));
  const same = pool.slice(0, SAME);
  const otherCount = same.length >= SAME ? OTHER : same.length === SAME - 1 ? 1 : MIN - same.length;
  const list = [...same, ...others.slice(0, otherCount)];

  const check = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft); /* negative in right-to-left languages */
    const start = x < 4;
    const end = x > el.scrollWidth - el.clientWidth - 4;
    setEnds((was) => (was.start === start && was.end === end ? was : { start, end }));
  }, []);
  useEffect(() => {
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, [check, list.length]);

  const move = (d: number) => {
    const el = track.current;
    const card = el?.querySelector<HTMLElement>(".pcard");
    if (!el || !card) return;
    const step = card.offsetWidth + 22;
    const page = Math.max(1, Math.floor((el.clientWidth + 22) / step)) * step;
    el.scrollBy({ left: d * page * (getComputedStyle(el).direction === "rtl" ? -1 : 1), behavior: "smooth" });
  };

  if (!list.length) return null;
  return (
    <section className="block pd-related">
      <div className="wrap">
        <div className="sec-head">
          <h2>Related Equipment</h2>
        </div>
        <div className="rel-stage">
          <button type="button" className="rel-arrow prev arrow-btn" aria-label="Previous equipment" disabled={ends.start} onClick={() => move(-1)}>
            <Arrow dir="left" />
          </button>
          <button type="button" className="rel-arrow next arrow-btn" aria-label="Next equipment" disabled={ends.end} onClick={() => move(1)}>
            <Arrow />
          </button>
        <div className="rel-track" role="list" ref={track} onScroll={check}>
          {list.map((it, i) => (
            <ListingCard key={it.url} it={it} i={i} />
          ))}
        </div>
        </div>
        <div className="rel-all">
          <Link className="btn-y" href="/all-equipment/">
            View All Equipment
          </Link>
        </div>
      </div>
    </section>
  );
}
