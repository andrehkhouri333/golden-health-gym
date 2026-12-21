<?php
if (PHP_SAPI !== 'cli') {
    http_response_code(403);
    exit;
}
require_once __DIR__ . '/../php/db_config.php';
$password = getenv('GHG_ADMIN_PASSWORD');
if ($password === false || strlen($password) < 12) {
    fwrite(STDERR, "Set GHG_ADMIN_PASSWORD to a unique local demo password of at least 12 characters.\n");
    exit(1);
}
$conn = new mysqli($ghgDb['host'], $ghgDb['user'], $ghgDb['password'], $ghgDb['name']);
$conn->set_charset('utf8mb4');
$check = $conn->query("SELECT id FROM users WHERE username = 'admin'");
if ($check->num_rows > 0) {
    fwrite(STDERR, "The local demo admin already exists; no changes made.\n");
    exit(1);
}
$hash = password_hash($password, PASSWORD_DEFAULT);
$stmt = $conn->prepare("INSERT INTO users (username, email, password, gender, dob, height, weight) VALUES ('admin', 'admin@example.test', ?, 'male', '2000-01-01', 175.00, 70.00)");
$stmt->bind_param('s', $hash);
$stmt->execute();
echo "Local demo admin created.\n";
