<?php
/* Shared code for the CMS API: database, JSON replies, admin session.
   Works with MySQL (GoDaddy cPanel) and, for local testing, SQLite. */

declare(strict_types=1);

/* the one category with its own place on the website: always last, never deleted */
const COMPANIES_KEY = 'companies-for-sale';

/* any unexpected error: a short JSON message, the details only in the server log */
set_exception_handler(function (Throwable $e) {
  error_log("Q CMS: " . $e->getMessage());
  $missing = $e instanceof PDOException && preg_match("/no such table|42S02|doesn.t exist/i", $e->getMessage());
  if (!headers_sent()) reply(["error" => $missing ? "The CMS is not set up yet (open /api/install.php)." : "Server error. Please try again."], $missing ? 503 : 500);
});

/* text shortened to a length (mbstring is not on every host) */
function cut(string $s, int $start, int $len): string {
  return function_exists("mb_substr") ? mb_substr($s, $start, $len) : substr($s, $start, $len);
}

/* ---------- replies ---------- */

function reply($data, int $status = 200): void {
  http_response_code($status);
  header('Content-Type: application/json; charset=utf-8');
  header('Cache-Control: no-store');
  header('X-Content-Type-Options: nosniff');
  echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
  exit;
}

function fail(string $message, int $status = 400): void {
  reply(['error' => $message], $status);
}

function method(): string {
  return $_SERVER['REQUEST_METHOD'] ?? 'GET';
}

/* JSON request body. Only real JSON requests are read, so a form on another
   website cannot post to the API. */
function body(): array {
  $type = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
  if (strpos($type, 'application/json') !== 0) fail('Please send JSON.', 415);
  $raw = file_get_contents('php://input') ?: '';
  $data = json_decode($raw, true);
  return is_array($data) ? $data : [];
}

/* ---------- database ---------- */

function config(): array {
  static $cfg = null;
  if ($cfg === null) {
    $file = __DIR__ . '/config.php';
    if (!is_file($file)) fail('The CMS is not configured yet (api/config.php is missing).', 503);
    $cfg = require $file;
  }
  return $cfg;
}

function db(): PDO {
  static $pdo = null;
  if ($pdo === null) {
    $c = config();
    try {
      $pdo = new PDO($c['dsn'], $c['user'] ?? null, $c['pass'] ?? null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
      ]);
    } catch (Throwable $e) {
      fail('Could not connect to the database.', 503);
    }
  }
  return $pdo;
}

function is_sqlite(): bool {
  return db()->getAttribute(PDO::ATTR_DRIVER_NAME) === 'sqlite';
}

function now(): string {
  return gmdate('Y-m-d H:i:s');
}

/* ---------- products ---------- */

function list_of($v): array {
  if (is_string($v)) $v = preg_split('/\r\n|\r|\n/', $v);
  if (!is_array($v)) return [];
  $out = [];
  foreach ($v as $line) {
    $line = trim((string) $line);
    if ($line !== '') $out[] = cut($line, 0, 2000);
  }
  return $out;
}

/* Existing CMS rows may still store the original WordPress URLs.
   Match the exact source, including any crop parameters, before rendering. */
/* plain syntax: the host runs an older PHP (no arrow functions, no ??=) */
function product_image(string $url): string {
  if ($url === '') return $url;
  if (strpos($url, '/assets/images/') === 0) {
    /* the catalog photos were renamed after their products: a saved old name gives the new one */
    static $names = null;
    if ($names === null) {
      $names = json_decode((string) @file_get_contents(__DIR__ . '/image-names.json'), true);
      if (!is_array($names)) $names = [];
    }
    $old = basename($url);
    return isset($names[$old]) ? dirname($url) . '/' . $names[$old] : $url;
  }
  static $images = null;
  if ($images === null) {
    $images = json_decode((string) @file_get_contents(__DIR__ . '/image-map.json'), true);
    if (!is_array($images)) $images = [];
  }
  $key = hash('sha256', $url);
  if (isset($images[$key])) return $images[$key];
  return strpos($url, '/uploads/') === 0 ? $url : '';
}

