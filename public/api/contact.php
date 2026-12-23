<?php
/* The contact form.
   POST {intent, category, details, name, company, email, phone, website}
   Every request is saved first (the admin's Messages list), then emailed to
   "contact_to" in config.php. "website" is hidden on the page: only bots fill it. */

require __DIR__ . '/_lib.php';

if (method() !== 'POST') fail('Method not allowed.', 405);
$d = body();

function field(array $d, string $key, int $max, bool $lines = false): string {
  $v = isset($d[$key]) && is_string($d[$key]) ? $d[$key] : '';
  if (!preg_match('//u', $v)) $v = '';
  /* no control characters; only the details box may have new lines */
  $v = str_replace("\r\n", "\n", $v);
  $v = preg_replace($lines ? '/[^\P{Cc}\n\t]/u' : '/\p{Cc}+/u', $lines ? '' : ' ', $v);
  /* cut by whole characters, also on a host without mbstring */
  return preg_match('/^.{0,' . $max . '}/us', trim((string) $v), $part) ? trim($part[0]) : '';
}

if (field($d, 'website', 200) !== '') reply(['ok' => true]);

$m = [
  'intent' => field($d, 'intent', 80),
  'category' => field($d, 'category', 80),
  'details' => field($d, 'details', 4000, true),
  'name' => field($d, 'name', 120),
  'company' => field($d, 'company', 160),
  'email' => field($d, 'email', 190),
  'phone' => field($d, 'phone', 60),
];
if ($m['name'] === '') fail('Please enter your name.', 422);
if (!filter_var($m['email'], FILTER_VALIDATE_EMAIL)) fail('Please enter a valid email address.', 422);
if ($m['details'] === '') fail('Please tell us about the equipment or part.', 422);

$pdo = db();
messages_setup();

/* at most 5 requests an hour from one visitor, and 60 in all */
$visitor = hash('sha256', client_ip());
$since = gmdate('Y-m-d H:i:s', time() - 3600);
$q = $pdo->prepare('SELECT COUNT(*) FROM messages WHERE visitor = ? AND created_at >= ?');
$q->execute([$visitor, $since]);
$mine = (int) $q->fetchColumn();
$q = $pdo->prepare('SELECT COUNT(*) FROM messages WHERE created_at >= ?');
$q->execute([$since]);
if ($mine >= 5 || (int) $q->fetchColumn() >= 60) fail('Too many requests were sent. Please try again in an hour, or call us.', 429);

$row = $m + ['visitor' => $visitor, 'created_at' => now()];
$cols = array_keys($row);
$pdo->prepare('INSERT INTO messages (' . implode(', ', $cols) . ') VALUES (' . implode(', ', array_fill(0, count($cols), '?')) . ')')
  ->execute(array_values($row));
$id = (int) $pdo->lastInsertId();

if (send_message($m)) $pdo->prepare('UPDATE messages SET mailed = 1 WHERE id = ?')->execute([$id]);
else error_log('Q contact form: message ' . $id . ' is saved but was not emailed.');

reply(['ok' => true], 201);

/* true when the server took the email for delivery */
function send_message(array $m): bool {
  $c = config();
  $to = trim((string) ($c['contact_to'] ?? ''));
  if (!filter_var($to, FILTER_VALIDATE_EMAIL) || !function_exists('mail')) return false;
  $from = trim((string) ($c['contact_from'] ?? ''));
  if (!filter_var($from, FILTER_VALIDATE_EMAIL)) return false;

  $or = function (string $v): string { return $v === '' ? '-' : $v; };
  $text = "New request from the website\n\n"
    . 'I want to: ' . $or($m['intent']) . "\n"
    . 'Category: ' . $or($m['category']) . "\n"
    . 'Name: ' . $m['name'] . "\n"
    . 'Company: ' . $or($m['company']) . "\n"
    . 'Email: ' . $m['email'] . "\n"
    . 'Phone or WhatsApp: ' . $or($m['phone']) . "\n\n"
    . "Equipment or part details:\n" . $m['details'] . "\n\n"
    . "Reply to this email to answer " . $m['name'] . ".\n";
  $subject = 'Website request: ' . $or($m['intent']) . ', ' . $m['name'];
  $headers = implode("\r\n", [
    'From: Q-Resources Website <' . $from . '>',
    'Reply-To: ' . $m['email'],
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
  ]);
  /* long subjects are split: one encoded word may hold 75 characters */
  $words = [];
  foreach (preg_split('/(.{1,10})/us', $subject, -1, PREG_SPLIT_DELIM_CAPTURE | PREG_SPLIT_NO_EMPTY) as $part) {
    $words[] = '=?UTF-8?B?' . base64_encode($part) . '?=';
  }
  return @mail($to, implode("\r\n ", $words), chunk_split(base64_encode($text)), $headers, '-f' . $from);
}
