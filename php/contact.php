<?php
require_once __DIR__ . '/demo_only.php';
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', __DIR__ . '/contact_errors.log');

header('Content-Type: application/json');
header('Cache-Control: no-cache, must-revalidate');

require_once __DIR__ . '/db_config.php';
$db_host = $ghgDb['host'];
$db_user = $ghgDb['user'];
$db_pass = $ghgDb['password'];
$db_name = $ghgDb['name'];

$response = ['success' => false, 'message' => 'An unexpected error occurred'];

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Invalid request method', 405);
    }

    $json = file_get_contents('php://input');
    if (empty($json)) {
        throw new Exception('No data received', 400);
    }

    $data = json_decode($json, true);
    if (json_last_error() !== JSON_ERROR_NONE) {
        throw new Exception('Invalid JSON data: ' . json_last_error_msg(), 400);
    }

    $required = ['username', 'email', 'message'];
    foreach ($required as $field) {
        if (empty($data[$field])) {
            throw new Exception("Missing required field: $field", 400);
        }
    }

    $conn = new mysqli($db_host, $db_user, $db_pass, $db_name);
    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error, 500);
    }

    if (!$conn->set_charset("utf8mb4")) {
        throw new Exception("Error setting character set: " . $conn->error, 500);
    }

    $username = $conn->real_escape_string(trim($data['username']));
    $email = $conn->real_escape_string(trim($data['email']));
    $message = $conn->real_escape_string(trim($data['message']));

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        throw new Exception("Invalid email address format", 400);
    }

    if (strlen($message) < 10) {
        throw new Exception("Message must be at least 10 characters long", 400);
    }

    // Check if user exists
    $stmt = $conn->prepare("SELECT id FROM users WHERE username = ? AND email = ?");
    if (!$stmt) {
        throw new Exception("Database error: " . $conn->error, 500);
    }

    $stmt->bind_param("ss", $username, $email);
    if (!$stmt->execute()) {
        throw new Exception("User lookup failed: " . $stmt->error, 500);
    }

    $result = $stmt->get_result();
    if ($result->num_rows === 0) {
        throw new Exception("User not found. Please check your username and email.", 404);
    }

    $user = $result->fetch_assoc();
    $userId = $user['id'];

    // Store message in contact table
    $insertStmt = $conn->prepare("INSERT INTO contact (userid, message) VALUES (?, ?)");
    if (!$insertStmt) {
        throw new Exception("Database error: " . $conn->error, 500);
    }

    $insertStmt->bind_param("is", $userId, $message);
    if (!$insertStmt->execute()) {
        throw new Exception("Failed to save message: " . $insertStmt->error, 500);
    }

    $response = [
        'success' => true,
        'message' => 'Message sent successfully',
        'messageId' => $insertStmt->insert_id
    ];

} catch (Exception $e) {
    error_log('[' . date('Y-m-d H:i:s') . '] Error: ' . $e->getMessage());
    $response = [
        'success' => false,
        'message' => $e->getMessage(),
        'code' => $e->getCode()
    ];
    http_response_code($e->getCode() ?: 500);
} finally {
    if (isset($conn) && $conn instanceof mysqli) {
        $conn->close();
    }
    echo json_encode($response);
    exit;
}
?>