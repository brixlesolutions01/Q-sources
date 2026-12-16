<?php
/* Public: the photos and videos shown on the gallery page (shown items only), in order. */

require __DIR__ . '/_lib.php';

if (method() !== 'GET') fail('Method not allowed.', 405);

try {
  gallery_setup();
  $rows = db()->query('SELECT * FROM gallery WHERE published = 1 ORDER BY sort ASC, id ASC')->fetchAll();
} catch (PDOException $e) {
  fail('The CMS is not set up yet (open /api/install.php).', 503);
}
$items = array_map(function ($r) {
  $g = gallery_out($r);
  unset($g['published'], $g['sort'], $g['updated_at']);
  return $g;
}, $rows);

reply(['items' => $items]);
