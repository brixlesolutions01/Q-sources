/* Site data. Products come from the CMS (PHP API + MySQL); public/api/seed.json
   is the starting list, used for the first paint and when the API is not
   reachable. Everything below works on whatever product list is passed in. */

import categoryList from "@/public/api/categories.json";
import seed from "@/public/api/seed.json";

export type Category = {
  key: string; // address: /all-equipment/<key>/
  label: string; // name shown in the menu and on the page
  image?: string; // photo of its home page card
  alt?: string;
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
export const CONTACT_PHONE = { label: "435 BEAM-192", href: "tel:+14352326192" };
/* the WhatsApp button: country code and number, digits only */
export const WHATSAPP_URL = "https://wa.me/14352326192";
/* where every call to action on the site leads: the request form on the Contact page */
export const CONTACT_FORM_URL = "/contact/";
/* Categories are managed in the admin panel (Admin > Categories) and come with
   the product list. These are the starting ones (public/api/categories.json,
   also what the CMS starts from): used for the first paint, for the pre-built
   pages and when the API is not reachable. */
export const DEFAULT_CATEGORIES: Category[] = categoryList;
/* the one category with its own place: always after the others */
export const COMPANIES_KEY = "companies-for-sale";

/* every category has its own address, /all-equipment/<key>/ */
export const categoryUrl = (key: string) => (key === "all" ? "/all-equipment/" : `/all-equipment/${key}/`);

/* the starting list: published seed products, in order */
export const SEED_PRODUCTS: Product[] = seed.products.filter((p) => p.published).sort((a, b) => a.sort - b.sort);
/* every seed slug (for the pre-built product pages) */
export const SEED_SLUGS: string[] = seed.products.map((p) => p.slug);

/* each service has its own address, /services/<address>/: it opens the one
   Services page at that section */
export const SERVICE_PAGES: Record<string, string> = { sell: "sell-equipment", find: "find-equipment", "project-management": "project-management" };
export const serviceUrl = (id: string) => `/services/${SERVICE_PAGES[id]}/`;
export const productUrl = (slug: string) => `/all-equipment/${slug}/`;

/* a product's category, named on its card: the first one in menu order */
const primaryCat = (p: Product, cats: Category[]) => cats.find((c) => c.key !== COMPANIES_KEY && p.categories.includes(c.key))?.key ?? "";

/* label shown on a listing row: every category the product is in, Companies for Sale first */
const catLabels = (p: Product, cats: Category[]) =>
  cats
    .filter((c) => p.categories.includes(c.key))
    .sort((a, b) => Number(b.key === COMPANIES_KEY) - Number(a.key === COMPANIES_KEY))
    .map((c) => c.label)
    .join(" · ");

/* summary lines that describe the unit (the first line repeats the type) */
const specLines = (p: Product) => p.summary.filter((l, i) => !(i === 0 && p.summary.length > 1 && !l.includes(":")));

const toItem = (p: Product, cats: Category[]): Item => ({
  slug: p.slug,
  t: p.title,
  cat: primaryCat(p, cats),
  catLabel: catLabels(p, cats),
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

const toSpot = (p: Product, cats: Category[]): Spot => ({
  slug: p.slug,
  img: p.images[0] ?? "",
  alt: altFor(p, 0),
  badge: p.sold ? "Sold" : "Available",
  sku: p.sku ? `SKU: ${p.sku}` : "",
  cat: catLabels(p, cats),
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

function selectInventoryPreview(products: Product[], cats: Category[]): Item[] {
  // Prefer listings specific to a category, while keeping catalog order for ties.
  const available = products.filter((p) => !p.sold).sort((a, b) => a.categories.length - b.categories.length);
  const menu = cats.filter((c) => c.key !== COMPANIES_KEY);
  const candidates = new Map(menu.map(({ key }) => [key, available.filter((p) => p.categories.includes(key))]));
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

  for (const { key } of menu) {
    assign(key, new Set());
    if (selected.size === 4) break;
  }
  return Array.from(selected.values(), (p) => toItem(p, cats));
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

/* Everything the pages need, worked out from the product list and the
   categories that are not hidden in the admin. */
export function buildCatalog(list: Product[], cats: Category[]) {
  const products = inListOrder(list);
  const inCategory = (key: string) => products.filter((p) => p.categories.includes(key));
  /* what the menus, filters and cards show: categories with at least one
     listing, Companies for Sale last. One without a photo of its own borrows
     one from a listing in it, a unit for sale before a sold one. */
  const categories = cats
    .filter((c) => inCategory(c.key).length > 0)
    .sort((a, b) => Number(a.key === COMPANIES_KEY) - Number(b.key === COMPANIES_KEY))
    .map((c) => {
      const from = c.image ? undefined : inCategory(c.key).find((p) => p.images.length);
      return from ? { ...c, image: from.images[0], alt: c.alt || altFor(from, 0) } : c;
    });
  const catLabel = (key: string) => (cats.find((c) => c.key === key) ?? DEFAULT_CATEGORIES.find((c) => c.key === key))?.label ?? key;
  const item = (p: Product) => toItem(p, categories);
  const ITEMS = products.map(item);
  const countFor = (key: string) => (key === "all" ? ITEMS.length : inCategory(key).length);
  const itemsIn = (key: string) => (key === "all" ? ITEMS : inCategory(key).map(item));
  /* the home page shows no sold unit: its counts are of units for sale */
  const forSale = ITEMS.filter((it) => it.status === "available");
  const forSaleIn = (key: string) => inCategory(key).filter((p) => !p.sold).length;
  const getProduct = (slug: string) => products.find((p) => p.slug === slug);
  /* home-page featured units: the products marked "featured" that have a
     photo and are not sold */
  const SPOTLIGHT = products.filter((p) => p.featured && !p.sold && p.images.length).map((p) => toSpot(p, categories));
  return { products, categories, catLabel, ITEMS, forSale, countFor, forSaleIn, itemsIn, getProduct, SPOTLIGHT, inventoryPreview: selectInventoryPreview(products, categories) };
}

export type Catalog = ReturnType<typeof buildCatalog>;
