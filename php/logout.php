<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false]);
    exit;
}
session_start();
$_SESSION = [];
session_destroy();
echo json_encode(['success' => true]);
