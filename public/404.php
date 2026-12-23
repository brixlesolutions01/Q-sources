<?php
/* Sends the site's "Page Not Found" page with status 404. The rule at the end of
   .htaccess points wrong addresses here, because the host ignores ErrorDocument. */
http_response_code(404);
header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-cache');
readfile(__DIR__ . '/404.html');
