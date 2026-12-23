<?php
/* Copy to config.php (never commit it). On staging the deploy workflow
   writes config.php from the DB_* GitHub secrets.

   MySQL (GoDaddy cPanel):
     'dsn' => 'mysql:host=localhost;dbname=CPANELUSER_qcms;charset=utf8mb4',
   SQLite (local testing only):
     'dsn' => 'sqlite:' . __DIR__ . '/local.sqlite', */

return [
  'dsn' => 'mysql:host=localhost;dbname=DATABASE_NAME;charset=utf8mb4',
  'user' => 'DATABASE_USER',
  'pass' => 'DATABASE_PASSWORD',
  /* contact form: who gets the requests, and the sender (an address on this website's domain) */
  'contact_to' => '',
  'contact_from' => '',
];
