<?php
/* Admin: categories.
   GET              → every category, shown or hidden, in order
   POST             → add a category
   PUT    ?id=N     → save changes (the page address never changes)
   DELETE ?id=N     → delete a category that has no products
   POST   ?action=order  {ids: [..]} → save the display order */

require dirname(__DIR__) . '/_lib.php';

require_admin();
$pdo = db();
category_rows();
$id = isset($_GET['id']) ? (int) $_GET['id'] : null;

function category(int $id): array {
  $q = db()->prepare('SELECT * FROM categories WHERE id = ?');
  $q->execute([$id]);
  $r = $q->fetch();
  if (!$r) fail('Category not found.', 404);
  return category_out($r);
}

switch (method()) {
  case 'GET':
    reply(['categories' => array_map('category_out', category_rows())]);

  case 'POST':
    $d = body();
    if (($_GET['action'] ?? '') === 'order') {
      $ids = array_map('intval', (array) ($d['ids'] ?? []));
      $u = $pdo->prepare('UPDATE categories SET sort = ? WHERE id = ?');
      $pdo->beginTransaction();
      foreach ($ids as $i => $cid) $u->execute([$i + 1, $cid]);
      $pdo->commit();
      reply(['ok' => true]);
    }
    $c = category_in($d);
    $c['slug'] = category_slug($c['label']);
    /* new categories go to the end (Companies for Sale stays after them) */
    $c['sort'] = (int) $pdo->query('SELECT COALESCE(MAX(sort), 0) FROM categories')->fetchColumn() + 1;
    $c['created_at'] = $c['updated_at'] = now();
    $cols = array_keys($c);
    $q = $pdo->prepare('INSERT INTO categories (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')');
    $q->execute(array_values($c));
    reply(['category' => category((int) $pdo->lastInsertId())], 201);

  case 'PUT':
    if (!$id) fail('Missing category id.');
    category($id);
    $c = category_in(body(), $id);
    $c['updated_at'] = now();
    $set = implode(', ', array_map(function ($k) { return "$k = ?"; }, array_keys($c)));
    $values = array_values($c);
    $values[] = $id;
    $pdo->prepare("UPDATE categories SET $set WHERE id = ?")->execute($values);
    reply(['category' => category($id)]);

  case 'DELETE':
    if (!$id) fail('Missing category id.');
    $c = category($id);
    if ($c['fixed']) fail('This category cannot be deleted. You can hide it instead.', 409);
    $n = category_uses($c['key']);
    if ($n > 0) fail($n === 1 ? 'One product is in this category. Move it to another category first.' : "$n products are in this category. Move them to another category first.", 409);
    $pdo->prepare('DELETE FROM categories WHERE id = ?')->execute([$id]);
    reply(['ok' => true]);

  default:
    fail('Method not allowed.', 405);
}
