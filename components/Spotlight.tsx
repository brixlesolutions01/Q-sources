"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCatalog } from "./CatalogContext";
import { useSite } from "./SiteContext";
import { Arrow, IntentLink, Reveal } from "./ui";
import { sized } from "@/lib/img";
import { usePreloadNear } from "@/lib/preload";

/* Featured units: photo + detail sheet. Desktop picks a unit from the
   thumbnails under the photo; phones/tablets get arrows, dots and swipe. */
export default function Spotlight() {
  const { t } = useSite();
  const { SPOTLIGHT } = useCatalog();
  const [rawIdx, setIdx] = useState(0);
  const touchX = useRef<number | null>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  /* the admin can add or remove featured units while the page is open */
  const idx = SPOTLIGHT.length ? rawIdx % SPOTLIGHT.length : 0;
  const s = SPOTLIGHT[idx];
  const stepBy = (d: number) => setIdx((i) => (i + d + SPOTLIGHT.length) % SPOTLIGHT.length);
  /* desktop thumbnail slider: keep the chosen unit's thumbnail in view */
  useEffect(() => {
    const track = dotsRef.current;
    const btn = track?.children[idx] as HTMLElement | undefined;
    if (!track || !btn || track.scrollWidth <= track.clientWidth) return;
    const t = track.getBoundingClientRect();
    const b = btn.getBoundingClientRect();
    if (b.left < t.left) track.scrollBy({ left: b.left - t.left, behavior: "smooth" });
    else if (b.right > t.right) track.scrollBy({ left: b.right - t.right, behavior: "smooth" });
  }, [idx]);
  /* every featured photo is fetched once the section is near, so switching
     units shows the next photo at once */
  const sectionRef = useRef<HTMLElement>(null);
  usePreloadNear(sectionRef, SPOTLIGHT.map((u) => sized(u.img, 1400)));
  if (!s) return null;

  return (
    <section ref={sectionRef} className="block spotlight on-dark" id="spotlight">
      <div className="wrap">
        <Reveal className="sec-head">
          <div>
            <h2>{t("feat_title")}</h2>
          </div>
          <p>{t("feat_desc")}</p>
        </Reveal>

        <Reveal className="spot-grid">
          <div className="spot-right">
            <div
              className="spot-media"
              onTouchStart={(e) => {
                touchX.current = e.changedTouches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchX.current === null) return;
                const dx = e.changedTouches[0].clientX - touchX.current;
                touchX.current = null;
                if (Math.abs(dx) > 42) stepBy(dx < 0 ? 1 : -1);
              }}
            >
              {/* every unit in the same fixed frame; the photo is cropped to fill it */}
              <img className="spot-photo" src={sized(s.img, 1400)} alt={s.alt} />
              <span className={`pill spot-badge ${s.badge === "Available" ? "avail" : "sold"}`}>{s.badge}</span>
              <span className="spot-sku" translate="no">{s.sku}</span>
              <button type="button" className="spot-nav prev arrow-btn" aria-label="Previous featured unit" onClick={() => stepBy(-1)}>
                <Arrow dir="left" />
              </button>
              <button type="button" className="spot-nav next arrow-btn" aria-label="Next featured unit" onClick={() => stepBy(1)}>
                <Arrow />
              </button>
            </div>
            <div className={`spot-under${SPOTLIGHT.length > 1 ? " is-slider" : ""}`}>
              <button type="button" className="st-arrow prev arrow-btn" aria-label="Previous featured unit" onClick={() => stepBy(-1)}>
                <Arrow dir="left" />
              </button>
              <div className="spot-dots" ref={dotsRef} role="group" aria-label="Choose featured unit">
                {SPOTLIGHT.map((u, i) => (
                  <button key={u.title} type="button" aria-pressed={i === idx ? "true" : "false"} aria-label={u.thumbLabel} onClick={() => setIdx(i)}>
                    <img src={sized(u.img, 400)} alt="" decoding="async" />
                    <span>{u.thumbLabel}</span>
                  </button>
                ))}
              </div>
              <button type="button" className="st-arrow next arrow-btn" aria-label="Next featured unit" onClick={() => stepBy(1)}>
                <Arrow />
              </button>
              <span className="spot-count">
                {idx + 1} / {SPOTLIGHT.length}
              </span>
            </div>
          </div>
          <div className="spot-sheet">
            <h3 translate="no">{s.title}</h3>
            {/* the listing's own short detail lines (not the "Label: value" ones shown below), up to three */}
            <ul className="ss-points">
              {s.sub
                .split(" · ")
                /* short lines only, so every point shows in full without "…" */
                .filter((l) => l && l.length <= 80 && !/^[^:]{1,30}:\s/.test(l))
                .slice(0, 3)
                .map((l) => (
                  <li key={l}>{l}</li>
                ))}
            </ul>
            <dl className="spec-list">
              {s.specs.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
            <div className="spot-foot">
              {s.price ? (
                <div className="spot-price">
                  <span translate="no">{s.price}</span>
                </div>
              ) : null}
              {/* Enquire Now: the request form on Contact, with this unit named in it; Details: the unit's page */}
              <div className="spot-ctas">
                <IntentLink className="btn-o" intent="Buy equipment" details={s.title} cat={s.cat} aria-label={`${t("feat_enquire")}: ${s.title}`}>
                  {t("feat_enquire")}
                </IntentLink>
                <Link className="btn-o spot-details" href={s.url} aria-label={`${t("feat_details")}: ${s.title}`}>
                  {t("feat_details")}
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
