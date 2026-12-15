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
  const [reached, setReached] = useState(items.length - 1);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setPinned(true);
    setReached(0);
    const n = items.length;
    let mids: number[] = [];
    let max = 0;
    let viewH = 0;

    const layout = () => {
      const v = view.current, t = track.current;
      if (!v || !t) return;
      // pin the section just under the sticky site header, so the space above and below stays equal
      const hdr = document.querySelector<HTMLElement>("header.site");
      outer.current?.style.setProperty("--hdr", `${hdr ? hdr.offsetHeight : 0}px`);
      mids = Array.from(t.querySelectorAll<HTMLElement>(".tl-item")).map((el) => {
        const dot = el.querySelector<HTMLElement>(".tl-dot");
        return el.offsetTop + (dot ? dot.offsetTop + dot.offsetHeight / 2 : el.offsetHeight / 2);
      });
      viewH = v.clientHeight;
      max = Math.max(0, t.offsetHeight - viewH);
    };

    let raf = 0;
    const frame = () => {
      raf = 0;
      const o = outer.current, t = track.current, f = fillEl.current;
      if (!o || !t || !f || !mids.length) return;
      const hdr = parseFloat(o.style.getPropertyValue("--hdr")) || 0;
      const total = o.offsetHeight - (window.innerHeight - hdr);
      const p = total > 0 ? Math.min(1, Math.max(0, (hdr - o.getBoundingClientRect().top) / total)) : 1;
      /* the last year is reached a little before the end, so it rests on screen */
      const at = Math.min(1, p / 0.85) * (n - 1);
      const lo = Math.floor(at), hi = Math.min(n - 1, lo + 1);
      const y = mids[lo] + (mids[hi] - mids[lo]) * (at - lo);
      t.style.transform = `translate3d(0, ${-Math.min(max, Math.max(0, y - viewH / 2))}px, 0)`;
      f.style.height = `${y}px`;
      /* a year counts as reached once the line is most of the way to it */
      setReached(Math.min(n - 1, Math.floor(at + 0.35)));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onResize = () => {
      layout();
      onScroll();
    };

    /* measure once the pinned layout (and the fonts) are in place */
    const start = window.setTimeout(onResize, 60);
    document.fonts?.ready.then(onResize);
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
    <section ref={outer} className={`tl-sec${pinned ? " tl-pinned" : ""}`} style={{ "--steps": items.length } as CSSProperties}>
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
