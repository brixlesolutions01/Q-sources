"use client";

import { useEffect, useRef } from "react";
import { CATEGORIES } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import { IntentLink, scrollToId } from "./ui";

export default function Hero() {
  const { t } = useSite();
  const { ITEMS } = useCatalog();
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);

  /* The hero fills the screen below the header on every screen size: it
     measures where it starts (top strip + header) and the CSS takes the rest
     of the window height (100svh minus that). */
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    const fit = () => el.style.setProperty("--hero-top", `${Math.round(el.getBoundingClientRect().top + window.scrollY)}px`);
    fit();
    window.addEventListener("resize", fit);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null;
    const header = document.querySelector("header.site");
    if (ro && header) ro.observe(header);
    return () => {
      window.removeEventListener("resize", fit);
      ro?.disconnect();
    };
  }, []);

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
    <section className="hero" ref={heroRef}>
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
            <a className="hcta solid" href="#yard" onClick={(e) => scrollToId(e, "yard")}>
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
              <b>40+</b>
              <span>{t("stat_years")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
