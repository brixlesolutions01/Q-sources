"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { CATEGORIES, COMPANIES_KEY, COMPANIES_LABEL, CONTACT_FORM_URL, altFor, type Product } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import PageHead from "./PageHead";
import { sized } from "@/lib/img";
import { preload } from "@/lib/preload";
import { productSections } from "@/lib/productSections";
import { cleanHtml } from "@/lib/sanitize";
import Faq, { type FaqEntry } from "./Faq";
import RelatedSlider from "./RelatedSlider";
import { useSite } from "./SiteContext";
import { useProductScroll } from "./useProductScroll";
import { Arrow, IntentLink } from "./ui";

/* One named box of the details column. */
function Box({ title, className = "", children }: { title: string; className?: string; children: ReactNode }) {
  return (
    <section className={`pd-box ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/* The description, kept short: its first paragraph, the rest on request. */
function Why({ title, html, lines }: { title: string; html: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const cut = html.trimStart().startsWith("<p") ? html.indexOf("</p>") + 4 : html.length;
  const first = html ? [] : lines.slice(0, 1);
  const rest = html ? lines : lines.slice(1);
  const more = rest.length > 0 || html.slice(cut).trim() !== "";
  return (
    <Box title={title}>
      {/* formatted text from the admin editor, already cleaned by the API */}
      {html ? <div className="rich" dangerouslySetInnerHTML={{ __html: html.slice(0, cut) }} /> : null}
      {first.map((l) => (
        <p key={l}>{l}</p>
      ))}
      {more ? (
        <>
          <div className="pd-rest" hidden={!open}>
            {html ? <div className="rich" dangerouslySetInnerHTML={{ __html: html.slice(cut) }} /> : null}
            {rest.map((l) => (
              <p key={l}>{l}</p>
            ))}
          </div>
          <button type="button" className="pd-readmore" aria-expanded={open ? "true" : "false"} onClick={() => setOpen((o) => !o)}>
            {open ? "Read less" : "Read more"}
          </button>
        </>
      ) : null}
    </Box>
  );
}

/* Questions under a product. Status and price come from the listing; the rest
   repeats how Q works as the home page FAQ describes it. */
function unitFaqs(p: Product): FaqEntry[] {
  const enquire = (text: string) => (
    <IntentLink intent="Buy equipment" details={p.title}>
      {text}
    </IntentLink>
  );
  return [
    {
      q: "Is this unit still available?",
      a: p.sold ? (
        <>This unit is sold. Tell us what you need in the {enquire("request form")} and we will look for a similar one.</>
      ) : (
        <>It is currently listed as available. Please {enquire("send an enquiry")} to confirm before you make any arrangements.</>
      ),
    },
    {
      q: "How do I get the price and full details?",
      a: <>Send us your questions through the {enquire("request form")}. The listing is already named in it, so we know which unit you mean.</>,
    },
    {
      q: "Can I inspect the unit before buying?",
      a: "Ask for it in your enquiry. Every transaction is arranged directly with you, so an inspection can be discussed before anything is agreed.",
    },
    {
      q: "Do I pay online?",
      a: "No. There are no online payments on this site. Every transaction is arranged and agreed directly with you, from first inquiry to delivery.",
    },
    {
      q: "Can you find a different unit for me?",
      a: "Yes. Many wireline items are never publicly listed. We search multiple platforms and potential suppliers and use our network in the industry to find what you need.",
    },
  ];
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
      <ProductView key={p.slug} p={p} />
      <RelatedSlider key={`rel-${p.slug}`} p={p} />
      <Faq
        key={`faq-${p.slug}`}
        id="unit-faq"
        items={unitFaqs(p)}
        title="About This Unit"
        desc="Common questions about buying this equipment. For anything else, ask us directly."
        cta={{ label: "Ask a Question", href: CONTACT_FORM_URL }}
      />
    </main>
  );
}

export default function ProductView({ p }: { p: Product }) {
  const { t } = useSite();
  const [rawIdx, setIdx] = useState(0);
  const sec = useMemo(() => productSections(p), [p]);
  const enquiryCat = p.categories.find((k) => CATEGORIES.some((c) => c.key === k));
  const runRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  useProductScroll(runRef, p.images.join("|"));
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

  /* the film strip follows the chosen photo */
  useEffect(() => {
    const strip = stripRef.current;
    const on = strip?.children[idx];
    if (!strip || !on) return;
    const a = strip.getBoundingClientRect();
    const b = on.getBoundingClientRect();
    strip.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), behavior: "smooth" });
  }, [idx]);
  /* a mouse wheel over the strip slides it; at either end the page scrolls again */
  useEffect(() => {
    const strip = stripRef.current;
    if (!strip) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
      const x = Math.abs(strip.scrollLeft);
      const max = strip.scrollWidth - strip.clientWidth;
      if (e.deltaY > 0 ? x >= max - 1 : x <= 1) return;
      e.preventDefault();
      const by = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
      strip.scrollLeft += getComputedStyle(strip).direction === "rtl" ? -by : by;
    };
    strip.addEventListener("wheel", onWheel, { passive: false });
    return () => strip.removeEventListener("wheel", onWheel);
  }, [p.images.length]);

  return (
    <section className="block pd">
      <div className="wrap">
        <nav className="crumbs pd-crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <span aria-hidden="true"> / </span>
          <Link href="/all-equipment/">All Equipment</Link>
          <span aria-hidden="true"> / </span>
          {cats[0] ? (
            <>
              <Link href={cats[0].href}>{cats[0].label}</Link>
              <span aria-hidden="true"> / </span>
            </>
          ) : null}
          <Link href={`/equipment/${p.slug}/`} aria-current="page" translate="no">
            {p.title}
          </Link>
        </nav>
      </div>
      <div className="pd-run" ref={runRef}>
      <div className="wrap pd-grid">
        <div className="pd-gallery">
          <div className="pd-main">
            {img ? <img src={sized(img, 1400)} alt={altFor(p, idx)} /> : null}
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
            <div className="pd-thumbs" ref={stripRef} role="group" aria-label="Choose photo">
              {p.images.map((src, i) => (
                <button key={src} type="button" aria-pressed={i === idx ? "true" : "false"} aria-label={`Photo ${i + 1}`} onPointerEnter={() => preload([sized(src, 1400)])} onClick={() => setIdx(i)}>
                  <img src={sized(src, 240)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="pd-info">
          <div className="pd-sheet">
          <h1 translate="no">{p.title}</h1>
          <p className="pd-sku">
            <span className={`pill ${p.sold ? "sold" : "avail"}`}>{p.sold ? t("st_sold") : t("st_avail")}</span>
            {p.sku ? (
              <span>
                SKU <b translate="no">{p.sku}</b>
              </span>
            ) : null}
          </p>
          {sec.lead ? <p className="pd-lead">{sec.lead}</p> : null}
          {p.price ? (
            <p className="pd-price" translate="no">
              {p.was ? <s>{p.was}</s> : null}
              {p.price}
            </p>
          ) : null}
          {!p.price && sec.offer ? <p className="pd-price">{sec.offer}</p> : null}
          {sec.notes.map((n) => (
            <p key={n} className="pd-note">
              {n}
            </p>
          ))}
          {sec.highlights.length ? (
            <ul className="pd-key">
              {sec.highlights.map((x) => (
                <li key={x.label + x.value}>
                  {x.label ? <span>{x.label}</span> : null}
                  <b>{x.value}</b>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="pd-actions">
            {p.sold ? (
              <>
                <span className="pd-soldbtn">Sold Item</span>
                <IntentLink className="btn-o" intent="Buy equipment" details={`Similar to: ${p.title}`} cat={enquiryCat}>
                  Find a Similar Unit
                </IntentLink>
              </>
            ) : (
              <IntentLink className="btn-o" intent="Buy equipment" details={p.title} cat={enquiryCat}>
                {t("feat_enquire")}
              </IntentLink>
            )}
          </div>
          </div>

          {sec.why.length || p.description_html ? (
            <Why title={p.categories.includes(COMPANIES_KEY) ? "About This Package" : "Why This Unit"} html={p.description_html ? cleanHtml(p.description_html) : ""} lines={sec.why} />
          ) : null}

          {sec.specs.length ? (
            <Box title="Technical Specs">
              <dl className="pd-spec-grid">
                {sec.specs.map((x) => (
                  <div key={x.label}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
            </Box>
          ) : null}

          {sec.features.length || sec.applications.length ? (
            <Box title={sec.features.length && sec.applications.length ? "Features & Applications" : sec.features.length ? sec.featuresTitle : "Applications"}>
              <ul className="pd-feats">
                {[...sec.features, ...sec.applications].map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </Box>
          ) : null}

          {p.sold ? null : (
            <Box title="Interested in This Unit?" className="pd-ask">
              <p>Send an enquiry and we will come back to you about this exact unit.</p>
              <IntentLink className="btn-o" intent="Buy equipment" details={p.title} cat={enquiryCat}>
                {t("feat_enquire")}
              </IntentLink>
            </Box>
          )}

          {p.tags.length ? (
            <p className="pd-tags">
              {p.tags.map((tag) => (
                <span key={tag}>{tag}</span>
              ))}
            </p>
          ) : null}
        </div>
      </div>
      </div>
    </section>
  );
}
