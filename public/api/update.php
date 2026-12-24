<?php
/* A one-time product update. It takes no input, runs once and never again, so
   changes made later in the admin are kept. The old values are saved in the
   data_updates table. A new update replaces the old one here, with a new name.

   This one: the "2" in "2 Warrior 7 System Panels" is the quantity, not part
   of the name. */

require __DIR__ . '/_lib.php';

const UPDATE_NAME = '2026-12-24-warrior-quantity';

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
  $r = row_of('warrior-7-system-panels');
  if ($r && trim((string) $r['title']) === '2 Warrior 7 System Panels') {
    $backup[] = $r;
    $specs = specs_out(json_decode((string) ($r['specs'] ?? ''), true));
    $has = array_filter($specs, function ($x) { return preg_match('/^(quantity|qty)\.?$/i', $x['label']); });
    if (!$has) $specs[] = ['label' => 'Quantity', 'value' => '2'];
    save_row((int) $r['id'], ['title' => 'Warrior 7 System Panels', 'specs' => to_json($specs)]);
  }

  $pdo->prepare('INSERT INTO data_updates (name, backup, applied_at) VALUES (?, ?, ?)')
    ->execute([UPDATE_NAME, to_json($backup), now()]);
  $pdo->commit();
} catch (Throwable $e) {
  if ($pdo->inTransaction()) $pdo->rollBack();
  fail('The update could not be saved. Nothing was changed.', 500);
}
reply(['ok' => true, 'applied' => true, 'products' => count($backup)]);
