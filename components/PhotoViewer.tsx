"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { altFor, type Product } from "@/lib/data";
import { sized } from "@/lib/img";
import { preload } from "@/lib/preload";
import { useWheelSwipe } from "./useWheelSwipe";

const num = (n: number) => String(n).padStart(2, "0");
const ZOOM = 2.4;

/* A product's photos, full screen. Same look as the Gallery page viewer.
   The arrows, ← → keys, or sliding the photo (drag it with the mouse or a
   finger, or swipe sideways on a touchpad) change the photo; Esc or ✕
   closes. A click or tap zooms in where it lands; moving the mouse (or
   dragging a finger) then looks around the photo, and another click zooms
   out. The photo number sits at the bottom right, beside the thumbnails. */
export default function PhotoViewer({ p, index, onIndex, onClose }: { p: Product; index: number; onIndex: (i: number) => void; onClose: () => void }) {
  const n = p.images.length;
  const [zoom, setZoom] = useState(false);
  const [at, setAt] = useState({ x: 50, y: 50 });
  const closeBtn = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const press = useRef<{ x: number; y: number } | null>(null);
  /* how far the photo is being dragged sideways, in px */
  const [dragX, setDragX] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const [ends, setEnds] = useState({ start: true, end: true });

  const go = useCallback(
    (d: number) => {
      setZoom(false);
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex],
  );
  useWheelSwipe(stage, (d) => go(d), n > 1 && !zoom);

  /* the photos either side load in the background, so next/previous is instant */
  useEffect(() => {
    preload([-1, 1].map((d) => p.images[(index + d + n) % n]));
  }, [index, n, p.images]);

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

  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  /* the thumbnail strip: its arrows show whether there is more either side;
     a mouse wheel over it slides it sideways */
  const checkEnds = useCallback(() => {
    const el = strip.current;
    if (!el) return;
    const x = Math.abs(el.scrollLeft);
    const start = x < 4;
    const end = x > el.scrollWidth - el.clientWidth - 4;
    setEnds((was) => (was.start === start && was.end === end ? was : { start, end }));
  }, []);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    checkEnds();
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY) || el.scrollWidth <= el.clientWidth) return;
      e.preventDefault();
      el.scrollLeft += (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY) * (getComputedStyle(el).direction === "rtl" ? -1 : 1);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", checkEnds);
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", checkEnds);
    };
  }, [checkEnds]);
  const slide = (d: number) => {
    const el = strip.current;
    if (el) el.scrollBy({ left: d * el.clientWidth * 0.8 * (getComputedStyle(el).direction === "rtl" ? -1 : 1), behavior: "smooth" });
  };

  /* where the pointer is over the photo, in % of its size */
  const spot = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)), y: Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)) };
  };
  const onDown = (e: PointerEvent<HTMLElement>) => {
    press.current = { x: e.clientX, y: e.clientY };
    /* keep getting the moves when the pointer leaves the photo mid-drag */
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* the pointer is already gone */
    }
  };
  const onMove = (e: PointerEvent<HTMLElement>) => {
    if (zoom && (e.pointerType === "mouse" || press.current)) setAt(spot(e));
    /* not zoomed: the photo follows a sideways drag */
    else if (!zoom && press.current && n > 1) {
      const dx = e.clientX - press.current.x;
      if (Math.abs(dx) > Math.abs(e.clientY - press.current.y)) setDragX(dx);
    }
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const from = press.current;
    press.current = null;
    setDragX(0);
    if (!from) return;
    const dx = e.clientX - from.x;
    const dy = e.clientY - from.y;
    if (!zoom && n > 1 && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) go((dx < 0 ? 1 : -1) * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1));
    else if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
      setAt(spot(e));
      setZoom((z) => !z);
    }
  };

  const src = p.images[index];
  return (
    <div className="gal-view pv" role="dialog" aria-modal="true" aria-label={`${p.title}: photos`}>
      <div className="gv-top">
        <span className="pv-hint">{zoom ? "Click to zoom out" : "Click the photo to zoom in"}</span>
        <button ref={closeBtn} type="button" className="gv-x" onClick={onClose} aria-label="Close">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div className="gv-stage" ref={stage} onClick={(e) => e.target === e.currentTarget && onClose()}>
        <div className="gv-media" key={src}>
          <img
            src={src}
            alt={altFor(p, index)}
            className={zoom ? "on" : dragX ? "drag" : undefined}
            style={{ transformOrigin: `${at.x}% ${at.y}%`, transform: zoom ? `scale(${ZOOM})` : dragX ? `translateX(${dragX}px)` : undefined }}
            draggable={false}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => {
              press.current = null;
              setDragX(0);
            }}
          />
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
          <h2 translate="no">{p.title}</h2>
        </div>
        {n > 1 ? (
          <div className={`pv-strip${ends.start && ends.end ? " fits" : ""}`}>
          <button type="button" className="pv-scroll" aria-label="Earlier photos" disabled={ends.start} onClick={() => slide(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5l-7 7 7 7" />
            </svg>
          </button>
          <div className="gv-strip" ref={strip} onScroll={checkEnds}>
            {p.images.map((x, i) => (
              <button
                key={x}
                type="button"
                data-i={i}
                className={i === index ? "on" : undefined}
                onClick={() => {
                  setZoom(false);
                  onIndex(i);
                }}
                aria-label={`Photo ${i + 1}`}
              >
                <img src={sized(x, 240)} alt="" loading="lazy" />
              </button>
            ))}
          </div>
          <button type="button" className="pv-scroll" aria-label="Later photos" disabled={ends.end} onClick={() => slide(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M9 5l7 7-7 7" />
            </svg>
          </button>
          </div>
        ) : null}
        {n > 1 ? (
          <span className="gv-count pv-count" aria-live="polite">
            <b>{num(index + 1)}</b> / {num(n)}
          </span>
        ) : null}
      </div>
    </div>
  );
}
