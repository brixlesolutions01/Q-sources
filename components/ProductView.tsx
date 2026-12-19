"use client";

import { useEffect, useState } from "react";
import { CATEGORIES, COMPANIES_KEY, COMPANIES_LABEL, altFor, type Product } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import PageHead from "./PageHead";
import { sized } from "@/lib/img";
import { preload } from "@/lib/preload";
import { cleanHtml } from "@/lib/sanitize";
import { useSite } from "./SiteContext";
import { Arrow, IntentLink } from "./ui";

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

/* A product page: the listing as it is right now in the CMS. slug is
   given on pre-built pages; on /equipment-view/ (any listing added later)
   it is read from the address. */
/* Sets one <meta> or <link> in <head>; returns how to put it back. */
function setHead(kind: "name" | "property" | "link", key: string, value: string): () => void {
  const sel = kind === "link" ? `link[rel="${key}"]` : `meta[${kind}="${key}"]`;
  const attr = kind === "link" ? "href" : "content";
  const found = document.head.querySelector(sel);
  if (found) {
    const old = found.getAttribute(attr);
    found.setAttribute(attr, value);
    return () => (old === null ? found.removeAttribute(attr) : found.setAttribute(attr, old));
  }
  const el = document.createElement(kind === "link" ? "link" : "meta");
  el.setAttribute(kind === "link" ? "rel" : kind, key);
  el.setAttribute(attr, value);
  document.head.appendChild(el);
  return () => el.remove();
}

export function ProductScreen({ slug }: { slug?: string }) {
  const { getProduct, loaded } = useCatalog();
  const [fromUrl, setFromUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!slug) setFromUrl(decodeURIComponent(window.location.pathname.match(/\/equipment\/([^/]+)/)?.[1] ?? ""));
  }, [slug]);
  const s = slug ?? fromUrl;
  const p = s ? getProduct(s) : undefined;

  useEffect(() => {
    if (!p) return;
    /* the admin's SEO settings, only when "Set SEO for this product" is ticked.
       Robots tags are never touched: the site-wide noindex stays. */
    const seo = p.seo?.enabled ? p.seo : null;
    const title = (seo && p.meta_title?.trim()) || p.title;
    const desc = (seo && p.meta_description?.trim()) || "";
    const before = document.title;
    document.title = `${title} | Quantum Resource Facilius`;
    const undo: (() => void)[] = [];
    if (seo) {
      const abs = (u: string) => (u.startsWith("/") ? location.origin + u : u);
      const img = seo.og_image || p.images[0] || "";
      if (desc) undo.push(setHead("name", "description", desc));
      if (seo.focus_keyword?.trim()) undo.push(setHead("name", "keywords", seo.focus_keyword.trim()));
      if (seo.canonical?.trim()) undo.push(setHead("link", "canonical", seo.canonical.trim()));
      undo.push(setHead("property", "og:type", "product"));
      undo.push(setHead("property", "og:title", seo.og_title?.trim() || title));
      undo.push(setHead("property", "og:url", seo.canonical?.trim() || location.href));
      if (seo.og_description?.trim() || desc) undo.push(setHead("property", "og:description", seo.og_description?.trim() || desc));
      if (img) undo.push(setHead("property", "og:image", abs(img)));
      undo.push(setHead("name", "twitter:card", img ? "summary_large_image" : "summary"));
    }
    return () => {
      document.title = before;
      undo.reverse().forEach((fn) => fn());
    };
  }, [p]);

  if (!p) {
    /* still loading, or the listing was removed / hidden */
    return (
      <main>
        <PageHead title={loaded ? "Not found" : ""} here={false} crumbs={[{ href: "/all-equipment/", label: "All Equipment" }]} />
        <section className="block list-page" />
      </main>
    );
  }
  return (
    <main>
      <PageHead title={p.title} keep crumbs={[{ href: "/all-equipment/", label: "All Equipment" }, { href: `/equipment/${p.slug}/`, label: p.title }]} />
      <ProductView p={p} />
    </main>
  );
}

export default function ProductView({ p }: { p: Product }) {
  const { t } = useSite();
  const [rawIdx, setIdx] = useState(0);
  const cats = [
    ...(p.categories.includes(COMPANIES_KEY) ? [{ key: "", label: COMPANIES_LABEL, href: "/all-equipment/?cat=companies-for-sale" }] : []),
    ...CATEGORIES.filter((c) => p.categories.includes(c.key)).map((c) => ({ key: c.key, label: c.label, href: `/category/${c.key}/` })),
  ];
  /* photos can be removed in the admin while the page is open */
  const idx = p.images.length ? rawIdx % p.images.length : 0;
  const img = p.images[idx];
  /* next photos load in the background: all of them for a short set, the
     two either side for a long one (some listings have 70+ photos) */
  const many = p.images.length > 10;
  const near = many ? [-2, -1, 1, 2].map((d) => p.images[(idx + d + p.images.length) % p.images.length]) : p.images;
  const nearKey = near.join("|");
  useEffect(() => {
    if (!nearKey) return;
    const t = window.setTimeout(() => preload(nearKey.split("|").map((u) => sized(u, 1400))), 300);
    return () => window.clearTimeout(t);
  }, [nearKey]);

  return (
    <section className="block pd">
      <div className="wrap pd-grid">
        <div className="pd-gallery">
          <div className="pd-main">
            {img ? <img src={sized(img, 1400)} alt={altFor(p, idx)} /> : null}
            <span className={`pill ${p.sold ? "sold" : "avail"} pd-badge`}>{p.sold ? t("st_sold") : t("st_avail")}</span>
            {p.images.length > 1 ? (
              <>
                <button
                  type="button"
                  className="spot-nav prev pd-nav arrow-btn"
                  aria-label="Previous photo"
                  onClick={() => setIdx((i) => (i - 1 + p.images.length) % p.images.length)}
                >
                  <Arrow dir="left" />
                </button>
                <button type="button" className="spot-nav next pd-nav arrow-btn" aria-label="Next photo" onClick={() => setIdx((i) => (i + 1) % p.images.length)}>
                  <Arrow />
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
                <button key={src} type="button" aria-pressed={i === idx ? "true" : "false"} aria-label={`Photo ${i + 1}`} onPointerEnter={() => preload([sized(src, 1400)])} onClick={() => setIdx(i)}>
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
          <h2 translate="no">{p.title}</h2>
          {p.sku ? <p className="pd-sku">SKU: <span translate="no">{p.sku}</span></p> : null}
          {p.price ? (
            <p className="pd-price" translate="no">
              {p.was ? <s>{p.was}</s> : null}
              {p.price}
            </p>
          ) : null}
          {p.summary.length ? <SummaryLines lines={p.summary} /> : null}
          {p.sold ? null : (
          <div className="pd-actions">
            <IntentLink className="btn-o" intent="Buy equipment" details={p.title} cat={p.categories.find((k) => CATEGORIES.some((c) => c.key === k))}>
              {t("feat_enquire")}
            </IntentLink>
          </div>
          )}
        </div>
      </div>

      {p.description_html || p.description.length || p.tags.length ? (
        <div className="wrap pd-more">
          {p.description_html ? (
            /* formatted text from the admin editor, already cleaned by the API */
            <div className="pd-desc rich" dangerouslySetInnerHTML={{ __html: cleanHtml(p.description_html) }} />
          ) : p.description.length ? (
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
