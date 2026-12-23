<?php
/* Admin: requests sent with the contact form.
   GET              → the newest 500, and how many are unread
   PUT    ?id=N     → {seen: true|false}
   DELETE ?id=N     → delete a message */

require dirname(__DIR__) . '/_lib.php';

require_admin();
$pdo = db();
messages_setup();
$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;

switch (method()) {
  case 'GET':
    $rows = $pdo->query('SELECT * FROM messages ORDER BY id DESC LIMIT 500')->fetchAll();
    $items = [];
    foreach ($rows as $r) {
      $items[] = [
        'id' => (int) $r['id'],
        'intent' => $r['intent'],
        'category' => $r['category'],
        'details' => (string) $r['details'],
        'name' => $r['name'],
        'company' => $r['company'],
        'email' => $r['email'],
        'phone' => $r['phone'],
        'seen' => (bool) $r['seen'],
        'mailed' => (bool) $r['mailed'],
        'created_at' => $r['created_at'],
      ];
    }
    reply(['items' => $items]);

  case 'PUT':
    if (!$id) fail('Missing message id.');
    $d = body();
    $pdo->prepare('UPDATE messages SET seen = ? WHERE id = ?')->execute([empty($d['seen']) ? 0 : 1, $id]);
    reply(['ok' => true]);

  case 'DELETE':
    if (!$id) fail('Missing message id.');
    $pdo->prepare('DELETE FROM messages WHERE id = ?')->execute([$id]);
    reply(['ok' => true]);

  default:
    fail('Method not allowed.', 405);
}
