<?php
/* Admin: change your own password  {current, password} */

require dirname(__DIR__) . '/_lib.php';

$me = require_admin();
if (method() !== 'POST') fail('Method not allowed.', 405);

$d = body();
$current = (string) ($d['current'] ?? '');
$new = (string) ($d['password'] ?? '');
if (strlen($new) < 10) fail('The new password must be at least 10 characters.');

$q = db()->prepare('SELECT password_hash FROM admins WHERE id = ?');
$q->execute([$me['id']]);
$hash = $q->fetchColumn();
if (!$hash || !password_verify($current, $hash)) fail('The current password is wrong.', 403);

db()->prepare('UPDATE admins SET password_hash = ? WHERE id = ?')->execute([password_hash($new, PASSWORD_DEFAULT), $me['id']]);
reply(['ok' => true]);
