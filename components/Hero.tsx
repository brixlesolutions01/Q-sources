"use client";

import { useEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import CatIcon from "./CatIcon";
import { IntentLink } from "./ui";

/* Category marquee along the bottom of the hero. A slow loop advances the
   strip's scrollLeft (same pace as the old 95s CSS loop) and wraps at the
   halfway point where the duplicate group restarts — so it runs on every
   viewport, a swipe scrolls it natively, and it pauses on hover, while a
   pointer is down and while a button has focus. Reduced motion: manual
   swipe only. Right-to-left pages keep the CSS transform loop instead. */
function Ticker() {
  const { t, catLabel, goCategory, langReady } = useSite();
  const { countFor } = useCatalog();
  const tickerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [jsScroll, setJsScroll] = useState(false);

  useEffect(() => {
    if (!langReady) return; // wait until the page direction is known
    const ticker = tickerRef.current;
    const track = trackRef.current;
    if (!ticker || !track) return;
    const reduced = !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (document.documentElement.dir === "rtl" && !reduced) return;
    setJsScroll(true);
    if (reduced) return;

    let paused = false;
    let last: number | null = null;
    /* the position lives in this float, not in scrollLeft: mobile browsers
       round scrollLeft to whole pixels, which would swallow the sub-pixel
       step every frame and the strip would never move */
    let pos = ticker.scrollLeft || 0;
    let lastSet = pos;
    let holdUntil = 0;
    let raf = 0;

    const pause = () => (paused = true);
    const resume = () => (paused = false);
    /* a swipe (or its momentum) moves scrollLeft itself: adopt it and hold briefly */
    const onScroll = () => {
      if (Math.abs(ticker.scrollLeft - lastSet) > 1.5) {
        pos = ticker.scrollLeft;
        holdUntil = performance.now() + 160;
      }
    };
    ticker.addEventListener("pointerdown", pause);
    window.addEventListener("pointerup", resume);
    ticker.addEventListener("mouseenter", pause);
    ticker.addEventListener("mouseleave", resume);
    ticker.addEventListener("focusin", pause);
    ticker.addEventListener("focusout", resume);
    ticker.addEventListener("scroll", onScroll, { passive: true });

    const step = (ts: number) => {
      if (last === null) last = ts;
      const dt = ts - last;
      last = ts;
      if (!paused && ts >= holdUntil && dt > 0 && dt < 100) {
        const half = track.scrollWidth / 2;
        if (half > 0) {
          pos += (dt * half) / 95000;
          if (pos >= half) pos -= half;
          ticker.scrollLeft = pos;
          lastSet = pos;
        }
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ticker.removeEventListener("pointerdown", pause);
      window.removeEventListener("pointerup", resume);
      ticker.removeEventListener("mouseenter", pause);
      ticker.removeEventListener("mouseleave", resume);
      ticker.removeEventListener("focusin", pause);
      ticker.removeEventListener("focusout", resume);
      ticker.removeEventListener("scroll", onScroll);
    };
  }, [langReady]);

  const items = (dup: boolean) =>
    CATEGORIES.map((c) => (
      <button
        key={c.key}
        type="button"
        className="ht-item"
        tabIndex={dup ? -1 : undefined}
        aria-label={`See ${c.label} in inventory`}
        onClick={() => goCategory(c.key)}
      >
        <CatIcon cat={c.key} />
        <span className="ht-name">{catLabel(c.key)}</span>
        <span className="ht-count">
          {countFor(c.key)} {t("listed")}
        </span>
      </button>
    ));

  return (
    <div ref={tickerRef} className={`hero-ticker${jsScroll ? " js-scroll" : ""}`} aria-label="Equipment categories">
      <div className="htrack" ref={trackRef}>
        <div className="hgroup">{items(false)}</div>
        <div className="hgroup dup" aria-hidden="true">
          {items(true)}
        </div>
      </div>
    </div>
  );
}

export default function Hero() {
  const { t } = useSite();
  const { ITEMS } = useCatalog();
  const videoRef = useRef<HTMLVideoElement>(null);

  /* Load the poster with the page and start the background video afterward. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const play = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      v.src = "/assets/video/oilfield-hero.mp4";
      v.play().catch(() => {});
    };
    if (document.readyState === "complete") {
      play();
    } else {
      window.addEventListener("load", play, { once: true });
    }
    return () => window.removeEventListener("load", play);
  }, []);

  return (
    <section className="hero">
      <video
        ref={videoRef}
        className="hero-bg"
        muted
        loop
        playsInline
        preload="none"
        poster="/assets/images/oilfield-truck-at-sunset.webp"
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="hero-shade" aria-hidden="true"></div>
      <div className="wrap hero-inner">
        <div className="hero-top">
          <h1>
            <span className="line">
              <span className="or">{t("hero_h1a")}</span> <span>{t("hero_h1b")}</span>
            </span>{" "}
            <span className="line">{t("hero_h1c")}</span>
          </h1>
          <p className="hero-sub">{t("hero_sub")}</p>
          <div className="hero-ctas">
            <a className="hcta solid" href="#yard">
              {t("hero_cta1")}
            </a>
            <IntentLink className="hcta" intent="Buy equipment">
              {t("hero_cta2")}
            </IntentLink>
          </div>
        </div>
        <div className="hero-statsbar">
          <div className="hero-meta">
            <div>
              <b>{ITEMS.length}</b>
              <span>{t("stat_listings")}</span>
            </div>
            <div>
              <b>{CATEGORIES.length}</b>
              <span>{t("stat_categories")}</span>
            </div>
            <div>
              <b>20+</b>
              <span>{t("stat_years")}</span>
            </div>
          </div>
        </div>
        <Ticker />
      </div>
    </section>
  );
}
