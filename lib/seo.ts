/* What search engines and shared links show: each page's title, description,
   canonical address and share picture. Every page needs its own title and
   description. Used by the built pages and, for listings changed in the CMS
   after the build, by the browser. Robots tags are not set here: app/layout.tsx. */

import type { Metadata } from "next";
import type { Product } from "./data";
import { LIVE, LIVE_URL } from "./live";

/* this website's own address: canonical tags and share pictures start with it */
export const SITE_URL = LIVE ? LIVE_URL : "https://staging.q-resources.com";
/* the picture shown with a shared link, unless the page has its own (listings show their photo) */
const SHARE_IMAGE = "/assets/images/q-resources-share.webp";
const SHARE_CARD = {
  url: SHARE_IMAGE,
  width: 1200,
  height: 630,
  type: "image/webp",
  alt: "Quantum Resource Facilius. Buying or selling? We handle it all. Sell equipment, find equipment, project management.",
};
const BRAND = "Q-Resources";
const MAX = 160;

/* path: the page's one address. null: a page with no address of its own (404, admin). */
export function pageMeta({ title, description, path, image }: { title: string; description: string; path: string | null; image?: string }): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    ...(path
      ? {
          openGraph: { type: "website", siteName: "Quantum Resource Facilius", title, description, url: path, images: [image || SHARE_CARD] },
          twitter: { card: "summary_large_image", title, description, images: [image || SHARE_CARD] },
        }
      : {}),
  };
}

const ALL = {
  title: "Used Oilfield Equipment for Sale | Quantum Resource Facilius",
  description: "Used oilfield equipment for sale: slickline trucks, E-Line and cased hole units, swab rigs, pressure control, downhole tooling and support equipment.",
};

const CATEGORY: Record<string, string> = {
  "e-line-cased-hole": "Used E-Line and cased hole trucks for sale: Peterbilt and Kenworth wireline units with line, mileage and logging system details and photos of every unit.",
  slickline: "Used slickline trucks for sale, with cranes, split drums and lube masts. Compare Kenworth and International units by year, photos and full specifications.",
  "swab-rigs": "Used swab rigs for sale on Kenworth T800 tandem axle chassis. See photos, sandline details and specifications, then ask us for the price.",
  "support-equipment": "Used wireline support equipment for sale: Warrior logging panels, BenchMark measuring heads and winchman panels, with prices and quantities.",
  "downhole-tooling": "Used downhole tooling for wireline work. Tell us which tools you need, or offer yours for sale, and we will search our industry network for you.",
  "coiled-tubing": "Buy or sell used coiled tubing units and equipment. If the unit you need is not listed, we source it through our worldwide oilfield network.",
  pce: "Buy or sell used pressure control equipment (PCE) for wireline and well intervention work. Ask us to source what you need or to sell what you have.",
  "companies-for-sale": "Oilfield service companies and complete asset packages for sale, including slickline trucks, tooling and support equipment sold together.",
};

/* All Equipment, or one category (also one added later in the admin) */
export function categoryMeta(key: string, label: string) {
  if (key === "all") return ALL;
  return {
    title: `${label}${/for sale/i.test(label) ? "" : " for Sale"} | ${BRAND}`,
    description: CATEGORY[key] ?? `${label}: used oilfield equipment for sale from Quantum Resource Facilius, with photos, specifications and prices. Ask us about any unit.`,
  };
}

/* lines that say nothing in a search result: headings, price notes, sales lines, VINs */
const SKIP = /^(features|package includes)\b|^\*|for sale|^vin\b/i;

/* From the listing's own words: its name, SKU and as many details as fit. */
function productDescription(p: Pick<Product, "title" | "sku" | "sold" | "summary">): string {
  const name = p.title.trim();
  let text = `${p.sold ? "Sold" : "For sale"}: ${name}${p.sku.trim() ? ` (SKU ${p.sku.trim()})` : ""}.`;
  const details = p.summary.map((l) => l.trim().replace(/[.,;:]+$/, "")).filter((l) => l && !SKIP.test(l) && !name.toLowerCase().includes(l.toLowerCase()));
  let list = "";
  for (const d of details) {
    const next = list ? `${list}, ${d}` : ` ${d}`;
    if (text.length + next.length + 1 > MAX) break;
    list = next;
  }
  if (list) text += `${list}.`;
  for (const more of [" See photos, price and full details at Q-Resources.", " Used wireline and oilfield equipment worldwide."]) {
    if (text.length + more.length <= MAX) text += more;
  }
  return text;
}

/* A product's title and description: the admin's own when "Set SEO" is ticked.
   Two listings with the same name are told apart by their SKU. */
export function productMeta(p: Pick<Product, "slug" | "title" | "sku" | "sold" | "summary" | "seo" | "meta_title" | "meta_description">, all: Pick<Product, "slug" | "title">[]) {
  const own = p.seo?.enabled ? p : null;
  const twin = p.sku && all.some((o) => o.slug !== p.slug && o.title.trim() === p.title.trim());
  const name = own?.meta_title?.trim() || (twin ? `${p.title.trim()} (${p.sku})` : p.title.trim());
  const full = `${name} | ${BRAND}`;
  return {
    /* search results cut a title after about 60 characters: a long name goes without the brand */
    title: full.length > 60 ? name : full,
    description: own?.meta_description?.trim() || productDescription(p),
  };
}

/* ---------- in the browser ---------- */

/* Sets one <meta> or <link> in <head>; returns how to put it back. */
export function setHead(kind: "name" | "property" | "link", key: string, value: string): () => void {
  const sel = kind === "link" ? `link[rel="${key}"]` : `meta[${kind}="${key}"]`;
  const attr = kind === "link" ? "href" : "content";
  const found = document.head.querySelector(sel);
  if (found) {
    const old = found.getAttribute(attr);
    if (old === value) return () => {};
    found.setAttribute(attr, value);
    return () => (old === null ? found.removeAttribute(attr) : found.setAttribute(attr, old));
  }
  const el = document.createElement(kind === "link" ? "link" : "meta");
  el.setAttribute(kind === "link" ? "rel" : kind, key);
  el.setAttribute(attr, value);
  document.head.appendChild(el);
  return () => el.remove();
}

/* The page being shown, as the CMS has it now. share: other words for shared links. */
export function showMeta(m: { title: string; description: string; path: string; canonical?: string; image?: string; shareTitle?: string; shareDescription?: string }): () => void {
  const abs = (u: string) => (u.startsWith("/") ? SITE_URL + u : u);
  const url = m.canonical || abs(m.path);
  let undo: (() => void)[] = [];
  /* a moment later: first the page's own tags must be in place, or there would be two of each */
  const timer = window.setTimeout(() => {
    document.title = m.title;
    undo = [
      setHead("name", "description", m.description),
      setHead("link", "canonical", url),
      setHead("property", "og:url", url),
      setHead("property", "og:title", m.shareTitle || m.title),
      setHead("property", "og:description", m.shareDescription || m.description),
      setHead("property", "og:image", abs(m.image || SHARE_IMAGE)),
      setHead("name", "twitter:card", "summary_large_image"),
      setHead("name", "twitter:title", m.shareTitle || m.title),
      setHead("name", "twitter:description", m.shareDescription || m.description),
      setHead("name", "twitter:image", abs(m.image || SHARE_IMAGE)),
    ];
  }, 700);
  /* the next page sets its own title */
  return () => {
    window.clearTimeout(timer);
    undo.reverse().forEach((fn) => fn());
  };
}
