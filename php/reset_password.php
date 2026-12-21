<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
http_response_code(410);
echo json_encode(['success' => false, 'message' => 'Password recovery is disabled in this academic demo.']);
