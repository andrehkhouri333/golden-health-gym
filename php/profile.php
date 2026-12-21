<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Please sign in.']);
    exit;
}

// Database configuration
require_once __DIR__ . '/db_config.php';
$servername = $ghgDb['host'];
$username = $ghgDb['user'];
$password = $ghgDb['password'];
$dbname = $ghgDb['name'];

// Create connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Check connection
if ($conn->connect_error) {
    die(json_encode(['success' => false, 'message' => 'Connection failed: ' . $conn->connect_error]));
}

// Handle profile data fetch
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['action']) && $_GET['action'] === 'fetch') {
    $id = (int) $_SESSION['user_id'];

    $sql = "SELECT id, username, email, gender, dob, height, weight FROM users WHERE id = $id";
    $result = $conn->query($sql);

    if ($result->num_rows === 1) {
        $user = $result->fetch_assoc();
        echo json_encode(['success' => true, 'user' => $user]);
    } else {
        echo json_encode(['success' => false, 'message' => 'User not found']);
    }

    $conn->close();
    exit;
}

// Handle profile update
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    if ($_POST['action'] === 'update') {
        $id = (int) $_SESSION['user_id'];
        $email = $conn->real_escape_string($_POST['email']);
        $gender = $conn->real_escape_string($_POST['gender']);
        $dob = $conn->real_escape_string($_POST['dob']);
        $height = floatval($_POST['height']);
        $weight = floatval($_POST['weight']);

        // Validate data
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            echo json_encode(['success' => false, 'message' => 'Invalid email format']);
            exit;
        }

        if (!in_array($gender, ['male', 'female'])) {
            echo json_encode(['success' => false, 'message' => 'Invalid gender']);
            exit;
        }

        if (!strtotime($dob)) {
            echo json_encode(['success' => false, 'message' => 'Invalid date of birth']);
            exit;
        }

        if ($height < 100 || $height > 250) {
            echo json_encode(['success' => false, 'message' => 'Height must be between 100-250 cm']);
            exit;
        }

        if ($weight < 30 || $weight > 300) {
            echo json_encode(['success' => false, 'message' => 'Weight must be between 30-300 kg']);
            exit;
        }

        $sql = "UPDATE users SET 
                email = '$email',
                gender = '$gender',
                dob = '$dob',
                height = '$height',
                weight = '$weight'
                WHERE id = $id";

        if ($conn->query($sql)) {
            echo json_encode(['success' => true, 'message' => 'Profile updated successfully']);
    } else {
            echo json_encode(['success' => false, 'message' => 'Error updating profile: ' . $conn->error]);
        }
    }
    elseif ($_POST['action'] === 'change_password') {
        $id = (int) $_SESSION['user_id'];
        $currentPassword = (string) $_POST['current_password'];
        $newPassword = (string) $_POST['new_password'];

        // Verify current password
        $stmt = $conn->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->bind_param("i", $id);
        $stmt->execute();
        $result = $stmt->get_result();

        if ($result->num_rows !== 1) {
            echo json_encode(['success' => false, 'message' => 'User not found']);
            exit;
        }

        $user = $result->fetch_assoc();

        if (!password_verify($currentPassword, $user['password'])) {
            echo json_encode(['success' => false, 'message' => 'Current password is incorrect']);
            exit;
        }

        // Update password
        $newPassword = password_hash($newPassword, PASSWORD_DEFAULT);
        $updateStmt = $conn->prepare("UPDATE users SET password = ? WHERE id = ?");
        $updateStmt->bind_param("si", $newPassword, $id);

        if ($updateStmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Password changed successfully']);
        } else {
            echo json_encode(['success' => false, 'message' => 'Error changing password: ' . $updateStmt->error]);
        }
    }
    else {
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
    }
}

$conn->close();
?>