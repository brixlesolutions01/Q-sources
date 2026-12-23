<?php
/* Admin: upload one photo (form field "file"), or with ?media=video one
   MP4 or WebM video for the gallery.
   Saves it under /uploads/YYYY/MM/ and returns its URL. Large photos are
   scaled down to 2000px on the long side when the server has GD, and get
   600px and 1200px wide copies in 600/ and 1200/ beside them. */

require dirname(__DIR__) . '/_lib.php';

require_admin();
if (method() !== 'POST') fail('Method not allowed.', 405);

$video = ($_GET['media'] ?? '') === 'video';
$what = $video ? 'video' : 'photo';

$f = $_FILES['file'] ?? null;
if (!$f || ($f['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
  $tooBig = in_array($f['error'] ?? 0, [UPLOAD_ERR_INI_SIZE, UPLOAD_ERR_FORM_SIZE], true);
  fail($tooBig ? "The $what is too large for the server." : "No $what was received.");
}

if ($video) {
  /* a video is checked by its first bytes, not by its name */
  if ($f['size'] > 50 * 1024 * 1024) fail('The video is larger than 50 MB. Put it on YouTube and paste the link instead.');
  $head = (string) file_get_contents($f['tmp_name'], false, null, 0, 12);
  if (strlen($head) === 12 && substr($head, 4, 4) === 'ftyp') $ext = 'mp4';
  elseif (substr($head, 0, 4) === "\x1A\x45\xDF\xA3") $ext = 'webm';
  else fail('Only MP4 or WebM videos can be uploaded.');
  $info = null;
} else {
  if ($f['size'] > 15 * 1024 * 1024) fail('The photo is larger than 15 MB.');
  $info = @getimagesize($f['tmp_name']);
  $types = [IMAGETYPE_JPEG => 'jpg', IMAGETYPE_PNG => 'png', IMAGETYPE_WEBP => 'webp', IMAGETYPE_GIF => 'gif'];
  if (!$info || !isset($types[$info[2]])) fail('Only JPG, PNG, WebP or GIF photos can be uploaded.');
  $ext = $types[$info[2]];
}

$root = dirname(__DIR__, 2);
$base = $root . '/uploads';
$dir = $base . '/' . gmdate('Y/m');
if (!is_dir($dir) && !mkdir($dir, 0755, true)) fail('Could not create the uploads folder on the server.', 500);

/* nothing in /uploads may ever run as a script: the deploy puts
   uploads/.htaccess there; if it is missing, write the same rules */
$guard = $base . '/.htaccess';
if (!is_file($guard)) {
  file_put_contents($guard, <<<'HTACCESS'
# Photos and videos uploaded from the admin panel.
# Only image and video files can be opened here; nothing in this folder may ever run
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
<FilesMatch "(?i)^[a-z0-9-]+\.(jpe?g|png|webp|gif|mp4|webm)$">
    Require all granted
</FilesMatch>

<IfModule mod_headers.c>
    Header always set X-Content-Type-Options "nosniff"
    Header always set Content-Security-Policy "default-src 'none'; img-src 'self'; media-src 'self'; style-src 'unsafe-inline'; sandbox"
</IfModule>
AddType video/mp4 .mp4
AddType video/webm .webm
HTACCESS
  );
}

/* named after the product or the title ("name" in the form), plus a few random
   characters so two photos never get the same name */
$words = trim(substr(slugify(cut((string) ($_POST['name'] ?? ''), 0, 200)), 0, 60), '-');
if ($words === '' || $words === 'item') $words = $video ? 'oilfield-equipment-video' : 'oilfield-equipment';
$name = $words . '-' . bin2hex(random_bytes(4)) . '.' . $ext;
$dest = $dir . '/' . $name;

$saved = false;
[$w, $h] = $info ?: [0, 0];
$max = 2000;
/* phones save a portrait photo sideways, with a note (EXIF) saying how far to turn it */
$turn = 0;
if ($ext === 'jpg' && function_exists('exif_read_data')) {
  $exif = @exif_read_data($f['tmp_name']);
  $turns = [3 => 180, 6 => 270, 8 => 90];
  $turn = $turns[(int) ($exif['Orientation'] ?? 1)] ?? 0;
}
if (!$video && function_exists('imagecreatefromstring') && $ext !== 'gif' && ($turn || $w > $max || $h > $max)) {
  $src = @imagecreatefromstring((string) file_get_contents($f['tmp_name']));
  if ($src && $turn) {
    $src = imagerotate($src, $turn, 0);
    $w = $src ? imagesx($src) : 0;
    $h = $src ? imagesy($src) : 0;
  }
  if ($src) {
    $scale = min(1, $max / max($w, $h));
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
if (!$saved && !move_uploaded_file($f['tmp_name'], $dest)) fail("Could not save the $what.", 500);
@chmod($dest, 0644);

/* Smaller copies, so phones do not load the full photo: 600/ and 1200/
   beside it, same name (lib/img.ts srcSetFor). Without GD there are none and
   the website shows the original. */
if (!$video && $ext !== 'gif' && function_exists('imagecreatefromstring')) {
  /* the full-size photo above can fill the memory: let it go first */
  $src = null;
  $dst = null;
  $img = @imagecreatefromstring((string) file_get_contents($dest));
  if ($img) {
    $iw = imagesx($img);
    $ih = imagesy($img);
    foreach ([600, 1200] as $size) {
      $sub = $dir . '/' . $size;
      if (!is_dir($sub) && !@mkdir($sub, 0755, true)) continue;
      $out = $sub . '/' . $name;
      $ok = false;
      if ($iw > $size) {
        $nh = max(1, (int) round($ih * $size / $iw));
        $dst = imagecreatetruecolor($size, $nh);
        if ($ext !== 'jpg') {
          imagealphablending($dst, false);
          imagesavealpha($dst, true);
        }
        imagecopyresampled($dst, $img, 0, 0, 0, 0, $size, $nh, $iw, $ih);
        if ($ext === 'jpg') $ok = imagejpeg($dst, $out, 82);
        elseif ($ext === 'png') $ok = imagepng($dst, $out, 6);
        elseif ($ext === 'webp' && function_exists('imagewebp')) $ok = imagewebp($dst, $out, 82);
        imagedestroy($dst);
      }
      if (!$ok) @copy($dest, $out);
      @chmod($out, 0644);
    }
    imagedestroy($img);
  }
}

reply(['url' => '/uploads/' . gmdate('Y/m') . '/' . $name], 201);