/* a broken <img> tag inside a description line shows the product name instead */
function description_lines(array $lines, string $title): array {
  $out = [];
  foreach ($lines as $line) {
    $out[] = is_string($line)
      ? preg_replace_callback('/<img\b[^>]*>/i', function () use ($title) { return $title; }, $line)
      : $line;
  }
  return $out;
}

/* Ten products have a clearer page address than the one saved in the database
   (slug-names.json: old => new). The old address forwards (public/.htaccess). */
function slug_names(): array {
  static $names = null;
  if ($names === null) {
    $names = json_decode((string) @file_get_contents(__DIR__ . '/slug-names.json'), true);
    if (!is_array($names)) $names = [];
  }
  return $names;
}

function product_slug(string $slug): string {
  $names = slug_names();
  return isset($names[$slug]) ? $names[$slug] : $slug;
}

/* ---------- categories ---------- */

/* The starting categories (categories.json, also used by the website build). */
function default_categories(): array {
  static $list = null;
  if ($list === null) {
    $list = json_decode((string) @file_get_contents(__DIR__ . '/categories.json'), true);
    if (!is_array($list)) $list = [];
  }
  return $list;
}

/* Every category, in display order. The table is made and filled with the
   starting categories on first use, so an existing CMS needs no new setup.
   It is never empty afterwards: Companies for Sale cannot be deleted. */
function category_rows(): array {
  $sql = "SELECT * FROM categories ORDER BY CASE WHEN slug = '" . COMPANIES_KEY . "' THEN 1 ELSE 0 END, sort ASC, id ASC";
  try {
    $rows = db()->query($sql)->fetchAll();
    if ($rows) return $rows;
  } catch (PDOException $e) {
    /* no table yet */
  }
  $pdo = db();
  if (is_sqlite()) {
    $id = 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $tail = '';
  } else {
    $id = 'INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY';
    $tail = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  }
  $pdo->exec("CREATE TABLE IF NOT EXISTS categories (
    id $id,
    slug VARCHAR(80) NOT NULL UNIQUE,
    label VARCHAR(80) NOT NULL,
    image VARCHAR(500) NOT NULL DEFAULT '',
    alt VARCHAR(300) NOT NULL DEFAULT '',
    published SMALLINT NOT NULL DEFAULT 1,
    sort INT NOT NULL DEFAULT 0,
    created_at VARCHAR(20) NOT NULL,
    updated_at VARCHAR(20) NOT NULL
  )$tail");
  /* all of them or none; if another visitor's request filled it first, theirs stay */
  $pdo->beginTransaction();
  try {
    $ins = $pdo->prepare('INSERT INTO categories (slug, label, image, alt, published, sort, created_at, updated_at) VALUES (?, ?, ?, ?, 1, ?, ?, ?)');
    foreach (default_categories() as $i => $c) $ins->execute([$c['key'], $c['label'], $c['image'], $c['alt'], $i + 1, now(), now()]);
    $pdo->commit();
  } catch (PDOException $e) {
    $pdo->rollBack();
  }
  return $pdo->query($sql)->fetchAll();
}

function category_keys(): array {
  return array_column(category_rows(), 'slug');
}

/* what the website gets */
function category_public(array $r): array {
  return ['key' => $r['slug'], 'label' => $r['label'], 'image' => $r['image'], 'alt' => $r['alt']];
}

function category_out(array $r): array {
  return category_public($r) + ['id' => (int) $r['id'], 'published' => (bool) $r['published'], 'fixed' => $r['slug'] === COMPANIES_KEY];
}

/* how many products, shown or hidden, are in a category */
function category_uses(string $key): int {
  $q = db()->prepare('SELECT COUNT(*) FROM products WHERE categories LIKE ?');
  $q->execute(['%"' . $key . '"%']);
  return (int) $q->fetchColumn();
}

/* A new category's address, made from its name. Categories and products share
   /all-equipment/<address>/, and a few words mean something else in the menus. */
