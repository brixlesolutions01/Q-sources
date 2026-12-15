<?php
/* Public: every product shown on the website (published only), in order.
   The website reads this on every page and refreshes it every few seconds. */

require __DIR__ . '/_lib.php';

if (method() !== 'GET') fail('Method not allowed.', 405);

try {
  $rows = db()->query('SELECT * FROM products WHERE published = 1 ORDER BY sort ASC, id ASC')->fetchAll();
} catch (PDOException $e) {
  fail('The CMS is not set up yet (open /api/install.php).', 503);
}
$products = array_map(function ($r) {
  $p = product_out($r);
  unset($p['published'], $p['sort'], $p['id'], $p['updated_at']);
  return $p;
}, $rows);

reply(['products' => $products]);
