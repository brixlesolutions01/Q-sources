<?php
/* Public: every product shown on the website (published only), in order, and
   the categories that are not hidden.
   The website reads this on every page and asks again every few seconds.
   The reply carries a tag (ETag) of its content: when the browser sends the
   tag it already has (If-None-Match) and nothing changed, the answer is an
   empty 304, so an open page does not download the whole list each time. */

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

try {
  $rows = array_values(array_filter(category_rows(), function ($r) { return (bool) $r['published']; }));
  $categories = array_map('category_public', $rows);
} catch (PDOException $e) {
  /* the products still show, under the starting categories */
  $categories = default_categories();
}

$json = json_encode(['products' => $products, 'categories' => $categories], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
$hash = substr(sha1((string) $json), 0, 24);
/* a server that compresses the reply may mark the tag weak (W/) or add -gzip */
$sent = str_replace(['W/', '"'], '', trim((string) ($_SERVER['HTTP_IF_NONE_MATCH'] ?? '')));
$sent = preg_replace('/-(gzip|br|deflate)$/', '', $sent);

header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('ETag: "' . $hash . '"');
if ($sent === $hash) {
  http_response_code(304);
  exit;
}
header('Content-Type: application/json; charset=utf-8');
echo $json;
