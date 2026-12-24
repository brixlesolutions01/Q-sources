"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { allEquipmentUrl, CATEGORIES, COMPANIES_KEY, COMPANIES_LABEL, CONTACT_EMAIL, CONTACT_FORM_URL, CONTACT_PHONE, altFor, type Product } from "@/lib/data";
import { useCatalog } from "./CatalogContext";
import PageHead from "./PageHead";
import { noCopies, sized, srcSetFor } from "@/lib/img";
import { preloadSet } from "@/lib/preload";
import { productSections } from "@/lib/productSections";
import { cleanHtml } from "@/lib/sanitize";
import Faq, { type FaqEntry } from "./Faq";
import PhotoViewer from "./PhotoViewer";
import RelatedSlider from "./RelatedSlider";
import { useSite } from "./SiteContext";
import { usePinnedGallery } from "./usePinnedGallery";
import { useWheelSwipe } from "./useWheelSwipe";
import { Arrow, IntentLink, scrollToId } from "./ui";

/* how wide the main photo is drawn: the browser picks a copy to match */
const MAIN_SIZES = "(min-width:1021px) 46vw, 100vw";

/* One named section of the details column. */
function Box({ id, title, className = "", children }: { id?: string; title: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`pd-box ${className}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

/* The description, kept short: its first paragraph, the rest on request. */
function Why({ id, title, html, lines }: { id: string; title: string; html: string; lines: string[] }) {
  const [open, setOpen] = useState(false);
  const cut = html.trimStart().startsWith("<p") ? html.indexOf("</p>") + 4 : html.length;
  const first = html ? [] : lines.slice(0, 1);
  const rest = html ? lines : lines.slice(1);
  const more = rest.length > 0 || html.slice(cut).trim() !== "";
  return (
    <Box id={id} title={title}>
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

/* "Share" where the device has a share menu (phones), otherwise "Copy link" */
function ShareButton({ title }: { title: string }) {
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => setCanShare(typeof navigator.share === "function"), []);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(t);
  }, [copied]);
  const onClick = async () => {
    const url = window.location.href;
    if (canShare) {
      try {
        await navigator.share({ title, url });
      } catch {
        /* closed without sharing */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Copy this link:", url);
    }
  };
  return (
    <button type="button" className="pd-tool" onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied" : canShare ? "Share" : "Copy link"}</span>
    </button>
  );
}

export default function ProductView({ p }: { p: Product }) {
  const { t } = useSite();
  const [rawIdx, setIdx] = useState(0);
  const [viewer, setViewer] = useState(false);
  const [pinOn, setPinOn] = useState(false);
  const [pageUrl, setPageUrl] = useState("");
  const sec = useMemo(() => productSections(p), [p]);
  const enquiryCat = p.categories.find((k) => CATEGORIES.some((c) => c.key === k));
  const gridRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const mainRef = useRef<HTMLDivElement>(null);
  usePinnedGallery(gridRef, p.images.join("|"));
  const cats = [
    ...(p.categories.includes(COMPANIES_KEY) ? [{ key: "", label: COMPANIES_LABEL, href: allEquipmentUrl(COMPANIES_KEY) }] : []),
    ...CATEGORIES.filter((c) => p.categories.includes(c.key)).map((c) => ({ key: c.key, label: c.label, href: allEquipmentUrl(c.key) })),
  ];
  /* photos can be removed in the admin while the page is open */
  const n = p.images.length;
  const idx = n ? rawIdx % n : 0;
  const img = p.images[idx];
  const go = (d: number) => setIdx((i) => (((i % n) + d) % n + n) % n);
  /* next photos load in the background: all of them for a short set, the
     two either side for a long one (some listings have 70+ photos) */
  const many = n > 10;
  const near = many ? [-2, -1, 1, 2].map((d) => p.images[(idx + d + n) % n]) : p.images;
  const nearKey = near.join("|");
  useEffect(() => {
    if (!nearKey) return;
    const t = window.setTimeout(() => preloadSet(nearKey.split("|"), srcSetFor, MAIN_SIZES), 300);
    return () => window.clearTimeout(t);
  }, [nearKey]);

  /* the film strip follows the chosen photo (a row, or a column on wide screens) */
  useEffect(() => {
    const strip = stripRef.current;
    const on = strip?.children[idx];
    if (!strip || !on) return;
    const a = strip.getBoundingClientRect();
    const b = on.getBoundingClientRect();
    strip.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2), top: b.top + b.height / 2 - (a.top + a.height / 2), behavior: "smooth" });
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
  }, [n]);

  /* the enquiry box under the pinned photos shows once the buttons at the
     top have scrolled away (wide screens only, see globals.css) */
  useEffect(() => {
    const el = actionsRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    /* hidden under the header (the top margin) counts as scrolled away; gone
       below the window (scrolled back up) does not */
    const io = new IntersectionObserver((all) => {
      const e = all[all.length - 1]; /* the newest, after a fast scroll */
      setPinOn(!e.isIntersecting && e.boundingClientRect.top < (e.rootBounds?.top ?? 0));
    }, { rootMargin: "-90px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  /* the page address, for the printed spec sheet */
  useEffect(() => setPageUrl(window.location.href.split("#")[0]), []);

  /* sliding the main photo changes it: a finger or mouse drag sideways, or a
     sideways touchpad swipe. A plain click or tap opens it full screen. */
  useWheelSwipe(mainRef, (d) => go(d), n > 1);
  const onDown = (e: PointerEvent<HTMLElement>) => {
    swiped.current = false;
    swipe.current = e.button > 0 ? null : { x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent<HTMLElement>) => {
    const from = swipe.current;
    swipe.current = null;
    if (!from || n < 2) return;
    const dx = e.clientX - from.x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - from.y) * 1.2) {
      swiped.current = true;
      go((dx < 0 ? 1 : -1) * (getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1));
    }
  };

  const enquire = p.sold ? (
    <IntentLink className="btn-o" intent="Buy equipment" details={`Similar to: ${p.title}`} cat={enquiryCat}>
      Find a Similar Unit
    </IntentLink>
  ) : (
    <IntentLink className="btn-o" intent="Buy equipment" details={p.title} cat={enquiryCat}>
      {t("feat_enquire")}
    </IntentLink>
  );
  const featuresTitle = sec.features.length && sec.applications.length ? "Features & Applications" : sec.features.length ? sec.featuresTitle : "Applications";
  const hasWhy = sec.why.length > 0 || !!p.description_html;
  const jumps = [
    hasWhy ? { id: "pd-why", label: "Overview" } : null,
    sec.specs.length ? { id: "pd-specs", label: "Specs" } : null,
    sec.features.length || sec.applications.length ? { id: "pd-feats", label: sec.applications.length && !sec.features.length ? "Applications" : "Features" } : null,
  ].filter((x): x is { id: string; label: string } => !!x);
  /* jump links for a long listing: two or more sections, then the FAQ */
  const jumpList = jumps.length >= 2 ? [...jumps, { id: "unit-faq", label: "FAQ" }] : [];
  const jumpKey = jumpList.map((j) => j.id).join("|");
  const jumpRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState("");
  /* the section being read: the last one whose top has passed the jump bar */
  useEffect(() => {
    if (!jumpKey) return;
    const ids = jumpKey.split("|");
    let raf = 0;
    const check = () => {
      raf = 0;
      const line = (jumpRef.current?.getBoundingClientRect().bottom ?? 120) + 24;
      let cur = "";
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) cur = id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [jumpKey]);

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
      <div className="wrap">
      <div className="pd-grid" ref={gridRef}>
        {/* printed spec sheet only: how to reach Q, at the top of the page */}
        <p className="pd-printinfo">
          Quantum Resource Facilius · {CONTACT_PHONE.label} · {CONTACT_EMAIL}
          {pageUrl ? (
            <>
              <br />
              {pageUrl}
            </>
          ) : null}
        </p>
        <div className={`pd-gallery${n > 1 ? " has-rail" : ""}`}>
          <div className="pd-main" ref={mainRef} onPointerDown={onDown} onPointerUp={onUp} onPointerCancel={() => (swipe.current = null)}>
            {img ? (
              <button
                type="button"
                className="pd-open"
                aria-label="Open the photos full screen"
                onClick={() => {
                  /* the click that ends a slide does not open it; the next one (or Enter) does */
                  if (!swiped.current) setViewer(true);
                  swiped.current = false;
                }}
              >
                <img key={`bg-${img}`} className="pd-bg" src={sized(img, 240)} alt="" aria-hidden="true" draggable={false} />
                <img key={img} src={sized(img, 1000)} srcSet={srcSetFor(img)} sizes={MAIN_SIZES} data-src={img} onError={noCopies} alt={altFor(p, idx)} draggable={false} />
              </button>
            ) : null}
            {p.sold ? <span className="pd-ribbon">{t("st_sold")}</span> : null}
            {n > 1 ? (
              <>
                <button type="button" className="spot-nav prev pd-nav arrow-btn" aria-label="Previous photo" onClick={() => go(-1)}>
                  <Arrow dir="left" />
                </button>
                <button type="button" className="spot-nav next pd-nav arrow-btn" aria-label="Next photo" onClick={() => go(1)}>
                  <Arrow />
                </button>
                <span className="pd-count">
                  {idx + 1} / {n}
                </span>
              </>
            ) : null}
          </div>
          {n > 1 ? (
            <div className="pd-thumbs" ref={stripRef} role="group" aria-label="Choose photo">
              {p.images.map((src, i) => (
                <button key={src} type="button" aria-pressed={i === idx ? "true" : "false"} aria-label={`Photo ${i + 1}`} onPointerEnter={() => preloadSet([src], srcSetFor, MAIN_SIZES)} onClick={() => setIdx(i)}>
                  <img src={sized(src, 240)} alt="" loading="lazy" />
                </button>
              ))}
            </div>
          ) : null}
          <div className={`pd-pin${pinOn ? " on" : ""}`} inert={!pinOn || undefined}>
            <div className="pd-pin-txt">
              <b translate={p.price && !p.sold ? "no" : undefined}>{p.sold ? "This unit is sold" : p.price || sec.offer || "Ask for the price"}</b>
              <span>
                Questions? Call <a href={CONTACT_PHONE.href}>{CONTACT_PHONE.label}</a>
              </span>
            </div>
            {enquire}
          </div>
        </div>

        <div className="pd-info">
          <section className="pd-box pd-head">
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
          {sec.notes.map((note) => (
            <p key={note} className="pd-note">
              {note}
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
          <div className="pd-actions" ref={actionsRef}>
            {enquire}
          </div>
          <div className="pd-tools">
            <ShareButton title={p.title} />
            <button type="button" className="pd-tool" onClick={() => window.print()}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z" />
              </svg>
              <span>Print spec sheet</span>
            </button>
          </div>
          </section>

          {/* stays under the header while the details scroll */}
          {jumpList.length ? (
            <nav className="pd-jump" aria-label="On this page" ref={jumpRef}>
              {jumpList.map((j) => (
                <a key={j.id} href={`#${j.id}`} className={active === j.id ? "on" : undefined} aria-current={active === j.id ? "location" : undefined} onClick={(e) => scrollToId(e, j.id)}>
                  {j.label}
                </a>
              ))}
            </nav>
          ) : null}

          {hasWhy ? (
            <Why id="pd-why" title={p.categories.includes(COMPANIES_KEY) ? "About This Package" : "Why This Unit"} html={p.description_html ? cleanHtml(p.description_html) : ""} lines={sec.why} />
          ) : null}

          {sec.specs.length ? (
            <Box id="pd-specs" title={sec.specsInTop ? "More Specs" : "Technical Specs"}>
              <dl className="pd-spec-grid">
                {sec.specs.map((x) => (
                  <div key={x.label + x.value}>
                    <dt>{x.label}</dt>
                    <dd>{x.value}</dd>
                  </div>
                ))}
              </dl>
            </Box>
          ) : null}

          {sec.features.length || sec.applications.length ? (
            <Box id="pd-feats" title={featuresTitle}>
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
              {enquire}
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
      {viewer && n ? (
        <PhotoViewer
          items={p.images.map((src, i) => ({ src, alt: altFor(p, i), caption: p.title }))}
          label={p.title}
          noTranslate
          index={idx}
          onIndex={setIdx}
          onClose={() => setViewer(false)}
        />
      ) : null}
    </section>
  );
}
