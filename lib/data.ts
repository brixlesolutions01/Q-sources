/* Site data. Products come from the CMS (PHP API + MySQL); public/api/seed.json
   is the starting list, used for the first paint and when the API is not
   reachable. Everything below works on whatever product list is passed in. */

import seed from "@/public/api/seed.json";

export type Category = {
  key: string; // address: /all-equipment/<key>/
  label: string; // name shown in the menu and on the page
};

export type Product = {
  slug: string;
  title: string;
  sku: string;
  price: string;
  was: string;
  sold: boolean;
  featured: boolean;
  categories: string[]; // menu keys, plus "companies-for-sale"
  summary: string[];
  description: string[]; // plain paragraphs (imported listings)
  description_html?: string; // formatted description from the admin editor (sanitized by the API)
  meta_title?: string;
  meta_description?: string;
  /* extra SEO settings; used only when enabled */
  seo?: { enabled: boolean; focus_keyword?: string; canonical?: string; og_title?: string; og_description?: string; og_image?: string };
  tags: string[];
  images: string[];
  image_alts?: string[]; // alt text for each photo, same order as images
  /* technical specs typed in the admin panel, in order; when there are none
     they are read from the summary lines (lib/productSections.ts) */
  specs?: { label: string; value: string }[];
};

/* alt text of a product photo: the admin's text, or the product title */
export const altFor = (p: Product, i: number) => p.image_alts?.[i]?.trim() || (i === 0 ? p.title : `${p.title} — photo ${i + 1}`);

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

