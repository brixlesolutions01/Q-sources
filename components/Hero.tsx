"use client";

import { useEffect, useRef, useState } from "react";
import { preload } from "react-dom";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import { Figure, IntentLink, SectionLink } from "./ui";

/* the poster is the video's own first frame, so the start of the video is not noticed */
const POSTER = "/assets/images/oilfield-rig-hero.webp";
/* the poster at 48px wide, inside the page itself: it shows (blurred) while the
   poster downloads, instead of the dark background. Make a new one with a new
   poster: ffmpeg -i poster.webp -vf scale=48:-2 -quality 50 tiny.webp, then base64 */
const TINY = "data:image/webp;base64,UklGRmgBAABXRUJQVlA4IFwBAADQBwCdASowABwAPrlInUunJCKhurmYAOAXCWcAvOMwAHNaBF7Wyy0Z69GNxxwFp6GgxEKNTjz4zB/I7HVRwfV8I3dBDFuIAAD+uNVYVSMQFLRD6cSZ4ws6GeIN++2MCtDe3s73MY9HFAHEw3ag4rLINsVMVycMfe83KO1DZBeScHLvLfWmerz7WQ5233kuyGpHZse+nvJ7KDXL45LRgSJlLPu7gId1f3ecR+5RejssJez6GtKYODjXxXq0S7hzPXZ41l88SOIZBkef0PEicOmHSc2U2jaSBG6OG4SyzgKodUJI+SRd4+5HuknmY9UwxXF4VW9o6e+heeLxhAMpZFlsFoQSc3EA/McJaRB/Q/+/9Id/4aGjp5xPjxTdbpXcmj3Q9nsGoOQlrjLiv4RYmuF86iV8TdVH9RveDvmcSZwyuyrT+SNeQXPxlOpXvAldjrafqsMebuQ8D/qxgAA=";
/* phones get a smaller file; .mp4 is for browsers that cannot play .webm */
const VIDEO = "/assets/video/oilfield-rig-hero";
const PHONE = "(max-width: 640px)";
/* a try that has not started playing by now moves on to the next one */
const STUCK = 8000;

export default function Hero() {
  preload(POSTER, { as: "image", fetchPriority: "high" });
  const { t } = useSite();
  const { categories, forSale } = useCatalog();
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  /* null until the video first plays */
  const [playing, setPlaying] = useState<boolean | null>(null);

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
     pages). It plays for everyone: many laptops have animations turned off
     without their owner knowing. Those visitors also get a pause button. */
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const stop = new AbortController();
    const { signal } = stop;
    const base = VIDEO + (window.matchMedia(PHONE).matches ? "-phone" : "");
    let url = "";

    const load = async (type: "webm" | "mp4") => {
      const res = await fetch(`${base}.${type}`, { priority: "low", signal });
      if (!res.ok) throw new Error(`video ${res.status}`);
      const data = await res.arrayBuffer();
      if (signal.aborted) return;
      if (url) URL.revokeObjectURL(url);
      url = URL.createObjectURL(new Blob([data], { type: `video/${type}` }));
      v.src = url;
      v.muted = true;
      await Promise.race([
        v.play(),
        new Promise((_, stuck) => setTimeout(() => !document.hidden && v.paused === false && v.readyState < 3 && stuck(new Error("video stuck")), STUCK)),
      ]);
    };

    /* autoplay refused (Safari, low power mode): start on the visitor's first
       click, tap or key */
    const playOnTouch = () => {
      const events = ["pointerup", "touchend", "click", "keydown"];
      const go = (e: Event) => {
        if (e.target instanceof Element && e.target.closest(".hero-pause")) return;
        v.play().catch(() => {});
      };
      v.addEventListener("playing", () => events.forEach((e) => window.removeEventListener(e, go)), { once: true, signal });
      events.forEach((e) => window.addEventListener(e, go, { passive: true, signal }));
    };

    /* a failed download or a format that does not play moves on to the next
       try; after the last one the poster stays */
    const start = async () => {
      const webm = v.canPlayType('video/webm; codecs="vp9"') !== "";
      const tries: ["webm" | "mp4", number][] = [...(webm ? [["webm", 0] as ["webm", number]] : []), ["mp4", 0], ["mp4", 4000]];
      for (const [type, wait] of tries) {
        if (wait) await new Promise((r) => setTimeout(r, wait));
        if (signal.aborted) return;
        try {
          await load(type);
          return;
        } catch (e) {
          if (signal.aborted) return;
          if (e instanceof DOMException && e.name === "NotAllowedError") {
            playOnTouch();
            return;
          }
        }
      }
    };
    start();
    return () => {
      stop.abort();
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  return (
    <section className="hero" ref={heroRef}>
      <link rel="preload" as="fetch" crossOrigin="anonymous" fetchPriority="low" href={`${VIDEO}-phone.webm`} media={PHONE} />
      <link rel="preload" as="fetch" crossOrigin="anonymous" fetchPriority="low" href={`${VIDEO}.webm`} media="(min-width: 640.02px)" />
      <video
        ref={videoRef}
        className="hero-bg"
        muted
        loop
        playsInline
        preload="none"
        poster={POSTER}
        style={{ background: `url(${TINY}) center / cover no-repeat` }}
        aria-hidden="true"
        tabIndex={-1}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <div className="hero-shade" aria-hidden="true"></div>
      {/* the CSS shows it only to visitors who turned animations off */}
      {playing !== null && (
        <button
          type="button"
          className="hero-pause"
          aria-label={playing ? "Pause background video" : "Play background video"}
          onClick={() => {
            const v = videoRef.current;
            if (v?.paused) v.play().catch(() => {});
            else v?.pause();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"} />
          </svg>
        </button>
      )}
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
              <b>{categories.length}</b>
              <span>{t("stat_categories")}</span>
            </div>
            <div>
              <b><Figure n="25+" /></b>
              <span>{t("stat_years")}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
