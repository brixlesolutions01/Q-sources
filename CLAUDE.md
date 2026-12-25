# Q-sources

This is the **staging** website, not the live one. It must never be indexed by search engines.

## Stack

- Next.js (App Router) + React + TypeScript, built as a static export: `npm run build` writes the site to `out/`.
- The "Deploy to Staging" GitHub Actions workflow (run by hand) builds and uploads `out/` over FTP.
- `npm run dev` for local development.
- Layout: `app/` (layout, page, CSS), `components/` (one file per page section), `lib/data.ts` (listings, featured units), `lib/i18n.ts` (17 languages).
- CMS: products live in MySQL on the GoDaddy cPanel host, managed at `/admin/`. PHP API in `public/api/` (`products.php` public, `admin/*` login-only); the site reads it in the browser (`components/CatalogContext.tsx`) and refreshes every 15s. Categories are managed in Admin > Categories and come with `products.php`; `public/api/categories.json` is the starting list and fallback, and pages read them from `useCatalog().categories` (never hard-code them). `public/api/seed.json` is the starting list and the fallback. DB settings come from the `DB_*` GitHub secrets; the deploy writes `out/api/config.php` (never commit `public/api/config.php`). First-time setup: open `/api/install.php`.
- The contact form (`components/Contact.tsx`) posts to `public/api/contact.php`: each request is saved (admin → Messages) and emailed to the `CONTACT_TO` GitHub secret (a test address on staging; the client's address at launch). The sender (`contact_from`) is set in the deploy workflow.
- Search tags: every page sets its own unique title, description and canonical address with `pageMeta` (`lib/seo.ts`); products and categories make theirs from the CMS data there. `SITE_URL` in that file is the address canonical tags use.

## Colors

- Every color lives in `app/colors.css` as a CSS variable. Never write a hex or rgb() value anywhere else (CSS or components); add it to `colors.css` and use `var(--name)`.
- For see-through shades use the matching channel variable: `rgba(var(--matte-rgb), .2)`.

## No indexing

These rules are for staging, which is every normal build. Only `npm run build:live` (the "Deploy to LIVE website" workflow, run by hand) makes the public version: `scripts/make-live.mjs` changes `out/` only, never the files in `public/`. Steps: `GO-LIVE.md`.

- Keep the noindex/nofollow robots metadata (robots, googlebot, bingbot, etc.) in `app/layout.tsx`; every page inherits it.
- Keep `public/.htaccess`, which sends the `X-Robots-Tag: noindex, nofollow` header on every response.
- Never add a sitemap, and never remove or weaken these tags.
- Don't add `Disallow: /` to a robots.txt: it stops crawlers from reading the noindex tags, so pages already indexed would stay in search results.
