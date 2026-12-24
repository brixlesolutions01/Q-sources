<?php
/* One-time product update of 24 December 2026: brings the CMS in line with the
   inventory sheet (docs/site-update-2026-12-24.md, part 2). It takes no input,
   runs once and never again, so changes made later in the admin are kept. The
   old values are saved in the data_updates table. */

require __DIR__ . '/_lib.php';

const UPDATE_NAME = '2026-12-24-inventory-sheet';
const TEST_SLUG = 'slickline-truck-with-crane-2010-kenworth-t800';
const REAL_SLUG = 'slickline-truck-with-mast-crane';
const COMPANY_SLUG = 'slickline-company-assets';

/* the row of a product, saved under its new address or its old one */
function row_of(string $slug): ?array {
  $old = array_search($slug, slug_names(), true);
  $q = db()->prepare('SELECT * FROM products WHERE slug = ? OR slug = ?');
  $q->execute([$slug, $old === false ? $slug : $old]);
  $r = $q->fetch();
  return $r ? $r : null;
}

function save_row(int $id, array $values): void {
  $values['updated_at'] = now();
  $set = implode(', ', array_map(function ($c) { return "$c = ?"; }, array_keys($values)));
  $all = array_values($values);
  $all[] = $id;
  db()->prepare("UPDATE products SET $set WHERE id = ?")->execute($all);
}

function to_json(array $v): string {
  return (string) json_encode($v, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}

header('Cache-Control: no-store');
$pdo = db();
try {
  migrate();
  $text = is_sqlite() ? 'TEXT' : 'MEDIUMTEXT';
  $tail = is_sqlite() ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  $pdo->exec("CREATE TABLE IF NOT EXISTS data_updates (
    name VARCHAR(80) NOT NULL PRIMARY KEY,
    backup $text NOT NULL,
    applied_at VARCHAR(20) NOT NULL
  )$tail");
  $q = $pdo->prepare('SELECT COUNT(*) FROM data_updates WHERE name = ?');
  $q->execute([UPDATE_NAME]);
  if ((int) $q->fetchColumn() > 0) reply(['ok' => true, 'applied' => false]);

  $seed = [];
  $file = json_decode((string) file_get_contents(__DIR__ . '/seed.json'), true);
  foreach ($file['products'] ?? [] as $p) $seed[$p['slug']] = $p;
  if (!isset($seed[REAL_SLUG], $seed[COMPANY_SLUG])) fail('The product list is missing.', 500);

  $pdo->beginTransaction();
  $backup = [];

  /* sold in the sheet */
  foreach (['cased-hole-truck-2008-peterbilt', 'cased-hole-truck-2009-peterbilt', 'slickline-truck-2012-kenworth-t440'] as $slug) {
    $r = row_of($slug);
    if (!$r || (int) $r['sold'] === 1) continue;
    $backup[] = $r;
    save_row((int) $r['id'], ['sold' => 1]);
  }

  /* the test entry becomes the real 2010 Kenworth T800 (SLK-01) */
  $test = row_of(TEST_SLUG);
  if ($test && !row_of(REAL_SLUG)) {
    $backup[] = $test;
    $p = $seed[REAL_SLUG];
    save_row((int) $test['id'], [
      'slug' => REAL_SLUG, 'title' => $p['title'], 'sku' => $p['sku'], 'sold' => 1, 'featured' => 0,
      'categories' => to_json($p['categories']), 'summary' => to_json($p['summary']),
      'description' => to_json($p['description']), 'description_html' => '', 'tags' => to_json($p['tags']),
      'images' => to_json($p['images']), 'image_alts' => to_json($p['image_alts']),
    ]);
  }

  /* Slickline Company Assets: the 14 new photos at the end, the double one off */
  $r = row_of(COMPANY_SLUG);
  if ($r) {
    $now = product_out($r);
    $images = [];
    $alts = [];
    foreach ($now['images'] as $i => $src) {
      if (basename($src) === 'slickline-company-assets-10.webp') continue;
      $images[] = $src;
      $alts[] = (string) ($now['image_alts'][$i] ?? '');
    }
    foreach ($seed[COMPANY_SLUG]['images'] as $src) {
      if (!preg_match('/slickline-company-assets-(3[6-9]|4[0-9])\.webp$/', $src) || in_array($src, $images, true)) continue;
      $images[] = $src;
      $alts[] = '';
    }
    $backup[] = $r;
    save_row((int) $r['id'], ['images' => to_json($images), 'image_alts' => to_json($alts)]);
  }

  $pdo->prepare('INSERT INTO data_updates (name, backup, applied_at) VALUES (?, ?, ?)')
    ->execute([UPDATE_NAME, to_json($backup), now()]);
  $pdo->commit();
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  fail('The update could not be saved. Nothing was changed.', 500);
}
reply(['ok' => true, 'applied' => true, 'products' => count($backup)]);
