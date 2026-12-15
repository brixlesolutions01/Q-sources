<?php
/* Admin: products.
   GET              → every product, published or not
   POST             → add a product
   PUT    ?id=N     → save changes to a product
   DELETE ?id=N     → delete a product
   POST   ?action=order  {ids: [..]} → save the display order */

require dirname(__DIR__) . '/_lib.php';

require_admin();
$pdo = db();
migrate();
$id = isset($_GET['id']) ? (int) $_GET['id'] : null;

function one(int $id): array {
  $q = db()->prepare('SELECT * FROM products WHERE id = ?');
  $q->execute([$id]);
  $r = $q->fetch();
  if (!$r) fail('Product not found.', 404);
  return product_out($r);
}

switch (method()) {
  case 'GET':
    $rows = $pdo->query('SELECT * FROM products ORDER BY sort ASC, id ASC')->fetchAll();
    reply(['products' => array_map('product_out', $rows)]);

  case 'POST':
    $d = body();
    if (($_GET['action'] ?? '') === 'order') {
      $ids = array_map('intval', (array) ($d['ids'] ?? []));
      $u = $pdo->prepare('UPDATE products SET sort = ? WHERE id = ?');
      $pdo->beginTransaction();
      foreach ($ids as $i => $pid) $u->execute([$i + 1, $pid]);
      $pdo->commit();
      reply(['ok' => true]);
    }
    $p = product_in($d);
    $wanted = trim((string) ($d['slug'] ?? ''));
    if ($wanted !== '') {
      $p['slug'] = clean_slug($wanted);
      if (slug_taken($p['slug'])) fail('This URL is already used by another product. Please choose another.');
    } else {
      $p['slug'] = unique_slug(slugify($p['title']));
    }
    /* new products go to the top of the list */
    $p['sort'] = (int) $pdo->query('SELECT COALESCE(MIN(sort), 1) FROM products')->fetchColumn() - 1;
    $p['created_at'] = $p['updated_at'] = now();
    $cols = array_keys($p);
    $q = $pdo->prepare('INSERT INTO products (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')');
    $q->execute(array_values($p));
    reply(['product' => one((int) $pdo->lastInsertId())], 201);

  case 'PUT':
    if (!$id) fail('Missing product id.');
    one($id);
    $d = body();
    $p = product_in($d);
    if (isset($d['slug']) && trim((string) $d['slug']) !== '') {
      $p['slug'] = clean_slug((string) $d['slug']);
      if (slug_taken($p['slug'], $id)) fail('This URL is already used by another product. Please choose another.');
    }
    $p['updated_at'] = now();
    $set = implode(', ', array_map(function ($c) { return "$c = ?"; }, array_keys($p)));
    $q = $pdo->prepare("UPDATE products SET $set WHERE id = ?");
    $values = array_values($p);
    $values[] = $id;
    $q->execute($values);
    reply(['product' => one($id)]);

  case 'DELETE':
    if (!$id) fail('Missing product id.');
    one($id);
    $pdo->prepare('DELETE FROM products WHERE id = ?')->execute([$id]);
    reply(['ok' => true]);

  default:
    fail('Method not allowed.', 405);
}
