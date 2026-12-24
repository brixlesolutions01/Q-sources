<?php
/* sitemap.xml on the live website: the fixed pages and every product shown
   in the CMS right now. Copied into the build by scripts/make-live.mjs only. */

require __DIR__ . '/_lib.php';

$site = 'https://www.q-resources.com';
$pages = ['/', '/all-equipment/', '/services/', '/gallery/', '/about/', '/contact/', '/privacy-policy/',
  '/all-equipment/e-line-cased-hole/', '/all-equipment/slickline/', '/all-equipment/swab-rigs/',
  '/all-equipment/support-equipment/', '/all-equipment/companies-for-sale/'];

$out = '';
foreach ($pages as $page) $out .= '<url><loc>' . $site . $page . "</loc></url>\n";
$rows = db()->query('SELECT slug, updated_at FROM products WHERE published = 1 ORDER BY sort ASC, id ASC')->fetchAll();
foreach ($rows as $r) {
  $out .= '<url><loc>' . $site . '/equipment/' . rawurlencode(product_slug((string) $r['slug'])) . '/</loc><lastmod>' . substr((string) $r['updated_at'], 0, 10) . "</lastmod></url>\n";
}

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
  . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n" . $out . "</urlset>\n";
