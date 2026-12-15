<?php
/* Admin login.
   GET    → who is logged in (and the CSRF token for changes)
   POST   → log in   {username, password}
   DELETE → log out */

require dirname(__DIR__) . '/_lib.php';

start_session();

if (method() === 'GET') {
  if (empty($_SESSION['admin_id'])) reply(['admin' => null]);
  reply(['admin' => ['username' => $_SESSION['admin_name']], 'csrf' => csrf_token()]);
}

if (method() === 'DELETE') {
  $_SESSION = [];
  session_destroy();
  reply(['ok' => true]);
}

if (method() !== 'POST') fail('Method not allowed.', 405);

/* at most 8 failed logins per IP, and 40 in all, in 15 minutes */
$pdo = db();
$ip = client_ip();
$since = time() - 900;
$pdo->prepare('DELETE FROM login_attempts WHERE at < ?')->execute([$since]);
$q = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE ip = ? AND at >= ?');
$q->execute([$ip, $since]);
if ((int) $q->fetchColumn() >= 8) fail('Too many failed logins. Try again in 15 minutes.', 429);
$q = $pdo->prepare('SELECT COUNT(*) FROM login_attempts WHERE at >= ?');
$q->execute([$since]);
if ((int) $q->fetchColumn() >= 40) fail('Too many failed logins. Try again in 15 minutes.', 429);

$d = body();
$user = trim((string) ($d['username'] ?? ''));
$pass = (string) ($d['password'] ?? '');

$q = $pdo->prepare('SELECT * FROM admins WHERE username = ?');
$q->execute([$user]);
$admin = $q->fetch();

if (!$admin || !password_verify($pass, $admin['password_hash'])) {
  $pdo->prepare('INSERT INTO login_attempts (ip, at) VALUES (?, ?)')->execute([$ip, time()]);
  usleep(400000);
  fail('Wrong username or password.', 401);
}

if (password_needs_rehash($admin['password_hash'], PASSWORD_DEFAULT)) {
  $pdo->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($pass, PASSWORD_DEFAULT), $admin['id']]);
}

session_regenerate_id(true);
$_SESSION['admin_id'] = (int) $admin['id'];
$_SESSION['admin_name'] = $admin['username'];
$_SESSION['seen'] = time();
unset($_SESSION['csrf']);

reply(['admin' => ['username' => $admin['username']], 'csrf' => csrf_token()]);
