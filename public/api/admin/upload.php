<?php
/* Admin: upload one product photo (form field "file").
   Saves it under /uploads/YYYY/MM/ and returns its URL. Large photos are
   scaled down to 2000px on the long side when the server has GD. */

require dirname(__DIR__) . '/_lib.php';

require_admin();
if (method() !== 'POST') fail('Method not allowed.', 405);

$f = $_FILES['file'] ?? null;
if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
  $tooBig = in_array($f['error'] ?? 0, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
  fail($tooBig ? 'The photo is too large for the server.' : 'No photo was received.');
}
if ($f['size'] > 15 * 1024 * 1024) fail('The photo is larger than 15 MB.');

$info = @getimagesize($f['tmp_name']);
$types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
if (!$info || !isset($types[$info[2]])) fail('Only JPG, PNG, WebP or GIF photos can be uploaded.');
$ext = $types[$info[2]];

$root = dirname(__DIR__, 2);
$base = $root . '/uploads';
$dir = $base . '/' . gmdate('Y/m');
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fail('Could not create the uploads folder on the server.', 500);

/* nothing in /uploads may ever run as a script: the deploy puts
   uploads/.htaccess there; if it is missing, write the same rules */
$guard = $base . '/.htaccess';
if (!is_file($guard)) {
  file_put_contents($guard, <<<'HTACCESS'
# Product photos uploaded from the admin panel.
# Only image files can be opened here; nothing in this folder may ever run
# as a script, and browsers must treat every file as the image it says it is.
Options -Indexes -ExecCGI
RemoveHandler .php .phtml .php3 .php4 .php5 .php7 .phar .pl .py .cgi .sh
RemoveType .php .phtml .php3 .php4 .php5 .php7 .phar
<IfModule mod_php.c>
    php_flag engine off
</IfModule>
<IfModule mod_php7.c>
    php_flag engine off
</IfModule>

Require all denied
<FilesMatch "(?i)^[a-f0-9]+\.(jpe?g|png|webp|gif)$">
    Require all granted
</FilesMatch>

<IfModule mod_headers.c>
    Header always set X-Content-Type-Options "nosniff"
    Header always set Content-Security-Policy "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox"
</IfModule>
HTACCESS
  );
}

$name = bin2hex(random_bytes(10)) . '.' . $ext;
$dest = $dir . '/' . $name;

$saved = false;
[$w, $h] = $info;
$max = 2000;
if (function_exists('imagecreatefromstring') && $ext !== 'gif' && ($w > $max || $h > $max)) {
  $src = @imagecreatefromstring((string) file_get_contents($f['tmp_name']));
  if ($src) {
    $scale = $max / max($w, $h);
    $nw = (int) round($w * $scale);
    $nh = (int) round($h * $scale);
    $dst = imagecreatetruecolor($nw, $nh);
    if ($ext !== 'jpg') {
      imagealphablending($dst, false);
      imagesavealpha($dst, true);
    }
    imagecopyresampled($dst, $src, 0, 0, 0, 0, $nw, $nh, $w, $h);
    if ($ext === 'jpg') $saved = imagejpeg($dst, $dest, 85);
    elseif ($ext === 'png') $saved = imagepng($dst, $dest, 6);
    elseif ($ext === 'webp' && function_exists('imagewebp')) $saved = imagewebp($dst, $dest, 85);
  }
}
if (!$saved && !move_uploaded_file($f['tmp_name'], $dest)) fail('Could not save the photo.', 500);
@chmod($dest, 0644);

reply(['url' => '/uploads/' . gmdate('Y/m') . '/' . $name], 201);
