"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";

type Item = { year: string; label: string; paragraphs: string[]; image?: string; imagePos?: string };

/* About → "Our Story": a top-to-bottom timeline with a straight line down
   the middle (down the left on phones). The section stays on screen while
   the page scrolls: scrolling glides the timeline up, fills the line with
   orange right along with the scroll and brings each card in (left, right,
   left…). Only after the last year has shown does the page carry on.
   The movement is written straight to the page on each animation frame
   (no re-render per scroll), so it follows the wheel or finger smoothly.
   Without JavaScript, or with reduced motion, it is a plain list. */
export default function StoryTimeline({ title, items }: { title: string; items: Item[] }) {
  const outer = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const fillEl = useRef<HTMLElement>(null);
  const [pinned, setPinned] = useState(false);
  const [reveal, setReveal] = useState(false);
  const [reached, setReached] = useState(items.length - 1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    /* phones: no pinning (it fights the phone's own touch scrolling and stutters).
       The timeline scrolls like the rest of the page; each card fades in as it
       comes into view and the orange line grows down to it. */
    if (window.innerWidth <= 760) {
      const t = track.current, f = fillEl.current;
      if (!t || !f || !("IntersectionObserver" in window)) return;
      const els = Array.from(t.querySelectorAll<HTMLElement>(".tl-item"));
      let top = -1;
      setReveal(true);
      setReached(-1);
      f.style.height = "0px";
      const io = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (!e.isIntersecting) continue;
            const i = els.indexOf(e.target as HTMLElement);
            if (i > top) {
              top = i;
              setReached(i);
              const el = els[i], dot = el.querySelector<HTMLElement>(".tl-dot");
              f.style.height = `${el.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : 0)}px`;
            }
          }
        },
        { rootMargin: "0px 0px -25% 0px", threshold: 0.15 }
      );
      els.forEach((el) => io.observe(el));
      return () => io.disconnect();
    }

    setPinned(true);
    setReached(0);
    const n = items.length;
    let mids: number[] = [];
    let viewH = 0;
    /* where the track stops for each year: a = when it arrives, b = when it leaves.
       A card that fits is shown in the middle (a = b); a card taller than the view
       (long text on a phone) is panned from its top to its bottom before moving on. */
    let pts: number[] = [];
    let weights: number[] = [];
    let totalW = 0;

    const layout = () => {
      const v = view.current, t = track.current, o = outer.current;
      if (!v || !t || !o) return;
      // pin the section just under the sticky site header, so the space above and below stays equal
      const hdr = document.querySelector<HTMLElement>("header.site");
      o.style.setProperty("--hdr", `${hdr ? hdr.offsetHeight : 0}px`);
      viewH = v.clientHeight;
      const edge = viewH * 0.08; // clear of the faded top and bottom
      /* positions from the layout itself (offsetTop), so the slide-in movement
         of cards not reached yet does not shift the measurements */
      const els = Array.from(t.querySelectorAll<HTMLElement>(".tl-item"));
      mids = els.map((el) => {
        const dot = el.querySelector<HTMLElement>(".tl-dot");
        return el.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : el.offsetHeight / 2);
      });
      pts = [];
      weights = [];
      let pan = 0;
      els.forEach((el, i) => {
        const parts = Array.from(el.querySelectorAll<HTMLElement>(":scope > .tl-ghost, :scope > .tl-side, :scope > .tl-card")).filter((p) => p.offsetHeight > 0);
        const T = el.offsetTop + Math.min(...parts.map((p) => p.offsetTop));
        const B = el.offsetTop + Math.max(...parts.map((p) => p.offsetTop + p.offsetHeight));
        let s0: number, s1: number;
        /* phones: the last year settles at the bottom of the view, not the middle,
           so no tall empty space is left under it before the next section
           (tall phones such as iPhones showed a big gap) */
        /* and the first year starts at the top, right under the heading, not in the middle */
        const phone = window.innerWidth <= 760;
        const lastOnPhone = phone && i === els.length - 1;
        const firstOnPhone = phone && i === 0;
        const mid = (T + B) / 2 - viewH / 2;
        if (B - T <= viewH - 2 * edge)
          s0 = s1 = lastOnPhone ? Math.min(mid, B - viewH + edge) : firstOnPhone ? Math.max(mid, T - edge) : mid;
        else {
          s0 = T - edge;
          s1 = B - viewH + edge;
        }
        if (i > 0) weights.push(1); // moving on to this year
        /* each year rests a moment where it arrives (and, for a tall card, where it ends) */
        pts.push(s0, s0, s1, s1);
        weights.push(0.25, Math.max(0, s1 - s0) / viewH, s1 > s0 ? 0.25 : 0);
        pan += Math.max(0, s1 - s0);
      });
      totalW = weights.reduce((x, y) => x + y, 0);
      o.style.setProperty("--pan", `${Math.round(pan)}px`);
    };

    let raf = 0;
    let lastReached = -1;
    const frame = () => {
      raf = 0;
      const o = outer.current, t = track.current, f = fillEl.current;
      if (!o || !t || !f || !pts.length) return;
      const hdr = parseFloat(o.style.getPropertyValue("--hdr")) || 0;
      /* the pinned box's own height, not window.innerHeight: on phones the
         address bar shows and hides while scrolling, which changes innerHeight
         and made the timeline jump */
      const stick = o.querySelector<HTMLElement>(".tl-stick");
      const total = o.offsetHeight - (stick ? stick.offsetHeight : window.innerHeight - hdr);
      const p = total > 0 ? Math.min(1, Math.max(0, (hdr - o.getBoundingClientRect().top) / total)) : 1;
      /* the last year is reached a little before the end, so it rests on screen */
      let q = Math.min(1, p / 0.85) * totalW;
      let off = pts[0];
      for (let k = 0; k < weights.length; k++) {
        const w = weights[k];
        if (q <= w || k === weights.length - 1) {
          const r = w > 0 ? Math.min(1, Math.max(0, q / w)) : 1;
          off = pts[k] + (pts[k + 1] - pts[k]) * r;
          break;
        }
        q -= w;
      }
      t.style.transform = `translate3d(0, ${-off}px, 0)`;
      /* the orange line fills down to the middle of the view */
      const mid = off + viewH / 2;
      f.style.height = `${Math.min(mids[n - 1], Math.max(0, mid))}px`;
      /* a year counts as reached once its dot is near the middle of the view */
      let r = 0;
      mids.forEach((m, i) => {
        if (m <= mid + viewH * 0.18) r = i;
      });
      if (r !== lastReached) {
        lastReached = r;
        setReached(r); // re-render only when a new year is reached, not on every frame
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    /* phones fire "resize" whenever the address bar slides in or out; only a
       real change of width (or a big change of height, e.g. turning the phone)
       needs a new layout */
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    const onResize = (e?: Event) => {
      const w = window.innerWidth, h = window.innerHeight;
      if (e && w === lastW && Math.abs(h - lastH) < 160) return;
      lastW = w;
      lastH = h;
      layout();
      onScroll();
    };

    /* measure once the pinned layout (and the fonts) are in place */
    const start = window.setTimeout(() => onResize(), 60);
    document.fonts?.ready.then(() => onResize());
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.clearTimeout(start);
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [items.length]);

  return (
    <section ref={outer} className={`tl-sec${pinned ? " tl-pinned" : ""}${reveal ? " tl-reveal" : ""}`} style={{ "--steps": items.length } as CSSProperties}>
      <div className="tl-stick">
        <div className="wrap">
          <h2 className="tl-title">{title}</h2>
        </div>
        <div ref={view} className="wrap tl-view">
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
                      <img className="tl-pic" src={it.image} alt="" loading="lazy" style={{ objectPosition: it.imagePos }} />
                    </div>
                  ) : (
                    <span className="tl-ghost" aria-hidden="true">
                      {it.year}
                    </span>
                  )}
                  <span className="tl-dot" aria-hidden="true" />
                  <div className="tl-card">
                    {it.image ? <img className="tl-card-pic" src={it.image} alt="" loading="lazy" style={{ objectPosition: it.imagePos }} /> : null}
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
        {pinned && (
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
