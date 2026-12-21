<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
session_start();
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Please sign in.']);
    exit;
}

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

    $action = $_GET['action'] ?? ($_POST['action'] ?? '');

    if ($action === 'getProducts') {
        $userId = (int) $_SESSION['user_id'];

        $stmt = $conn->prepare("SELECT * FROM dynstore WHERE userid = ?");
        $stmt->bind_param("i", $userId);
        $stmt->execute();
        $result = $stmt->get_result();

        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }

        echo json_encode([
            'success' => true,
            'products' => $products
        ]);
    }
    elseif ($action === 'addProduct') {
        if (empty($_POST['userId'])) {
            throw new Exception("User ID is required");
        }

        $userId = (int) $_SESSION['user_id'];
        $productName = $_POST['product-name'] ?? '';
        $price = floatval($_POST['product-price'] ?? 0);
        $description = $_POST['product-description'] ?? '';
        $quantity = intval($_POST['product-quantity'] ?? 0);

        // Handle file upload
        $imageName = '';
        if (isset($_FILES['product-image']) && $_FILES['product-image']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = '../dyn/';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }

            $tempName = $_FILES['product-image']['tmp_name'];
            

            // Validate image file
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
            $fileType = mime_content_type($tempName);
            if (!in_array($fileType, $allowedTypes)) {
                throw new Exception("Only JPG, PNG, and GIF images are allowed");
            }

            $extensions = ['image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif'];
            $imageName = bin2hex(random_bytes(16)) . '.' . $extensions[$fileType];
            $targetPath = $uploadDir . $imageName;
            if (!move_uploaded_file($tempName, $targetPath)) {
                throw new Exception("Failed to upload image");
            }
        } else {
            throw new Exception("Product image is required");
        }

        $stmt = $conn->prepare("INSERT INTO dynstore (userid, product_name, price, description, amount, image) VALUES (?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("isdsis", $userId, $productName, $price, $description, $quantity, $imageName);

        if ($stmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'Product added successfully'
            ]);
        } else {
            throw new Exception("Failed to add product: " . $stmt->error);
        }
    }
    elseif ($action === 'updateProduct') {
        $productId = $_POST['productId'] ?? 0;
        $productName = $_POST['product-name'] ?? '';
        $price = floatval($_POST['product-price'] ?? 0);
        $description = $_POST['product-description'] ?? '';
        $quantity = intval($_POST['product-quantity'] ?? 0);

        // Check if product exists and belongs to user
        $checkStmt = $conn->prepare("SELECT userid FROM dynstore WHERE dynstoreid = ?");
        $checkStmt->bind_param("i", $productId);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();

        if ($checkResult->num_rows === 0) {
            throw new Exception("Product not found");
        }

        $product = $checkResult->fetch_assoc();
        $currentUserId = $_SESSION['user_id'] ?? 0;

        if ($product['userid'] != $currentUserId) {
            throw new Exception("You don't have permission to edit this product");
        }

        // Handle file upload if new image is provided
        $imageUpdate = '';
        $imageName = '';
        if (isset($_FILES['product-image']) && $_FILES['product-image']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = '../dyn/';
            $tempName = $_FILES['product-image']['tmp_name'];
            

            // Validate image file
            $allowedTypes = ['image/jpeg', 'image/png', 'image/gif'];
            $fileType = mime_content_type($tempName);
            if (!in_array($fileType, $allowedTypes)) {
                throw new Exception("Only JPG, PNG, and GIF images are allowed");
            }

            $extensions = ['image/jpeg'=>'jpg','image/png'=>'png','image/gif'=>'gif'];
            $imageName = bin2hex(random_bytes(16)) . '.' . $extensions[$fileType];
            $targetPath = $uploadDir . $imageName;
            if (!move_uploaded_file($tempName, $targetPath)) {
                throw new Exception("Failed to upload image");
            }

            $imageUpdate = ", image = ?";
        }

        if ($imageUpdate) {
            $stmt = $conn->prepare("UPDATE dynstore SET product_name = ?, price = ?, description = ?, amount = ? $imageUpdate WHERE dynstoreid = ?");
            $stmt->bind_param("sdssi", $productName, $price, $description, $quantity, $imageName, $productId);
        } else {
            $stmt = $conn->prepare("UPDATE dynstore SET product_name = ?, price = ?, description = ?, amount = ? WHERE dynstoreid = ?");
            $stmt->bind_param("sdsii", $productName, $price, $description, $quantity, $productId);
        }

        if ($stmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'Product updated successfully'
            ]);
        } else {
            throw new Exception("Failed to update product: " . $stmt->error);
        }
    }
    elseif ($action === 'deleteProduct') {
        $productId = $_POST['productId'] ?? 0;

        // Check if product exists and belongs to user
        $checkStmt = $conn->prepare("SELECT userid, image FROM dynstore WHERE dynstoreid = ?");
        $checkStmt->bind_param("i", $productId);
        $checkStmt->execute();
        $checkResult = $checkStmt->get_result();

        if ($checkResult->num_rows === 0) {
            throw new Exception("Product not found");
        }

        $product = $checkResult->fetch_assoc();
        $currentUserId = $_SESSION['user_id'] ?? 0;

        if ($product['userid'] != $currentUserId) {
            throw new Exception("You don't have permission to delete this product");
        }

        // Delete the product image file
        if (!empty($product['image'])) {
            $imagePath = '../dyn/' . $product['image'];
            if (file_exists($imagePath)) {
                unlink($imagePath);
            }
        }

        $stmt = $conn->prepare("DELETE FROM dynstore WHERE dynstoreid = ?");
        $stmt->bind_param("i", $productId);

        if ($stmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'Product deleted successfully'
            ]);
        } else {
            throw new Exception("Failed to delete product: " . $stmt->error);
        }
    }
    else {
        throw new Exception("Invalid action specified");
    }
} catch (Exception $e) {
    error_log("Error in dynstore.php: " . $e->getMessage());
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