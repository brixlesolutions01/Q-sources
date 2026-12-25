<?php
/* sitemap.xml on the live website: the fixed pages, and every category and
   product shown in the CMS right now. Copied into the build by
   scripts/make-live.mjs only. */

require __DIR__ . '/_lib.php';

$site = 'https://www.q-resources.com';
$out = '';
foreach (['/', '/all-equipment/', '/services/', '/gallery/', '/about/', '/contact/', '/privacy-policy/'] as $page) {
  $out .= '<url><loc>' . $site . $page . "</loc></url>\n";
}

$rows = db()->query('SELECT slug, categories, updated_at FROM products WHERE published = 1 ORDER BY sort ASC, id ASC')->fetchAll();
$used = [];
foreach ($rows as $r) $used = array_merge($used, json_decode((string) $r['categories'], true) ?: []);

/* a category without listings shows All Equipment, so it is not a page of its own */
foreach (category_rows() as $c) {
  if ($c['published'] && in_array($c['slug'], $used, true)) $out .= '<url><loc>' . $site . '/all-equipment/' . rawurlencode($c['slug']) . "/</loc></url>\n";
}
foreach ($rows as $r) {
  $out .= '<url><loc>' . $site . '/all-equipment/' . rawurlencode(product_slug((string) $r['slug'])) . '/</loc><lastmod>' . substr((string) $r['updated_at'], 0, 10) . "</lastmod></url>\n";
}

header('Content-Type: application/xml; charset=utf-8');
echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n"
  . '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' . "\n" . $out . "</urlset>\n";
