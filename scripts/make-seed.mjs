/* Turns content/site.json (imported from q-resources.com) into the product
   list the CMS starts with: public/api/seed.json.

   - live-site category slugs become this site's menu keys
   - the five listings hidden in PR #1 come in unpublished
   - the three home-page featured units are marked featured

   Run: node scripts/make-seed.mjs   (only needed after `npm run import`) */

import { readFileSync, writeFileSync } from "node:fs";

const site = JSON.parse(readFileSync(new URL("../content/site.json", import.meta.url), "utf8"));

/* products with a simpler page address than on the old site */
const SLUGS = JSON.parse(readFileSync(new URL("../public/api/slug-names.json", import.meta.url), "utf8"));

const CAT_MAP = {
  "e-line": "e-line-cased-hole",
  slickline: "slickline",
  "support-equipment": "support-equipment",
  "swab-rigs": "swab-rigs",
  tooling: "downhole-tooling",
  "companies-for-sale": "companies-for-sale",
};

const HIDDEN = new Set([
  "tooling-perforating-guns",
  "tooling-for-sale-2-used-probe-40-arm-calipers",
  "tooling-2-3-4-teckco-bond-tools",
  "probe-radial-gamma-ray-ccls",
  "probe-2-3-4-6-magnet-collar-locator-big-pipe",
  "tooling-2-3-4-probe-radials-and-gamma-ray",
]);

/* sold according to the Q-Resources Equipment Inventory sheet (the final
   word on status), though the old site still showed them available */
const SOLD = new Set(["pf2008-508", "pf2009-169", "slickline-truck-with-crane-3"]);

/* categories as the inventory sheet has them, where the old site put a unit
   in more than one */
const SHEET_CATEGORIES = {
  "warrior-sds-logging-panel": ["support-equipment"],
  "benchmark-am3k-measuring-head": ["support-equipment"],
  "benchmark-ams4a047-1-winchman-panels": ["support-equipment"],
  "slickline-company-assets": ["companies-for-sale"],
};

/* the "2" in the old name is the quantity, shown beside the SKU */
const TITLES = { "warrior-sds-logging-panel": "Warrior 7 System Panels" };

const FEATURED = new Set(["cased-hole-truck-2011-peterbilt-348", "cased-hole-truck-2015-kenworth-t800", "swab-rig-kenworth-2015-t800"]);

const products = site.products.map((p, i) => ({
  slug: SLUGS[p.slug] ?? p.slug,
  title: TITLES[p.slug] ?? p.title,
  sku: p.sku ?? "",
  price: p.price ?? "",
  was: p.was ?? "",
  sold: !!p.sold || SOLD.has(p.slug),
  published: !HIDDEN.has(p.slug),
  featured: FEATURED.has(p.slug),
  categories: SHEET_CATEGORIES[p.slug] ?? [...new Set(p.categories.map((c) => CAT_MAP[c]).filter(Boolean))],
  summary: p.summary,
  description: p.description,
  description_html: "",
  meta_title: "",
  meta_description: "",
  tags: p.tags,
  images: p.images,
  image_alts: p.images.map(() => ""),
  sort: i + 1,
}));

writeFileSync(new URL("../public/api/seed.json", import.meta.url), JSON.stringify({ products }, null, 1) + "\n");
console.log(`seed.json: ${products.length} products (${products.filter((p) => p.published).length} published)`);
