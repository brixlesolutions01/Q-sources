"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { ListingCard } from "./Listing";
import { Arrow } from "./ui";

const MAX = 12;
const FILL = 6; /* a small category is topped up with other units, so there is something to slide */

/* Other listings under a product: same categories first, units still for sale
   before sold ones. Slides with the arrows, a swipe or the trackpad. */
export default function RelatedSlider({ p }: { p: Product }) {
  const { itemsIn } = useCatalog();
  const track = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const seen = new Set([`/equipment/${p.slug}/`]);
  const fresh = (it: { url: string }) => !seen.has(it.url) && !!seen.add(it.url);
  const same = p.categories.flatMap((k) => itemsIn(k)).filter(fresh);
  same.sort((a, b) => Number(a.status === "sold") - Number(b.status === "sold"));
  const rest = itemsIn("all").filter((it) => it.status !== "sold").filter(fresh);
  const list = [...same, ...rest.slice(0, Math.max(0, FILL - same.length))].slice(0, MAX);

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
          <Link className="btn-o" href="/all-equipment/">
            View All Equipment
          </Link>
        </div>
      </div>
    </section>
  );
}
