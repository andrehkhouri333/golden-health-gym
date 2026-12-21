<?php
require_once __DIR__ . '/demo_only.php';

// Defaults correspond to an ordinary local XAMPP installation.
$ghgDb = [
    'host' => getenv('GHG_DB_HOST') ?: '127.0.0.1',
    'user' => getenv('GHG_DB_USER') ?: 'root',
    'password' => getenv('GHG_DB_PASSWORD') !== false ? getenv('GHG_DB_PASSWORD') : '',
    'name' => getenv('GHG_DB_NAME') ?: 'ghg',
];

if (is_file(__DIR__ . '/db.local.php')) {
    $ghgDb = array_replace($ghgDb, require __DIR__ . '/db.local.php');
}
