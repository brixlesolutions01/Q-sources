<?php
/* One-time setup: creates the tables, loads the starting products
   (seed.json) and the first admin account. Once an admin exists this page
   does nothing, so it is safe to leave on the server. */

require __DIR__ . '/_lib.php';

function create_tables(): void {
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
  $pdo->exec("CREATE TABLE IF NOT EXISTS products (
    id $id,
    slug VARCHAR(120) NOT NULL UNIQUE,
    title VARCHAR(255) NOT NULL,
    sku VARCHAR(100) NOT NULL DEFAULT '',
    price VARCHAR(100) NOT NULL DEFAULT '',
    was VARCHAR(100) NOT NULL DEFAULT '',
    sold SMALLINT NOT NULL DEFAULT 0,
    published SMALLINT NOT NULL DEFAULT 1,
    featured SMALLINT NOT NULL DEFAULT 0,
    categories $text NOT NULL,
    summary $text NOT NULL,
    description $text NOT NULL,
    tags $text NOT NULL,
    images $text NOT NULL,
    sort INT NOT NULL DEFAULT 0,
    created_at VARCHAR(20) NOT NULL,
    updated_at VARCHAR(20) NOT NULL
  )$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS admins (
    id $id,
    username VARCHAR(60) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at VARCHAR(20) NOT NULL
  )$tail");
  $pdo->exec("CREATE TABLE IF NOT EXISTS login_attempts (
    id $id,
    ip VARCHAR(64) NOT NULL,
    at INT NOT NULL
  )$tail");
}

function admin_exists(): bool {
  try {
    return (int) db()->query('SELECT COUNT(*) FROM admins')->fetchColumn() > 0;
  } catch (Throwable $e) {
    return false;
  }
}

function load_seed(): int {
  $pdo = db();
  if ((int) $pdo->query('SELECT COUNT(*) FROM products')->fetchColumn() > 0) return 0;
  $seed = json_decode((string) file_get_contents(__DIR__ . '/seed.json'), true);
  $ins = $pdo->prepare('INSERT INTO products (slug, title, sku, price, was, sold, published, featured, categories, summary, description, tags, images, sort, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
  $n = 0;
  foreach ($seed['products'] ?? [] as $p) {
    $t = now();
    $ins->execute([
      $p['slug'], $p['title'], $p['sku'], $p['price'], $p['was'],
      $p['sold'] ? 1 : 0, $p['published'] ? 1 : 0, $p['featured'] ? 1 : 0,
      json_encode($p['categories']), json_encode($p['summary'], JSON_UNESCAPED_UNICODE),
      json_encode($p['description'], JSON_UNESCAPED_UNICODE), json_encode($p['tags'], JSON_UNESCAPED_UNICODE),
      json_encode($p['images'], JSON_UNESCAPED_SLASHES), (int) $p['sort'], $t, $t,
    ]);
    $n++;
  }
  return $n;
}

$message = '';
$done = false;

if (method() === 'POST' && !admin_exists()) {
  $user = trim((string) ($_POST['username'] ?? ''));
  $pass = (string) ($_POST['password'] ?? '');
  $pass2 = (string) ($_POST['password2'] ?? '');
  if (!preg_match('/^[A-Za-z0-9_.@-]{3,60}$/', $user)) {
    $message = 'Email or username: 3–60 letters, numbers or _ . @ -';
  } elseif (strlen($pass) < 10) {
    $message = 'Password must be at least 10 characters.';
  } elseif ($pass !== $pass2) {
    $message = 'The two passwords do not match.';
  } else {
    create_tables();
    migrate();
    gallery_setup();
    $n = load_seed();
    $q = db()->prepare('INSERT INTO admins (username, password_hash, created_at) VALUES (?, ?, ?)');
    $q->execute([$user, password_hash($pass, PASSWORD_DEFAULT), now()]);
    $done = true;
    $message = "Setup complete: $n products loaded and the admin account was created.";
  }
}

$installed = admin_exists();
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
?><!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex, nofollow">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>CMS setup</title>
<style>
  body{font-family:system-ui,sans-serif;max-width:440px;margin:60px auto;padding:0 20px;line-height:1.5}
  label{display:block;margin-top:14px;font-weight:600}
  input{width:100%;padding:10px;font-size:1rem;box-sizing:border-box}
  button{margin-top:20px;padding:12px 20px;font-size:1rem;font-weight:700;cursor:pointer}
  .msg{padding:10px 12px;border:1px solid;margin-top:16px}
</style>
</head>
<body>
<h1>CMS setup</h1>
<?php if ($message !== ''): ?><p class="msg"><?= htmlspecialchars($message) ?></p><?php endif; ?>
<?php if ($installed): ?>
  <p>The CMS is set up. <a href="/admin/">Open the admin panel</a>.</p>
<?php else: ?>
  <p>Create the admin account. The starting products are loaded at the same time.</p>
  <form method="post" autocomplete="off">
    <label for="u">Admin email (or a username)</label>
    <input id="u" name="username" required minlength="3" maxlength="60" value="<?= htmlspecialchars((string) ($_POST['username'] ?? '')) ?>">
    <label for="p">Password (at least 10 characters)</label>
    <input id="p" name="password" type="password" required minlength="10" autocomplete="new-password">
    <label for="p2">Password again</label>
    <input id="p2" name="password2" type="password" required minlength="10" autocomplete="new-password">
    <button type="submit">Set up the CMS</button>
  </form>
<?php endif; ?>
</body>
</html>
