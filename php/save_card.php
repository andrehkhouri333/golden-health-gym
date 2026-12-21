<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
http_response_code(410);
echo json_encode(['success' => false, 'message' => 'Card collection is disabled. Use the simulated checkout.']);
