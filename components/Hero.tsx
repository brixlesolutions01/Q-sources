"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { CATEGORIES } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import { IntentLink, SectionLink } from "./ui";

/* the poster is the video's own first frame, so the start of the video is not noticed */
const POSTER = "/assets/images/sunset-highway-hero.webp";
/* phones get a smaller file; .mp4 is for browsers that cannot play .webm */
const VIDEO = "/assets/video/sunset-highway-hero";
const PHONE = "(max-width: 640px)";
const MOTION = "(prefers-reduced-motion: no-preference)";

export default function Hero() {
  preload(POSTER, { as: "image", fetchPriority: "high" });
  const { t } = useSite();
  const { forSale } = useCatalog();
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

  /* The poster shows with the page and the video starts once it has
     downloaded (its download already begins with the page, see the preload
     links below). It is fetched whole: a <video src> pauses its download
     halfway, and that froze every other request of the page (photos, product
     pages). */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const stop = new AbortController();
    let url = "";
    const play = async () => {
      try {
        const webm = v.canPlayType('video/webm; codecs="vp9"') !== "";
        const file = VIDEO + (window.matchMedia(PHONE).matches ? "-phone" : "") + (webm ? ".webm" : ".mp4");
        const res = await fetch(file, { priority: "low", signal: stop.signal });
        if (!res.ok) return;
        const data = await res.arrayBuffer();
        if (stop.signal.aborted) return;
        url = URL.createObjectURL(new Blob([data], { type: webm ? "video/webm" : "video/mp4" }));
        v.src = url;
        await v.play();
      } catch {
        /* left the page, or no video: the poster stays */
      }
    };
    play();
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef}>
      <link rel="preload" as="fetch" crossOrigin="anonymous" fetchPriority="low" href={`${VIDEO}-phone.webm`} media={`${PHONE} and ${MOTION}`} />
      <link rel="preload" as="fetch" crossOrigin="anonymous" fetchPriority="low" href={`${VIDEO}.webm`} media={`(min-width: 640.02px) and ${MOTION}`} />
      <video
        ref={videoRef}
        className="hero-bg"
        muted
        loop
        playsInline
        preload="none"
        poster={POSTER}
        aria-hidden="true"
        tabIndex={-1}
      />
      <div className="hero-shade" aria-hidden="true"></div>
      <div className="wrap hero-inner">
        <div className="hero-top">
          <h1>
            <span className="line or">{t("hero_h1a")}</span>{" "}
            <span className="line">{t("hero_h1b")}</span>
          </h1>
          <p className="hero-sub">{t("hero_sub")}</p>
          <div className="hero-ctas">
            <SectionLink className="hcta solid" section="yard">
              {t("hero_cta1")}
            </SectionLink>
            <IntentLink className="hcta" intent="Sell equipment">
              {t("hero_cta2")}
            </IntentLink>
          </div>
        </div>
        <div className="hero-statsbar">
          <div className="hero-meta">
            <div>
              <b>{forSale.length}</b>
              <span>{t("stat_listings")}</span>
            </div>
            <div>
              <b>{CATEGORIES.length + 1}</b>
              <span>{t("stat_categories")}</span>
            </div>
            <div>
              <b>26</b>
              <span>{t("stat_years")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