type Spot = {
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

export const EQUIPMENT_DESCRIPTION = "Used Wireline and Oilfield Equipment Worldwide.";
export const CONTACT_EMAIL = "quantumresource@comcast.net";
export const CONTACT_PHONE = { label: "423 BEAM-192", href: "tel:+14232326192" };
/* the WhatsApp button: country code and number, digits only */
export const WHATSAPP_URL = "https://wa.me/14232326192";
/* where every call to action on the site leads: the request form on the Contact page */
export const CONTACT_FORM_URL = "/contact/";
/* The Categories menu, in order. "All Equipment" and "Companies for Sale"
   have their own pages and are not in this list. */
export const CATEGORIES: Category[] = [
  { key: "e-line-cased-hole", label: "E-Line & Cased Hole Equipment" },
  { key: "slickline", label: "Slickline Equipment" },
  { key: "swab-rigs", label: "Swab Rigs" },
  { key: "support-equipment", label: "Support Equipment" },
];

/* categories with no listings yet: kept out of the menus, the home page and
   All Equipment until they have some (move one back into CATEGORIES then).
   The admin form still offers them. */
export const RESTING_CATEGORIES: Category[] = [
  { key: "downhole-tooling", label: "Downhole Tooling" },
  { key: "coiled-tubing", label: "Coiled Tubing" },
  { key: "pce", label: "PCE / Pressure Control Equipment" },
];

export const COMPANIES_KEY = "companies-for-sale";
export const COMPANIES_LABEL = "Companies for Sale";

/* every category with its own address, /all-equipment/<key>/ */
export const AE_FILTERS: string[] = [...CATEGORIES.map((c) => c.key), COMPANIES_KEY];
export const categoryUrl = (key: string) => (AE_FILTERS.includes(key) ? `/all-equipment/${key}/` : "/all-equipment/");

/* every category a product can be put in (the admin form uses this) */
export const ALL_CATEGORY_CHOICES: Category[] = [...CATEGORIES, ...RESTING_CATEGORIES, { key: COMPANIES_KEY, label: COMPANIES_LABEL }];

/* category card photos (local copies of q-resources.com listing photos);
   a category without one shows its icon panel instead */
export const CAT_IMGS: Record<string, string> = {
  "e-line-cased-hole": "/assets/images/cat/cased-hole-wireline-truck.webp",
  slickline: "/assets/images/cat/oilfield-truck-at-sunset.webp",
  "support-equipment": "/assets/images/cat/warrior-logging-system.webp",
  "swab-rigs": "/assets/images/cat/swab-rig-2015-kenworth-t800.webp",
  "coiled-tubing": "/assets/images/cat/coiled-tubing-unit.webp",
  "downhole-tooling": "/assets/images/cat/downhole-tooling-measuring-heads.webp",
};

export const CAT_ALTS: Record<string, string> = {
  "e-line-cased-hole": "Cased hole wireline truck outdoors",
  slickline: "Slickline truck with crane and mast at sunset",
  "support-equipment": "Warrior logging system panel and power supply — support equipment",
  "swab-rigs": "2015 Kenworth T800 swab rig",
  "coiled-tubing": "Coiled tubing unit in the field",
  "downhole-tooling": "BenchMark AM3K measuring heads on a workbench",
};

/* the starting list: published seed products, in order */
export const SEED_PRODUCTS: Product[] = seed.products.filter((p) => p.published).sort((a, b) => a.sort - b.sort);
/* every seed slug (for the pre-built product pages) */
export const SEED_SLUGS: string[] = seed.products.map((p) => p.slug);

export const categoryOf = (key: string) => CATEGORIES.find((c) => c.key === key);
/* each service has its own address, /services/<address>/: it opens the one
   Services page at that section */
export const SERVICE_PAGES: Record<string, string> = { sell: "sell-equipment", find: "find-equipment", "project-management": "project-management" };
export const serviceUrl = (id: string) => `/services/${SERVICE_PAGES[id]}/`;
export const productUrl = (slug: string) => `/all-equipment/${slug}/`;

/* first menu category a product belongs to */
const primaryCat = (p: Product) => CATEGORIES.find((c) => p.categories.includes(c.key))?.key ?? "";

/* label shown on a listing row: every category the product is in */
const catLabels = (p: Product) =>
  [...(p.categories.includes(COMPANIES_KEY) ? [COMPANIES_LABEL] : []), ...CATEGORIES.filter((c) => p.categories.includes(c.key)).map((c) => c.label)].join(" · ");

/* summary lines that describe the unit (the first line repeats the type) */
const specLines = (p: Product) => p.summary.filter((l, i) => !(i === 0 && p.summary.length > 1 && !l.includes(":")));

const toItem = (p: Product): Item => ({
  slug: p.slug,
  t: p.title,
  cat: primaryCat(p),
  catLabel: catLabels(p),
  status: p.sold ? "sold" : "available",
  price: p.price,
  was: p.was || undefined,
  spec: specLines(p).join(" · "),
  img: p.images[0] ?? null,
  alt: altFor(p, 0),
  panel: p.title,
  url: productUrl(p.slug),
});

/* "Key: value" lines become spec rows */
const specPairs = (p: Product): [string, string][] =>
  p.summary
    .map((l) => l.match(/^([^:]{1,30}):\s*(.+)$/))
    .filter((m): m is RegExpMatchArray => !!m)
    .map((m) => [m[1].trim(), m[2].trim()]);

const toSpot = (p: Product): Spot => ({
  slug: p.slug,
  img: p.images[0] ?? "",
  alt: altFor(p, 0),
  badge: p.sold ? "Sold" : "Available",
  sku: p.sku ? `SKU: ${p.sku}` : "",
  cat: catLabels(p),
  title: p.title,
  sub: specLines(p)
    .filter((l) => !l.includes(":") && !/make offer/i.test(l))
    .slice(0, 3)
    .join(" · "),
  price: p.price,
  url: productUrl(p.slug),
  thumbLabel: p.title.replace(/^.*?(\d{4}\s.*)$/, "$1"),
  specs: specPairs(p),
});

function selectInventoryPreview(products: Product[]): Item[] {
  // Prefer listings specific to a category, while keeping catalog order for ties.
  const available = products.filter((p) => !p.sold).sort((a, b) => a.categories.length - b.categories.length);
  const candidates = new Map(CATEGORIES.map(({ key }) => [key, available.filter((p) => p.categories.includes(key))]));
  const selected = new Map<string, Product>();

  function assign(category: string, visited: Set<string>): boolean {
    for (const product of candidates.get(category) ?? []) {
      if (visited.has(product.slug)) continue;
      visited.add(product.slug);
      const owner = [...selected].find(([, item]) => item.slug === product.slug)?.[0];
      // Move a shared listing only if its current category can use another one.
      if (owner && !assign(owner, visited)) continue;
      selected.set(category, product);
      return true;
    }
    return false;
  }

  for (const { key } of CATEGORIES) {
    assign(key, new Set());
    if (selected.size === 4) break;
  }
  return Array.from(selected.values(), toItem);
}

/* a unit's model year: the "Year" spec, else a year in the title, else one
   in the summary lines (#107: "2008 Peterbilt 340"); 0 when there is none */
const YEAR = /\b(19[5-9]\d|20\d\d)\b/;
export function modelYear(p: Product): number {
  const spec = p.specs?.find((s) => /^\s*year\b/i.test(s.label))?.value;
  const line = p.summary.find((l) => /^\s*year\s*:/i.test(l));
  for (const text of [spec, line, p.title, ...p.summary]) {
    const m = text?.match(YEAR);
    if (m) return Number(m[1]);
  }
  return 0;
}

/* the order of every list: available units first, sold units after them;
   in each group the newest model year first, units with no year after the
   dated ones, and ties keep the CMS order */
export const inListOrder = (products: Product[]) =>
  products
    .map((p, i) => ({ p, i, year: modelYear(p) }))
    .sort((a, b) => Number(a.p.sold) - Number(b.p.sold) || b.year - a.year || a.i - b.i)
    .map(({ p }) => p);

/* Everything the pages need, worked out from one product list. */
export function buildCatalog(list: Product[]) {
  const products = inListOrder(list);
  const ITEMS = products.map(toItem);
  const inCategory = (key: string) => products.filter((p) => p.categories.includes(key));
  const countFor = (key: string) => (key === "all" ? ITEMS.length : inCategory(key).length);
  const itemsIn = (key: string) => (key === "all" ? ITEMS : inCategory(key).map(toItem));
  /* the home page shows no sold unit: its counts are of units for sale */
  const forSale = ITEMS.filter((it) => it.status === "available");
  const forSaleIn = (key: string) => inCategory(key).filter((p) => !p.sold).length;
  const getProduct = (slug: string) => products.find((p) => p.slug === slug);
  /* home-page featured units: the products marked "featured" that have a
     photo and are not sold */
  const SPOTLIGHT = products.filter((p) => p.featured && !p.sold && p.images.length).map(toSpot);
  return { products, ITEMS, forSale, countFor, forSaleIn, itemsIn, getProduct, SPOTLIGHT, inventoryPreview: selectInventoryPreview(products) };
}

export type Catalog = ReturnType<typeof buildCatalog>;
