<?php
/* Admin: gallery photos and videos.
   GET              → every item, shown or hidden
   POST             → add an item
   PUT    ?id=N     → save changes to an item
   DELETE ?id=N     → delete an item
   POST   ?action=order  {ids: [..]} → save the display order */

require dirname(__DIR__) . '/_lib.php';

require_admin();
$pdo = db();
gallery_setup();
$id = isset($_GET['id']) ? (int) $_GET['id'] : null;

function item(int $id): array {
  $q = db()->prepare('SELECT * FROM gallery WHERE id = ?');
  $q->execute([$id]);
  $r = $q->fetch();
  if (!$r) fail('Gallery item not found.', 404);
  return gallery_out($r);
}

switch (method()) {
  case 'GET':
    $rows = $pdo->query('SELECT * FROM gallery ORDER BY sort ASC, id ASC')->fetchAll();
    reply(['items' => array_map('gallery_out', $rows)]);

  case 'POST':
    $d = body();
    if (($_GET['action'] ?? '') === 'order') {
      $ids = array_map('intval', (array) ($d['ids'] ?? []));
      $u = $pdo->prepare('UPDATE gallery SET sort = ? WHERE id = ?');
      $pdo->beginTransaction();
      foreach ($ids as $i => $gid) $u->execute([$i + 1, $gid]);
      $pdo->commit();
      reply(['ok' => true]);
    }
    $g = gallery_in($d);
    /* new items go to the top */
    $g['sort'] = (int) $pdo->query('SELECT COALESCE(MIN(sort), 1) FROM gallery')->fetchColumn() - 1;
    $g['created_at'] = $g['updated_at'] = now();
    $cols = array_keys($g);
    $q = $pdo->prepare('INSERT INTO gallery (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')');
    $q->execute(array_values($g));
    reply(['item' => item((int) $pdo->lastInsertId())], 201);

  case 'PUT':
    if (!$id) fail('Missing item id.');
    item($id);
    $g = gallery_in(body());
    $g['updated_at'] = now();
    $set = implode(', ', array_map(function ($c) { return "$c = ?"; }, array_keys($g)));
    $values = array_values($g);
    $values[] = $id;
    $pdo->prepare("UPDATE gallery SET $set WHERE id = ?")->execute($values);
    reply(['item' => item($id)]);

  case 'DELETE':
    if (!$id) fail('Missing item id.');
    item($id);
    $pdo->prepare('DELETE FROM gallery WHERE id = ?')->execute([$id]);
    reply(['ok' => true]);

  default:
    fail('Method not allowed.', 405);
}
