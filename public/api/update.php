<?php
/* A one-time product update. It takes no input, runs once and never again, so
   changes made later in the admin are kept. The old values are saved in the
   data_updates table. A new update replaces the old one here, with a new name.

   This one: the sandline on the two swab rigs is 9/16", not 15/32". */

require __DIR__ . '/_lib.php';

const UPDATE_NAME = '2026-12-25-swab-rig-sandline';

/* the row of a product, saved under its new address or its old one */
function row_of(string $slug): ?array {
  $old = array_search($slug, slug_names(), true);
  $q = db()->prepare('SELECT * FROM products WHERE slug = ? OR slug = ?');
  $q->execute([$slug, $old === false ? $slug : $old]);
  $r = $q->fetch();
  return $r ? $r : null;
}

function save_row(int $id, array $values): void {
  $values['updated_at'] = now();
  $set = implode(', ', array_map(function ($c) { return "$c = ?"; }, array_keys($values)));
  $all = array_values($values);
  $all[] = $id;
  db()->prepare("UPDATE products SET $set WHERE id = ?")->execute($all);
}

function to_json(array $v): string {
  return (string) json_encode($v, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
}

header('Cache-Control: no-store');
$pdo = db();
try {
  migrate();
  $text = is_sqlite() ? 'TEXT' : 'MEDIUMTEXT';
  $tail = is_sqlite() ? '' : ' ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci';
  $pdo->exec("CREATE TABLE IF NOT EXISTS data_updates (
    name VARCHAR(80) NOT NULL PRIMARY KEY,
    backup $text NOT NULL,
    applied_at VARCHAR(20) NOT NULL
  )$tail");
  $q = $pdo->prepare('SELECT COUNT(*) FROM data_updates WHERE name = ?');
  $q->execute([UPDATE_NAME]);
  if ((int) $q->fetchColumn() > 0) reply(['ok' => true, 'applied' => false]);

  $pdo->beginTransaction();
  $backup = [];
  foreach (['swab-rig-2014-kenworth-t800', 'swab-rig-2015-kenworth-t800'] as $slug) {
    $r = row_of($slug);
    if (!$r) continue;
    $new = [];
    foreach (['summary', 'description', 'description_html', 'specs', 'meta_title', 'meta_description'] as $c) {
      /* JSON columns may hold the slash as \/ */
      $v = str_replace(['15/32', '15\\/32'], ['9/16', '9\\/16'], (string) ($r[$c] ?? ''));
      if ($v !== (string) ($r[$c] ?? '')) $new[$c] = $v;
    }
    if (!$new) continue;
    $backup[] = $r;
    save_row((int) $r['id'], $new);
  }

  $pdo->prepare('INSERT INTO data_updates (name, backup, applied_at) VALUES (?, ?, ?)')
    ->execute([UPDATE_NAME, to_json($backup), now()]);
  $pdo->commit();
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  fail('The update could not be saved. Nothing was changed.', 500);
}
reply(['ok' => true, 'applied' => true, 'products' => count($backup)]);
