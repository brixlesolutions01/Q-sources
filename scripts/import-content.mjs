/* Import the site's content from the live website (www.q-resources.com).
   Run:  npm run import
   Writes content/site.json. Every text, price, spec and image URL in that
   file comes from the live site; nothing is written by hand. Run it again
   whenever the live site changes, then rebuild. */

import fs from "node:fs";
import path from "node:path";
import { parse } from "node-html-parser";
import { localizeImages } from "./localize-images.mjs";

const SITE = "https://www.q-resources.com";
const OUT = path.join(process.cwd(), "content", "site.json");
const CATEGORY_SLUGS = ["all-items", "companies-for-sale", "e-line", "slickline", "support-equipment", "swab-rigs", "tooling"];

async function get(url) {
  for (let attempt = 1; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0 (content import)" } });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return await res.text();
    } catch (err) {
      if (attempt >= 3) throw err;
      await new Promise((r) => setTimeout(r, 1500 * attempt));
    }
  }
}

const clean = (s) =>
  (s || "")
    .replace(/ /g, " ")
    .replace(/[ \t]+/g, " ")
    .trim();

/* block text as separate lines, without empty lines or the "More details…" link */
const lines = (el) =>
  el
    ? el.structuredText
        .split("\n")
        .map(clean)
        .filter((l) => l && !/^More details/i.test(l))
    : [];

const noQuery = (u) => (u || "").replace(/\?.*$/, "");
/* the live site serves images through the wp.com CDN; keep the original upload URL */
const original = (u) => noQuery(u).replace(/^https?:\/\/i\d\.wp\.com\//, "https://");
const imgUrl = (img) => original(img.getAttribute("data-orig-file") || img.getAttribute("data-large-file") || img.getAttribute("src"));
const slugOf = (href) => noQuery(href).replace(/\/$/, "").split("/").pop();

async function importCategory(slug) {
  const root = parse(await get(`${SITE}/product-category/${slug}/`));
  const products = [
    ...new Set(
      root
        .querySelectorAll("ul.products li.product a.woocommerce-LoopProduct-link")
        .map((a) => a.getAttribute("href"))
        .filter((h) => h && h.includes("/product/"))
        .map(slugOf),
    ),
  ];
  return { slug, name: clean(root.querySelector("h1")?.text), products };
}

async function importProduct(slug) {
  const url = `${SITE}/product/${slug}/`;
  const root = parse(await get(url));
  const summary = root.querySelector(".summary");
  const title = clean(root.querySelector("h1.product_title, h1")?.text);
  const priceEl = summary?.querySelector(".price");
  const amount = (el) => clean(el?.text) || null;
  const was = amount(priceEl?.querySelector("del"));
  const price = priceEl?.querySelector("ins") ? amount(priceEl.querySelector("ins")) : amount(priceEl);
  const images = [
    ...new Set(
      root
        .querySelectorAll(".woocommerce-product-gallery__image")
        .map((d) => original(d.querySelector("a")?.getAttribute("href") || d.getAttribute("data-thumb")))
        .filter(Boolean),
    ),
  ];
  return {
    slug,
    url,
    title: title.replace(/^\*+\s*SOLD\s*\*+\s*/i, ""),
    sold: /\*+\s*SOLD\s*\*+/i.test(title),
    sku: clean(root.querySelector(".sku")?.text) || null,
    price,
    was,
    categories: root.querySelectorAll(".posted_in a").map((a) => slugOf(a.getAttribute("href"))),
    tags: root.querySelectorAll(".tagged_as a").map((a) => clean(a.text)),
    summary: lines(root.querySelector(".woocommerce-product-details__short-description")),
    description: lines(root.querySelector("#tab-description"))
      .filter((line) => line !== "Description")
      .map((line) => line.replace(/<img\b[^>]*>/gi, title)),
    images,
  };
}

async function importAbout() {
  const c = parse(await get(`${SITE}/about/`)).querySelector(".entry-content");
  return {
    title: "About",
    video: c.querySelector("iframe")?.getAttribute("src")?.replace(/\?.*$/, "") || null,
    photo: c.querySelector(".wp-block-image img") ? imgUrl(c.querySelector(".wp-block-image img")) : null,
    testimonialsTitle: clean(c.querySelector("h3")?.text),
    testimonials: c.querySelectorAll("blockquote").map((q) => ({
      quote: lines(q.querySelector("p")).join(" "),
      cite: clean(q.querySelector("cite")?.text),
    })),
    gallery: c.querySelectorAll(".wp-block-jetpack-slideshow img").map(imgUrl),
    ctaTitle: clean(c.querySelector("h2")?.text),
    ctaButton: clean(c.querySelector(".wp-block-button__link")?.text),
  };
}

async function importContact() {
  const c = parse(await get(`${SITE}/contact/`)).querySelector(".entry-content");
  return {
    title: "Contact",
    intro: clean(c.querySelector("p")?.text),
    heading: clean(c.querySelector("h2")?.text),
    address: c.querySelectorAll(".wp-block-jetpack-address > div").map((d) => clean(d.text)),
    email: clean(c.querySelector(".wp-block-jetpack-email a")?.text),
  };
}

const categories = [];
for (const slug of CATEGORY_SLUGS) categories.push(await importCategory(slug));
const order = categories.find((c) => c.slug === "all-items").products;
const products = [];
for (const slug of order) {
  products.push(await importProduct(slug));
  process.stdout.write(".");
}
const data = {
  source: SITE,
  importedAt: new Date().toISOString(),
  categories,
  products,
  pages: { about: await importAbout(), contact: await importContact() },
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(await localizeImages(data), null, 2) + "\n");
console.log(`\nImported ${products.length} products, ${categories.length} categories → ${path.relative(process.cwd(), OUT)}`);
