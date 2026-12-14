/* Site content. Everything here is derived from content/site.json, which
   `npm run import` pulls from the live site (www.q-resources.com). Only the
   menu names of the categories and which local photo shows on a category
   card are set here. */

import site from "@/content/site.json";

export type Category = {
  key: string; // page slug: /category/<key>/
  label: string; // name shown in the menu and on the page
  source: string | null; // category slug on the live site; null = no listings there
};

export type Product = (typeof site.products)[number];

export type Item = {
  slug: string;
  t: string;
  cat: string;
  catLabel: string;
  status: "available" | "sold";
  price: string;
  was?: string;
  spec: string;
  img: string | null;
  alt?: string;
  panel?: string;
  url: string;
};

export type Spot = {
  slug: string;
  img: string;
  alt: string;
  badge: string;
  sku: string;
  cat: string;
  title: string;
  sub: string;
  price: string;
  url: string;
  thumbLabel: string;
  specs: [string, string][];
};

export const LIVE_SITE = site.source;
export const CONTACT_EMAIL = "QuantumResource@comcast.net";
export const CONTACT_PHONE = { label: "423 BEAM-192", href: "tel:+14232326192" };
export const LOGIN_URL = `${site.source}/my-account/`;

/* The Categories menu, in order. "All Equipment" and "Companies for Sale"
   have their own pages and are not in this list. */
export const CATEGORIES: Category[] = [
  { key: "e-line-cased-hole", label: "E-Line & Cased Hole Equipment", source: "e-line" },
  { key: "slickline", label: "Slickline Equipment", source: "slickline" },
  { key: "support-equipment", label: "Support Equipment", source: "support-equipment" },
  { key: "swab-rigs", label: "Swab Rigs", source: "swab-rigs" },
  { key: "downhole-tooling", label: "Downhole Tooling", source: "tooling" },
  { key: "coiled-tubing", label: "Coiled Tubing", source: null },
  { key: "pce", label: "PCE / Pressure Control Equipment", source: null },
];

export const COMPANIES_SOURCE = "companies-for-sale";

/* category card photos (local copies of q-resources.com listing photos);
   a category without one shows its icon panel instead */
export const CAT_IMGS: Record<string, string> = {
  "e-line-cased-hole": "/assets/images/cased-hole-wireline-truck.jpg",
  slickline: "/assets/images/oilfield-truck-at-sunset.jpg",
  "support-equipment": "/assets/images/warrior-logging-system.jpg",
  "swab-rigs": "/assets/images/swab-rig-2015-kenworth-t800.jpg",
  "coiled-tubing": "/assets/images/coiled-tubing-unit.jpg",
};

export const CAT_ALTS: Record<string, string> = {
  "e-line-cased-hole": "Cased hole wireline truck outdoors",
  slickline: "Slickline truck with crane and mast at sunset",
  "support-equipment": "Warrior logging system panel and power supply — support equipment",
  "swab-rigs": "2015 Kenworth T800 swab rig",
  "coiled-tubing": "Coiled tubing unit in the field",
};

/* listings taken off this site (flagged in PR #1), though still on the live site */
const HIDDEN = new Set([
  "tooling-perforating-guns",
  "tooling-for-sale-2-used-probe-40-arm-calipers",
  "tooling-2-3-4-teckco-bond-tools",
  "probe-radial-gamma-ray-ccls",
  "probe-2-3-4-6-magnet-collar-locator-big-pipe",
]);

export const PRODUCTS: Product[] = site.products.filter((p) => !HIDDEN.has(p.slug));

const sourceSlugs = (source: string | null) =>
  (source ? site.categories.find((c) => c.slug === source)?.products ?? [] : []).filter((slug) => !HIDDEN.has(slug));
const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const productsIn = (source: string | null) => sourceSlugs(source).map(bySlug).filter((p): p is Product => !!p);
export const categoryOf = (key: string) => CATEGORIES.find((c) => c.key === key);
export const getProduct = (slug: string) => bySlug(slug);
export const productUrl = (slug: string) => `/equipment/${slug}/`;

/* first menu category a product belongs to */
const primaryCat = (p: Product) => CATEGORIES.find((c) => c.source && p.categories.includes(c.source))?.key ?? "";

/* label shown on a listing row: every menu category the product is in */
const catLabels = (p: Product) =>
  [
    ...(p.categories.includes(COMPANIES_SOURCE) ? ["Companies for Sale"] : []),
    ...CATEGORIES.filter((c) => c.source && p.categories.includes(c.source)).map((c) => c.label),
  ].join(" · ");

/* summary lines that describe the unit (the first line repeats the type) */
export const specLines = (p: Product) => p.summary.filter((l, i) => !(i === 0 && p.summary.length > 1 && !l.includes(":")));

export const toItem = (p: Product): Item => ({
  slug: p.slug,
  t: p.title,
  cat: primaryCat(p),
  catLabel: catLabels(p),
  status: p.sold ? "sold" : "available",
  price: p.price ?? "",
  was: p.was ?? undefined,
  spec: specLines(p).join(" · "),
  img: p.images[0] ?? null,
  alt: p.title,
  panel: p.title,
  url: productUrl(p.slug),
});

/* every listing, in the live site's order */
export const ITEMS: Item[] = PRODUCTS.map(toItem);

export const countFor = (key: string) => {
  if (key === "all") return ITEMS.length;
  const c = categoryOf(key);
  return c ? productsIn(c.source).length : 0;
};

/* items in a menu category (by key) */
export const itemsIn = (key: string) => {
  if (key === "all") return ITEMS;
  const c = categoryOf(key);
  const slugs = new Set(sourceSlugs(c?.source ?? null));
  return ITEMS.filter((it) => slugs.has(it.slug));
};

/* "Key: value" lines become spec rows */
export const specPairs = (p: Product): [string, string][] =>
  p.summary
    .map((l) => l.match(/^([^:]{1,30}):\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => [m[1].trim(), m[2].trim()]);

/* the "Make Offer"-style line some listings use instead of a price */
const offerLine = (p: Product) => p.summary.find((l) => /make offer/i.test(l))?.replace(/\*/g, "").trim();

/* Featured units on the home page (the same three as before) */
const SPOT_SLUGS = ["cased-hole-truck-2011-peterbilt-348", "cased-hole-truck-2015-kenworth-t800", "swab-rig-kenworth-2015-t800"];

export const SPOTLIGHT: Spot[] = SPOT_SLUGS.map(bySlug)
  .filter((p): p is Product => !!p)
  .map((p) => ({
    slug: p.slug,
    img: p.images[0],
    alt: p.title,
    badge: p.sold ? "Sold" : "Available",
    sku: p.sku ? `SKU: ${p.sku}` : "",
    cat: catLabels(p),
    title: p.title,
    sub: specLines(p).filter((l) => !l.includes(":") && !/make offer/i.test(l)).slice(0, 3).join(" · "),
    price: p.price ?? offerLine(p) ?? "",
    url: productUrl(p.slug),
    thumbLabel: p.title.replace(/^.*?(\d{4}\s.*)$/, "$1"),
    specs: specPairs(p),
  }));