function category_slug(string $label): string {
  $base = substr(slugify($label), 0, 70);
  $base = trim($base, '-');
  $used = array_merge(['all', 'item', 'live', 'hidden', 'featured'], category_keys(), array_map('strval', array_keys(slug_names())), array_values(slug_names()));
  foreach (db()->query('SELECT slug FROM products')->fetchAll() as $r) $used[] = $r['slug'];
  $slug = $base;
  $n = 2;
  while (in_array($slug, $used, true)) $slug = $base . '-' . $n++;
  return $slug;
}

/* The admin's category form, checked. The picture is one of our own files. */
function category_in(array $d, ?int $exceptId = null): array {
  $clean = function ($v, int $max): string {
    return cut(trim(preg_replace('/\s+/u', ' ', strip_tags((string) $v)) ?? ''), 0, $max);
  };
  $label = $clean($d['label'] ?? '', 60);
  if ($label === '') fail('Please enter a name.');
  if (!preg_match('/[a-z0-9]/i', $label)) fail('Please use English letters or numbers in the name: the page address is made from it.');
  foreach (category_rows() as $r) {
    if ((int) $r['id'] !== $exceptId && strtolower($r['label']) === strtolower($label)) fail('There is already a category with this name.');
  }
  $image = trim((string) ($d['image'] ?? ''));
  if ($image !== '' && !preg_match(UPLOAD_IMAGE_RE, $image) && !preg_match('#^/assets/images/cat/[a-z0-9-]+\.webp$#', $image)) fail('Please upload the photo again.');
  return ['label' => $label, 'image' => $image, 'alt' => $clean($d['alt'] ?? '', 250), 'published' => empty($d['published']) ? 0 : 1];
}

function product_out(array $r): array {
  return [
    'id' => (int) $r['id'],
    'slug' => product_slug((string) $r['slug']),
    'title' => $r['title'],
    'sku' => $r['sku'],
    'price' => $r['price'],
    'was' => $r['was'],
    'sold' => (bool) $r['sold'],
    'published' => (bool) $r['published'],
    'featured' => (bool) $r['featured'],
    'categories' => json_decode($r['categories'], true) ?: [],
    'summary' => json_decode($r['summary'], true) ?: [],
    'description' => description_lines(json_decode($r['description'], true) ?: [], (string) $r['title']),
    'description_html' => (string) ($r['description_html'] ?? ''),
    'meta_title' => (string) ($r['meta_title'] ?? ''),
    'meta_description' => (string) ($r['meta_description'] ?? ''),
    'seo' => seo_out(json_decode((string) ($r['seo'] ?? ''), true)),
    'tags' => json_decode($r['tags'], true) ?: [],
    'images' => array_map('product_image', json_decode($r['images'], true) ?: []),
    'image_alts' => json_decode((string) ($r['image_alts'] ?? ''), true) ?: [],
    'specs' => specs_out(json_decode((string) ($r['specs'] ?? ''), true)),
    'sort' => (int) $r['sort'],
    'updated_at' => $r['updated_at'],
  ];
}

function slugify(string $s): string {
  $s = strtolower(trim($s));
  $s = preg_replace('/[^a-z0-9]+/', '-', $s) ?? '';
  $s = trim($s, '-');
  return $s === '' ? 'item' : substr($s, 0, 80);
}

/* The address the admin typed (or the title), made into a URL part. */
function clean_slug(string $s): string {
  return slugify(preg_replace('#^.*/(all-)?equipment/#', '', $s) ?? $s);
}

function slug_taken(string $slug, ?int $exceptId = null): bool {
  /* products and categories share /all-equipment/<address>/ */
  if (in_array($slug, category_keys(), true)) return true;
  /* the starting ones keep their address: it has a pre-built page */
  if (in_array($slug, array_column(default_categories(), 'key'), true)) return true;
  $names = slug_names();
  /* an old address forwards to its new one, so no product can use it again */
  if (isset($names[$slug])) return true;
  /* the product may still be saved under its old address */
  $old = array_search($slug, $names, true);
  $q = db()->prepare('SELECT id FROM products WHERE slug = ? OR slug = ?');
  $q->execute([$slug, $old === false ? $slug : $old]);
  foreach ($q->fetchAll() as $r) {
    if ($exceptId === null || (int) $r['id'] !== $exceptId) return true;
  }
  return false;
}

