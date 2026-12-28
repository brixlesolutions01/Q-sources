<?php
/* Sends the site's "Page Not Found" page with status 404. The rule at the end of
   .htaccess points wrong addresses here, because the host ignores ErrorDocument.
   ?gone=1 (live website only): an old page that is gone for good, status 410. */
http_response_code(isset($_GET['gone']) ? 410 : 404);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
readfile(__DIR__ . '/404.html');
