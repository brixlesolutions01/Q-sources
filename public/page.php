<?php
/* /all-equipment/<address>/ without a pre-built page (see .htaccess): a listing or
   category added in the admin after the last build opens with its own title and
   address; anything else is a real "Page Not Found" (404), so search engines
   never keep wrong or removed addresses. */

require __DIR__ . '/api/_lib.php';

function not_found(): void {
  require __DIR__ . '/404.php';
  exit;
}

$path = (string) parse_url((string) ($_SERVER['REQUEST_URI'] ?? ''), PHP_URL_PATH);
if (!preg_match('#^/all-equipment/([^/.]+)/?$#', $path, $m)) not_found();
$slug = rawurldecode($m[1]);
$title = $about = '';

/* When the CMS can't answer, the shared code stops with a short JSON error; a
   visitor gets the page instead, and search engines are asked to come back. */
$answered = false;
ob_start();
register_shutdown_function(function () use (&$answered) {
  if ($answered) return;
  while (ob_get_level()) ob_end_clean();
  http_response_code(503);
  header('Retry-After: 600');
  header('Content-Type: text/html; charset=utf-8');
  readfile(__DIR__ . '/equipment-view/index.html');
});

try {
  foreach (db()->query('SELECT * FROM products WHERE published = 1')->fetchAll() as $row) {
    if (product_slug((string) $row['slug']) !== $slug) continue;
    $p = product_out($row);
    $own = !empty($p['seo']['enabled']);
    $name = trim((string) $p['title']);
    $title = $own && trim($p['meta_title']) !== '' ? trim($p['meta_title']) : $name;
    if (strlen($title) <= 46) $title .= ' | Q-Resources';
    $about = $own && trim($p['meta_description']) !== '' ? trim($p['meta_description'])
      : ($p['sold'] ? 'Sold: ' : 'For sale: ') . $name . '. See photos, price and full details at Q-Resources. Used wireline and oilfield equipment worldwide.';
    break;
  }
  if ($title === '') {
    foreach (category_rows() as $c) {
      if (!$c['published'] || $c['slug'] !== $slug) continue;
      $title = $c['label'] . ' for Sale | Q-Resources';
      $about = $c['label'] . ': used oilfield equipment for sale from Quantum Resource Facilius, with photos, specifications and prices. Ask us about any unit.';
      break;
    }
  }
} catch (Throwable $e) {
  error_log('Q page: ' . $e->getMessage());
  exit;
}
$answered = true;
ob_end_clean();
if ($title === '') not_found();

/* one address per page: with the slash at the end */
if (substr($path, -1) !== '/') {
  header('Location: ' . $path . '/', true, 301);
  exit;
}

$staging = strpos((string) ($_SERVER['HTTP_HOST'] ?? ''), 'staging.') === 0;
$url = ($staging ? 'https://staging.q-resources.com' : 'https://q-resources.com') . '/all-equipment/' . rawurlencode($slug) . '/';
$e = function (string $s): string { return htmlspecialchars($s, ENT_QUOTES, 'UTF-8'); };
$html = (string) file_get_contents(__DIR__ . '/equipment-view/index.html');
$html = preg_replace_callback('#<title>[^<]*</title>#', function () use ($e, $title) { return '<title>' . $e($title) . '</title>'; }, $html, 1);
$html = preg_replace_callback('#<meta name="description" content="[^"]*"/?>#', function () use ($e, $about, $url) {
  return '<meta name="description" content="' . $e($about) . '"/><link rel="canonical" href="' . $e($url) . '"/>';
}, $html, 1);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
echo $html;
