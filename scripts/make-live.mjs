/* Turns a finished build in ./out into the LIVE website: visible to search
   engines, one https:// address, a sitemap, and the old WordPress
   addresses forwarded. Runs only through `npm run build:live`; a normal
   build (staging) never gets any of this. */

import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const home = readFileSync("out/index.html", "utf8");
if (/name="robots" content="noindex/.test(home)) throw new Error("This is a staging build (noindex). Use: npm run build:live");

let rules = readFileSync("out/.htaccess", "utf8").replace(/\r\n/g, "\n");
const swap = (from, to, what) => {
  const next = rules.replace(from, () => to);
  if (next === rules) throw new Error(`public/.htaccess changed: ${what} was not found`);
  rules = next;
};
swap(/# Keep this site out of search engines[^\n]*\n<IfModule mod_headers\.c>\n[^\n]*X-Robots-Tag[^\n]*\n<\/IfModule>\n/, "", "the noindex header");
// old WordPress product addresses go straight to the product's new name
const names = JSON.parse(readFileSync("public/api/slug-names.json", "utf8"));
const renamed = Object.entries(names).map(([from, to]) => `    RewriteRule ^product/${from}/?$ /all-equipment/${to}/ [R=301,L]\n`).join("");
const generic = "    RewriteRule ^product/([^/]+)/?$ ";
const live = readFileSync("scripts/live/redirects.htaccess", "utf8").replace(/\r\n/g, "\n");
if (!live.includes(generic)) throw new Error("scripts/live/redirects.htaccess: the product rule was not found");
swap(
  /    # Staging has a Let's Encrypt certificate[\s\S]*?https:\/\/staging\.q-resources\.com%\{REQUEST_URI\} \[R=301,L\]\n/,
  live.replace(generic, () => renamed + generic),
  "the staging https rule",
);
// Every forward names the full address, and the www/http rule comes after all of
// them: an old link reaches its page in one step, whatever address it starts from.
const SITE = "https://q-resources.com";
rules = rules.replace(/^(\s*RewriteRule \S+ )(\/\S*)( \[R=301,L\])$/gm, `$1${SITE}$2$3`);
const pageRule = "    RewriteCond %{REQUEST_FILENAME} !-f\n    RewriteCond %{REQUEST_FILENAME} !-d\n    RewriteRule ^all-equipment/";
const address = readFileSync("scripts/live/address.htaccess", "utf8").replace(/\r\n/g, "\n");
// this one is answered here, not forwarded, so it belongs after the www rule too
const hidden = "    RewriteRule ^(equipment-view|404|_not-found)/?$ /404.php [L]\n";
swap(hidden, "", "the equipment-view rule");
swap(pageRule, `${address}${hidden}\n${pageRule}`, "the page.php rule");
if (rules.lastIndexOf("[R=301,L]") > rules.indexOf(pageRule)) throw new Error("A forward comes after the www rule in .htaccess");
if (/staging|X-Robots-Tag/i.test(rules)) throw new Error("Staging rules are still in .htaccess");
writeFileSync("out/.htaccess", rules);

// every page in the sitemap and every page an old address forwards to must exist
const sitemap = readFileSync("scripts/live/sitemap.php", "utf8");
const pages = [...sitemap.matchAll(/'(\/(?:[a-z-]+\/)*)'/g)].map((m) => m[1]);
const targets = [...rules.matchAll(/^\s*RewriteRule \S+ https:\/\/q-resources\.com(\/[a-z0-9/-]*)\?? \[R=301/gm)].map((m) => m[1]);
for (const page of new Set([...pages, ...targets])) {
  if (!existsSync(`out${page}index.html`)) throw new Error(`${page} is in the sitemap or forwards but is not a page`);
}

copyFileSync("scripts/live/sitemap.php", "out/api/sitemap.php");
// /admin/ and /login/ are kept out of search by their noindex tag. Don't block them
// here: a crawler that may not open a page never sees its noindex.
for (const page of ["admin", "login"]) {
  if (!/name="robots" content="noindex/.test(readFileSync(`out/${page}/index.html`, "utf8"))) throw new Error(`/${page}/ has lost its noindex tag`);
}
writeFileSync("out/robots.txt", "User-agent: *\nDisallow: /api/admin/\n\nSitemap: https://q-resources.com/sitemap.xml\n");
console.log("out/ is now the LIVE website for https://q-resources.com");