/* Columns added after the first release: added to an existing database the
   first time the admin panel is used. */
function migrate(): void {
  $pdo = db();
  $cols = [];
  if (is_sqlite()) {
    foreach ($pdo->query('PRAGMA table_info(products)')->fetchAll() as $c) $cols[] = $c['name'];
    $text = 'TEXT';
  } else {
    foreach ($pdo->query('SHOW COLUMNS FROM products')->fetchAll() as $c) $cols[] = $c['Field'];
    $text = 'MEDIUMTEXT';
  }
  $add = [
    'description_html' => "$text NULL",
    'meta_title' => "VARCHAR(255) NOT NULL DEFAULT ''",
    'meta_description' => "VARCHAR(600) NOT NULL DEFAULT ''",
    'image_alts' => "$text NULL",
    'seo' => "$text NULL",
    'specs' => "$text NULL",
  ];
  foreach ($add as $name => $type) {
    if (!in_array($name, $cols, true)) $pdo->exec("ALTER TABLE products ADD COLUMN $name $type");
  }
  fix_slickline_spelling();
}

/* The starting product list had "slickline" misspelled as "slickine":
   corrects the saved product texts. Does nothing once they are right. */
function fix_slickline_spelling(): void {
  $pdo = db();
  foreach (['title', 'summary', 'description', 'description_html', 'meta_title', 'meta_description', 'image_alts', 'seo', 'specs', 'tags'] as $col) {
    $pdo->exec("UPDATE products
      SET $col = REPLACE(REPLACE(REPLACE($col, 'slickine', 'slickline'), 'Slickine', 'Slickline'), 'SLICKINE', 'SLICKLINE')
      WHERE $col LIKE '%slickine%'");
  }
}

function unique_slug(string $base, ?int $exceptId = null): string {
  $slug = $base;
  $n = 2;
  while (slug_taken($slug, $exceptId)) $slug = $base . '-' . $n++;
  return $slug;
}

/* Extra SEO settings of a product. Only used on the website when "enabled"
   (the admin ticked "Set SEO for this product"). */
function seo_out($s): array {
  $s = is_array($s) ? $s : [];
  return [
    'enabled' => !empty($s['enabled']),
    'focus_keyword' => (string) ($s['focus_keyword'] ?? ''),
    'canonical' => (string) ($s['canonical'] ?? ''),
    'og_title' => (string) ($s['og_title'] ?? ''),
    'og_description' => (string) ($s['og_description'] ?? ''),
    'og_image' => product_image((string) ($s['og_image'] ?? '')),
  ];
}

function seo_in($s, array $images): string {
  $s = is_array($s) ? $s : [];
  $canonical = trim((string) ($s['canonical'] ?? ''));
  if (!preg_match('#^https?://#i', $canonical)) $canonical = '';
  $og = product_image(trim((string) ($s['og_image'] ?? '')));
  if (!in_array($og, $images, true)) $og = '';
  return json_encode([
    'enabled' => !empty($s['enabled']),
    'focus_keyword' => cut(trim((string) ($s['focus_keyword'] ?? '')), 0, 100),
    'canonical' => cut($canonical, 0, 500),
    'og_title' => cut(trim((string) ($s['og_title'] ?? '')), 0, 200),
    'og_description' => cut(trim((string) ($s['og_description'] ?? '')), 0, 500),
    'og_image' => $og,
  ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}

/* Technical specs typed in the admin panel: rows of a name and a value, in
   order. Rows without both are dropped. */
function specs_out($rows): array {
  $out = [];
  if (!is_array($rows)) $rows = [];
  foreach ($rows as $row) {
    if (!is_array($row)) continue;
    $label = cut(trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($row['label'] ?? ''))) ?? ''), 0, 60);
    $value = cut(trim(preg_replace('/\s+/u', ' ', strip_tags((string) ($row['value'] ?? ''))) ?? ''), 0, 300);
    if ($label !== '' && $value !== '') $out[] = ['label' => $label, 'value' => $value];
    if (count($out) >= 60) break;
  }
  return $out;
}

