"use client";

import { useState } from "react";
import { CATEGORIES, COMPANIES_SOURCE, type Product } from "@/lib/data";
import { sized } from "@/lib/img";
import { useSite } from "./SiteContext";
import { IntentLink } from "./ui";

/* "Key: value" summary lines become spec rows; other lines stay as text. */
function SummaryLines({ lines }: { lines: string[] }) {
  return (
    <dl className="spec-list pd-specs">
      {lines.map((l, i) => {
        const m = l.match(/^([^:]{1,30}):\s*(.+)$/);
        return m ? (
          <div key={i}>
            <dt>{m[1].trim()}</dt>
            <dd>{m[2].trim()}</dd>
          </div>
        ) : (
          <div key={i} className="pd-line">
            <dd>{l.replace(/\*\*/g, "")}</dd>
          </div>
        );
      })}
    </dl>
  );
}

export default function ProductView({ p }: { p: Product }) {
  const { t } = useSite();
  const [idx, setIdx] = useState(0);
  const cats = [
    ...(p.categories.includes(COMPANIES_SOURCE) ? [{ key: "", label: "Companies for Sale", href: "/companies-for-sale/" }] : []),
    ...CATEGORIES.filter((c) => c.source && p.categories.includes(c.source)).map((c) => ({ key: c.key, label: c.label, href: `/category/${c.key}/` })),
  ];
  const img = p.images[idx];

  return (
    <section className="block pd">
      <div className="wrap pd-grid">
        <div className="pd-gallery">
          <div className="pd-main">
            {img ? <img src={sized(img, 1400)} alt={`${p.title} — photo ${idx + 1}`} /> : null}
            <span className={`pill ${p.sold ? "sold" : "avail"} pd-badge`}>{p.sold ? t("st_sold") : t("st_avail")}</span>
            {p.images.length > 1 ? (
              <>
                <button
                  type="button"
                  className="spot-nav prev pd-nav"
                  aria-label="Previous photo"
                  onClick={() => setIdx((i) => (i - 1 + p.images.length) % p.images.length)}
                >
                  ←
                </button>
                <button type="button" className="spot-nav next pd-nav" aria-label="Next photo" onClick={() => setIdx((i) => (i + 1) % p.images.length)}>
                  →
                </button>
                <span className="pd-count">
                  {idx + 1} / {p.images.length}
                </span>
              </>
            ) : null}
          </div>
          {p.images.length > 1 ? (
            <div className="pd-thumbs" role="group" aria-label="Choose photo">
              {p.images.map((src, i) => (
                <button key={src} type="button" aria-pressed={i === idx ? "true" : "false"} aria-label={`Photo ${i + 1}`} onClick={() => setIdx(i)}>
                  <img src={sized(src, 240)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="pd-sheet">
          {cats.length ? (
            <span className="ss-cat">
              {cats.map((c, i) => (
                <span key={c.href}>
                  {i ? " · " : ""}
                  <a href={c.href}>{c.label}</a>
                </span>
              ))}
            </span>
          ) : null}
          <h2>{p.title}</h2>
          {p.sku ? <p className="pd-sku">SKU: {p.sku}</p> : null}
          {p.price ? (
            <p className="pd-price">
              {p.was ? <s>{p.was}</s> : null}
              {p.price}
            </p>
          ) : null}
          {p.summary.length ? <SummaryLines lines={p.summary} /> : null}
          <div className="pd-actions">
            <IntentLink className="btn-o" intent="Buy equipment" details={p.title}>
              {t("feat_enquire")}
            </IntentLink>
          </div>
        </div>
      </div>

      {p.description.length || p.tags.length ? (
        <div className="wrap pd-more">
          {p.description.length ? (
            <div className="pd-desc">
              {p.description.map((l, i) => (
                <p key={i}>{l}</p>
              ))}
            </div>
          ) : null}
          {p.tags.length ? (
            <p className="pd-tags">
              {p.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </p>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}
