"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Item = { year: string; label: string; paragraphs: string[]; image?: string; imagePos?: string };

/* About → "Our Story": a top-to-bottom timeline with a straight line down
   the middle (down the left on phones). It scrolls with the page like every
   other section (no pinning, which made the scroll stop and catch). As the
   page scrolls, the orange line grows with it, written straight to the page
   each frame as a GPU transform, and each year's card and picture fade in as
   they reach the middle of the screen. Without JavaScript, or with reduced
   motion, it is a plain list. */
export default function StoryTimeline({ title, items }: { title: string; items: Item[] }) {
  const outer = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fillEl = useRef<HTMLElement>(null);
  const [reveal, setReveal] = useState(false);
  const [reached, setReached] = useState(items.length - 1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = track.current, f = fillEl.current;
    if (!t || !f) return;
    setReveal(true);
    setReached(-1);

    let mids: number[] = [];
    let tops: number[] = [];
    let lineH = 1;
    const layout = () => {
      const els = Array.from(t.querySelectorAll<HTMLElement>(".tl-item"));
      mids = els.map((el) => {
        const dot = el.querySelector<HTMLElement>(".tl-dot");
        return el.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : el.offsetHeight / 2);
      });
      tops = els.map((el) => el.offsetTop + 40);
      lineH = t.offsetHeight || 1;
    };

    let raf = 0;
    let last = -2;
    const frame = () => {
      raf = 0;
      /* how far down the timeline the middle-low part of the screen is */
      const top = t.getBoundingClientRect().top;
      const at = window.innerHeight * 0.62 - top;
      /* cards show as soon as they come up from the bottom, not only when they
         reach the middle, so no empty space scrolls by waiting for them */
      const seen = window.innerHeight * 0.88 - top;
      const end = mids[mids.length - 1] ?? 0;
      const fill = t.getBoundingClientRect().bottom <= window.innerHeight ? end : Math.min(end, Math.max(0, at));
      f.style.transform = `scaleY(${fill / lineH})`;
      let r = -1;
      mids.forEach((_, i) => {
        if (tops[i] <= seen) r = i;
      });
      /* the whole timeline is on screen: every year counts as reached */
      if (t.getBoundingClientRect().bottom <= window.innerHeight) r = mids.length - 1;
      if (r !== last) {
        last = r;
        setReached(r); // re-render only when a new year is reached, not on every frame
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    /* phones fire "resize" when the address bar slides; only a width change needs a new layout */
    let lastW = window.innerWidth;
    const onResize = (e?: Event) => {
      if (e && window.innerWidth === lastW) return onScroll();
      lastW = window.innerWidth;
      layout();
      onScroll();
    };
    onResize();
    document.fonts?.ready.then(() => onResize());
    window.addEventListener("load", () => onResize(), { once: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [items.length]);

  return (
    <section ref={outer} className={`tl-sec${reveal ? " tl-reveal" : ""}`} style={{ "--steps": items.length } as CSSProperties}>
      <div className="tl-stick">
        <div className="wrap">
          <h2 className="tl-title">{title}</h2>
        </div>
        <div className="wrap tl-view">
          <div ref={track} className="tl">
            <div className="tl-line" aria-hidden="true">
              <i ref={fillEl} />
            </div>
            <ol className="tl-list">
              {items.map((it, i) => (
                <li
                  key={it.year}
                  className={[
                    "tl-item",
                    i % 2 ? "tl-right" : "tl-left",
                    i <= reached ? "is-reached" : "",
                    i === reached ? "is-now" : "",
                  ].join(" ")}
                >
                  {/* beside the line: the year in large type, with its picture under it when it has one */}
                  {it.image ? (
                    <div className="tl-side">
                      <span className="tl-ghost" aria-hidden="true">
                        {it.year}
                      </span>
                      <img className="tl-pic" src={it.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: it.imagePos }} />
                    </div>
                  ) : (
                    <span className="tl-ghost" aria-hidden="true">
                      {it.year}
                    </span>
                  )}
                  <span className="tl-dot" aria-hidden="true" />
                  <div className="tl-card">
                    {it.image ? <img className="tl-card-pic" src={it.image} alt="" loading="lazy" decoding="async" style={{ objectPosition: it.imagePos }} /> : null}
                    <span className="tl-year">{it.year}</span>
                    <h3>{it.label}</h3>
                    {it.paragraphs.map((t) => (
                      <p key={t}>{t}</p>
                    ))}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        {/* the years under the timeline: they ride along at the bottom of the screen
            while Our Story scrolls past and light up as each year is reached */}
        {reveal && (
          <div className="wrap tl-progress" aria-hidden="true">
            {items.map((it, i) => (
              <span key={it.year} className={i <= reached ? "on" : ""}>
                {it.year}
              </span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
