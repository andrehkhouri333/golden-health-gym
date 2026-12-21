<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
session_start();

// Enable error reporting
error_reporting(E_ALL);
ini_set('display_errors', 0);

// Database configuration
require_once __DIR__ . '/db_config.php';
$db_host = $ghgDb['host'];
$db_user = $ghgDb['user'];
$db_pass = $ghgDb['password'];
$db_name = $ghgDb['name'];

try {
    $conn = new mysqli($db_host, $db_user, $db_pass, $db_name);
    if ($conn->connect_error) {
        throw new Exception("Database connection failed: " . $conn->connect_error);
    }

    $action = $_POST['action'] ?? '';

    if ($action === 'login') {
        if (empty($_POST['username']) || empty($_POST['password'])) {
            throw new Exception("Both username and password are required");
        }

        $username = trim($conn->real_escape_string($_POST['username']));
        $password = (string) $_POST['password'];

        // Modified query to match your actual table structure
        $stmt = $conn->prepare("SELECT id, username, email, password FROM users WHERE username = ?");
        if (!$stmt) {
            throw new Exception("Database query preparation failed: " . $conn->error);
        }

        $stmt->bind_param("s", $username);
        if (!$stmt->execute()) {
            throw new Exception("Login query execution failed: " . $stmt->error);
        }

        $result = $stmt->get_result();
        if ($result->num_rows !== 1) {
            throw new Exception("User not found");
        }

        $user = $result->fetch_assoc();

        if (!password_verify($password, $user['password'])) {
            throw new Exception("Invalid credentials");
        }

        // Check if user is admin
        session_regenerate_id(true);
        $_SESSION['is_admin'] = ($user['username'] === 'admin');

            // Using 'id' instead of 'userid'
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['username'] = $user['username'];

        echo json_encode([
            'success' => true,
            'message' => 'Login successful',
            'user' => [
                'id' => $user['id'],
                'username' => $user['username'],
                'email' => $user['email']
            ]
        ]);
    }
    elseif ($action === 'register') {
        $required = ['username', 'email', 'password', 'gender', 'dob', 'height', 'weight'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                throw new Exception("Missing required field: $field");
            }
        }

        $username = trim($conn->real_escape_string($_POST['username']));
        $email = trim($conn->real_escape_string($_POST['email']));
        $password = (string) $_POST['password'];
        $gender = $conn->real_escape_string($_POST['gender']);
        $dob = $conn->real_escape_string($_POST['dob']);
        $height = floatval($_POST['height']);
        $weight = floatval($_POST['weight']);

        if (strcasecmp($username, 'admin') === 0) {
            throw new Exception('This username is reserved.');
        }
        $password = password_hash($password, PASSWORD_DEFAULT);

        // Check for existing user
        $check = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
        $check->bind_param("ss", $username, $email);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            throw new Exception("Username or email already exists");
        }

        // Insert new user - modified for your table structure
        $stmt = $conn->prepare("INSERT INTO users (username, email, password, gender, dob, height, weight) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssdd", $username, $email, $password, $gender, $dob, $height, $weight);

        if ($stmt->execute()) {
            // Get the inserted ID
            $id = $stmt->insert_id;

            echo json_encode([
                'success' => true,
                'message' => 'Registration successful',
                'user' => [
                    'id' => $id,
                    'username' => $username,
                    'email' => $email
                ]
            ]);
        } else {
            throw new Exception("Registration failed: " . $stmt->error);
        }
    } else {
        throw new Exception("Invalid action specified");
    }
} catch (Exception $e) {
    error_log("Error in signin.php: " . $e->getMessage());
    echo json_encode([
        'success' => false,
        'message' => $e->getMessage()
    ]);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>