/* Rich-text description from the admin editor: only simple formatting is
   kept (paragraphs, headings, bold/italic/underline, lists, quotes and
   links); every other tag and every attribute except a safe link is dropped,
   and loose < > in the text are escaped. */
function clean_html(string $html): string {
  $html = cut($html, 0, 100000);
  $html = preg_replace('#<(script|style|iframe|object|embed|template|svg|math)\b.*?</\1\s*>#is', '', $html) ?? '';
  $html = preg_replace('#<!--.*?-->#s', '', $html) ?? '';
  $allowed = ['p', 'br', 'strong', 'b', 'em', 'i', 'u', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote', 'a'];
  $parts = preg_split('#(<[^>]*>)#', $html, -1, PREG_SPLIT_DELIM_CAPTURE) ?: [];
  $out = '';
  foreach ($parts as $part) {
    if ($part === '') continue;
    if ($part[0] !== '<') {
      $out .= str_replace(['<', '>'], ['&lt;', '&gt;'], $part);
      continue;
    }
    /* "< b >" with a space is text to a browser, not a tag */
    if (!preg_match('#^<(/?)([a-z][a-z0-9]*)\b([^>]*)>$#i', $part, $m)) {
      if (!preg_match('#^<[/!?a-z]#i', $part)) $out .= str_replace(['<', '>'], ['&lt;', '&gt;'], $part);
      continue;
    }
    $close = $m[1] === '/';
    $tag = strtolower($m[2]);
    if ($tag === 'b') $tag = 'strong';
    if ($tag === 'i') $tag = 'em';
    if (!in_array($tag, $allowed, true)) continue;
    if ($close) {
      if ($tag !== 'br') $out .= "</$tag>";
      continue;
    }
    if ($tag === 'a') {
      $href = '';
      if (preg_match('#href\s*=\s*("([^"]*)"|\x27([^\x27]*)\x27|([^\s>]+))#i', $m[3], $h)) {
        $href = html_entity_decode($h[2] !== '' ? $h[2] : ($h[3] ?? '') . ($h[4] ?? ''), ENT_QUOTES | ENT_HTML5);
      }
      $href = trim($href);
      if (!preg_match('#^(https?://|mailto:|tel:|/)#i', $href)) $href = '';
      /* the admin chooses "same tab" or "new tab" for each link */
      $newTab = (bool) preg_match('#\btarget\s*=\s*["\x27]?_blank\b#i', $m[3]);
      $out .= $href === '' ? '<a>' : '<a href="' . htmlspecialchars($href, ENT_QUOTES) . '"' . ($newTab ? ' target="_blank" rel="noopener noreferrer"' : '') . '>';
      continue;
    }
    $out .= $tag === 'br' ? '<br>' : "<$tag>";
  }
  /* an editor that was cleared leaves an empty paragraph behind */
  return trim(preg_replace('#^(\s|<p>\s*(<br>)?\s*</p>|<br>)+$#', '', $out) ?? '');
}

/* Validates the admin's form and returns the columns to save. */
function product_in(array $d): array {
  $title = trim((string) ($d['title'] ?? ''));
  if ($title === '') fail('Title is required.');
  $cats = array_values(array_intersect(category_keys(), (array) ($d['categories'] ?? [])));
  /* photos and their alt texts stay paired */
  $images = [];
  $alts = [];
  $sentAlts = array_values((array) ($d['image_alts'] ?? []));
  foreach (array_values((array) ($d['images'] ?? [])) as $i => $url) {
    $url = trim((string) $url);
    $url = product_image($url);
    if ($url === '') continue;
    $images[] = $url;
    $alts[] = cut(trim((string) ($sentAlts[$i] ?? '')), 0, 250);
  }
  return [
    'title' => cut($title, 0, 250),
    'sku' => cut(trim((string) ($d['sku'] ?? '')), 0, 100),
    'price' => cut(trim((string) ($d['price'] ?? '')), 0, 100),
    'was' => cut(trim((string) ($d['was'] ?? '')), 0, 100),
    'sold' => empty($d['sold']) ? 0 : 1,
    'published' => empty($d['published']) ? 0 : 1,
    'featured' => empty($d['featured']) ? 0 : 1,
    'categories' => json_encode($cats),
    'summary' => json_encode(list_of($d['summary'] ?? []), JSON_UNESCAPED_UNICODE),
    'description' => json_encode(list_of($d['description'] ?? []), JSON_UNESCAPED_UNICODE),
    'description_html' => clean_html((string) ($d['description_html'] ?? '')),
    'meta_title' => cut(trim((string) ($d['meta_title'] ?? '')), 0, 200),
    'meta_description' => cut(trim((string) ($d['meta_description'] ?? '')), 0, 500),
    'seo' => seo_in($d['seo'] ?? [], $images),
    'tags' => json_encode(list_of($d['tags'] ?? []), JSON_UNESCAPED_UNICODE),
    'images' => json_encode($images, JSON_UNESCAPED_SLASHES),
    'image_alts' => json_encode($alts, JSON_UNESCAPED_UNICODE),
    'specs' => json_encode(specs_out($d['specs'] ?? []), JSON_UNESCAPED_UNICODE),
  ];
}

/* ---------- admin session ---------- */

function start_session(): void {
  if (session_status() === PHP_SESSION_ACTIVE) return;
  $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
  session_name('qcms');
  session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Strict']);
  session_start();
}

function csrf_token(): string {
  start_session();
  if (empty($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
  return $_SESSION['csrf'];
}

/* Every admin endpoint calls this: a logged-in admin, and for changes a
   matching X-CSRF header. */
function require_admin(): array {
  start_session();
  if (empty($_SESSION['admin_id'])) fail('Please log in.', 401);
  if (time() - ($_SESSION['seen'] ?? 0) > 8 * 3600) {
    session_destroy();
    fail('Your session expired. Please log in again.', 401);
  }
  $_SESSION['seen'] = time();
  if (method() !== 'GET') {
    $sent = $_SERVER['HTTP_X_CSRF'] ?? '';
    if (!is_string($sent) || !hash_equals(csrf_token(), $sent)) fail('Security check failed. Reload the page.', 403);
  }
  return ['id' => (int) $_SESSION['admin_id'], 'username' => $_SESSION['admin_name'] ?? ''];
}

function client_ip(): string {
  return substr((string) ($_SERVER['REMOTE_ADDR'] ?? ''), 0, 64);
}

/* ---------- gallery (photos and videos for the gallery page) ---------- */

/* The gallery table: made on first use, so an existing CMS needs no new setup. */
function gallery_setup(): void {
  static $done = false;
  if ($done) return;
  $pdo = db();
  if (is_sqlite()) {
    $id = 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $text = 'TEXT';
    $tail = '';
  } else {
    $id = 'INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY';
    $text = 'MEDIUMTEXT';
    $tail = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  }
  $pdo->exec("CREATE TABLE IF NOT EXISTS gallery (
    id $id,
    kind VARCHAR(10) NOT NULL,
    src VARCHAR(500) NOT NULL,
    poster VARCHAR(500) NOT NULL DEFAULT '',
    title VARCHAR(255) NOT NULL DEFAULT '',
    caption $text NULL,
    alt VARCHAR(300) NOT NULL DEFAULT '',
    published SMALLINT NOT NULL DEFAULT 1,
    sort INT NOT NULL DEFAULT 0,
    created_at VARCHAR(20) NOT NULL,
    updated_at VARCHAR(20) NOT NULL
  )$tail");
  $done = true;
}

/* ---------- messages from the contact form ---------- */

/* Made on first use, like the gallery table. "visitor" is a hash of the IP
   address, only used to limit how many requests one visitor can send. */
function messages_setup(): void {
  static $done = false;
  if ($done) return;
  if (is_sqlite()) {
    $id = 'INTEGER PRIMARY KEY AUTOINCREMENT';
    $tail = '';
  } else {
    $id = 'INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY';
    $tail = ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  }
  db()->exec("CREATE TABLE IF NOT EXISTS messages (
    id $id,
    intent VARCHAR(80) NOT NULL DEFAULT '',
    category VARCHAR(80) NOT NULL DEFAULT '',
    details TEXT NOT NULL,
    name VARCHAR(120) NOT NULL,
    company VARCHAR(160) NOT NULL DEFAULT '',
    email VARCHAR(190) NOT NULL,
    phone VARCHAR(60) NOT NULL DEFAULT '',
    visitor VARCHAR(64) NOT NULL DEFAULT '',
    seen SMALLINT NOT NULL DEFAULT 0,
    mailed SMALLINT NOT NULL DEFAULT 0,
    created_at VARCHAR(20) NOT NULL
  )$tail");
  $done = true;
}

const UPLOAD_IMAGE_RE = '#^/uploads/\d{4}/\d{2}/[a-z0-9-]+\.(jpe?g|png|webp|gif)$#i';
const UPLOAD_VIDEO_RE = '#^/uploads/\d{4}/\d{2}/[a-z0-9-]+\.(mp4|webm)$#i';

/* The 11-character id of a YouTube link (watch, youtu.be, shorts, embed), or ''. */
function youtube_id(string $url): string {
  $url = trim($url);
  if (preg_match('#^https?://(?:www\.|m\.)?youtube(?:-nocookie)?\.com/(?:watch\?(?:[^\s\#]*&)?v=|shorts/|embed/|live/)([A-Za-z0-9_-]{11})#', $url, $m)) return $m[1];
  if (preg_match('#^https?://youtu\.be/([A-Za-z0-9_-]{11})#', $url, $m)) return $m[1];
  return '';
}

function gallery_out(array $r): array {
  $yt = $r['kind'] === 'video' ? youtube_id((string) $r['src']) : '';
  return [
    'id' => (int) $r['id'],
    'kind' => $r['kind'],
    'src' => $r['src'],
    'youtube' => $yt,
    'poster' => $r['poster'],
    'title' => $r['title'],
    'caption' => (string) ($r['caption'] ?? ''),
    'alt' => $r['alt'],
    'published' => (bool) $r['published'],
    'sort' => (int) $r['sort'],
    'updated_at' => $r['updated_at'],
  ];
}

/* One gallery item from the admin panel, checked: only our own uploads or a
   YouTube link can be stored, so the gallery can never point anywhere else. */
function gallery_in(array $d): array {
  $kind = ($d['kind'] ?? '') === 'video' ? 'video' : 'image';
  $src = trim((string) ($d['src'] ?? ''));
  if ($kind === 'image') {
    if (!preg_match(UPLOAD_IMAGE_RE, $src)) fail('Please upload the photo again.');
  } else {
    $yt = youtube_id($src);
    if ($yt !== '') $src = 'https://www.youtube.com/watch?v=' . $yt;
    elseif (!preg_match(UPLOAD_VIDEO_RE, $src)) fail('Upload an MP4 or WebM video, or paste a YouTube link.');
  }
  $poster = trim((string) ($d['poster'] ?? ''));
  if ($poster !== '' && ($kind !== 'video' || !preg_match(UPLOAD_IMAGE_RE, $poster))) $poster = '';
  $clean = function ($v, int $max): string {
    return cut(trim(preg_replace('/\s+/u', ' ', strip_tags((string) $v)) ?? ''), 0, $max);
  };
  $caption = trim(strip_tags((string) ($d['caption'] ?? '')));
  return [
    'kind' => $kind,
    'src' => $src,
    'poster' => $poster,
    'title' => $clean($d['title'] ?? '', 255),
    'caption' => cut($caption, 0, 2000),
    'alt' => $clean($d['alt'] ?? '', 300),
    'published' => empty($d['published']) ? 0 : 1,
  ];
}
