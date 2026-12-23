/* Turns a finished build in ./out into the LIVE website: visible to search
   engines, one https://www address, a sitemap, and the old WordPress
   addresses forwarded. Runs only through `npm run build:live`; a normal
   build (staging) never gets any of this. */

import { copyFileSync, readFileSync, writeFileSync } from "node:fs";

const home = readFileSync("out/index.html", "utf8");
if (/name="robots" content="noindex/.test(home)) throw new Error("This is a staging build (noindex). Use: npm run build:live");

let rules = readFileSync("out/.htaccess", "utf8").replace(/\r\n/g, "\n");
const swap = (from, to, what) => {
  const next = rules.replace(from, () => to);
  if (next === rules) throw new Error(`public/.htaccess changed: ${what} was not found`);
  rules = next;
};
swap(/# Keep this site out of search engines[^\n]*\n<IfModule mod_headers\.c>\n[^\n]*X-Robots-Tag[^\n]*\n<\/IfModule>\n/, "", "the noindex header");
swap(
  /    # Staging has a Let's Encrypt certificate[\s\S]*?https:\/\/staging\.q-resources\.com%\{REQUEST_URI\} \[R=301,L\]\n/,
  readFileSync("scripts/live/redirects.htaccess", "utf8").replace(/\r\n/g, "\n"),
  "the staging https rule",
);
if (/staging|X-Robots-Tag/i.test(rules)) throw new Error("Staging rules are still in .htaccess");
writeFileSync("out/.htaccess", rules);

copyFileSync("scripts/live/sitemap.php", "out/api/sitemap.php");
writeFileSync("out/robots.txt", "User-agent: *\nDisallow: /admin/\nDisallow: /api/admin/\n\nSitemap: https://www.q-resources.com/sitemap.xml\n");
console.log("out/ is now the LIVE website for https://www.q-resources.com");
