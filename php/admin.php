<?php
require_once __DIR__ . '/demo_only.php';
header('Content-Type: application/json');
session_start();

// Check if user is admin
if (empty($_SESSION['is_admin'])) {
    echo json_encode(['success' => false, 'message' => 'Unauthorized access']);
    exit;
}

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

    if ($action === 'get_users') {
        $search = $_POST['search'] ?? '';
        $query = "SELECT id, username, email, gender, dob, height, weight FROM users";

        if (!empty($search)) {
            $search = $conn->real_escape_string($search);
            $query .= " WHERE username LIKE '%$search%' OR email LIKE '%$search%'";
        }

        $result = $conn->query($query);
        if (!$result) {
            throw new Exception("Failed to fetch users: " . $conn->error);
        }

        $users = [];
        while ($row = $result->fetch_assoc()) {
            $users[] = $row;
        }

        echo json_encode(['success' => true, 'users' => $users]);
    }
    elseif ($action === 'add_user') {
        $required = ['username', 'email', 'password', 'gender', 'dob', 'height', 'weight'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                throw new Exception("Missing required field: $field");
            }
        }

        $username = $conn->real_escape_string($_POST['username']);
        $email = $conn->real_escape_string($_POST['email']);
        $gender = $conn->real_escape_string($_POST['gender']);
        $dob = $conn->real_escape_string($_POST['dob']);
        $height = floatval($_POST['height']);
        $weight = floatval($_POST['weight']);
        $password = password_hash((string) $_POST['password'], PASSWORD_DEFAULT);

        // Check if user already exists
        $check = $conn->prepare("SELECT id FROM users WHERE username = ? OR email = ?");
        $check->bind_param("ss", $username, $email);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            throw new Exception("Username or email already exists");
        }

        // Insert new user
        $stmt = $conn->prepare("INSERT INTO users (username, email, password, gender, dob, height, weight) VALUES (?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param("sssssdd", $username, $email, $password, $gender, $dob, $height, $weight);

        if ($stmt->execute()) {
            $userId = $stmt->insert_id;
            echo json_encode([
                'success' => true,
                'message' => 'User added successfully',
                'user_id' => $userId
            ]);
        } else {
            throw new Exception("Failed to add user: " . $stmt->error);
        }
    }
    elseif ($action === 'update_user') {
        $required = ['id', 'username', 'email', 'password', 'gender', 'dob', 'height', 'weight'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                throw new Exception("Missing required field: $field");
            }
        }

        $id = intval($_POST['id']);
        $username = $conn->real_escape_string($_POST['username']);
        $email = $conn->real_escape_string($_POST['email']);
        $password = password_hash((string) $_POST['password'], PASSWORD_DEFAULT);
        $gender = $conn->real_escape_string($_POST['gender']);
        $dob = $conn->real_escape_string($_POST['dob']);
        $height = floatval($_POST['height']);
        $weight = floatval($_POST['weight']);

        // Check if email/username is being used by another user
        $check = $conn->prepare("SELECT id FROM users WHERE (username = ? OR email = ?) AND id != ?");
        $check->bind_param("ssi", $username, $email, $id);
        $check->execute();
        $check->store_result();

        if ($check->num_rows > 0) {
            throw new Exception("Username or email already in use by another user");
        }

        // Update user
        $stmt = $conn->prepare("UPDATE users SET username = ?, email = ?, password = ?, gender = ?, dob = ?, height = ?, weight = ? WHERE id = ?");
        $stmt->bind_param("sssssddi", $username, $email, $password, $gender, $dob, $height, $weight, $id);

        if ($stmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'User updated successfully'
            ]);
        } else {
            throw new Exception("Failed to update user: " . $stmt->error);
        }
    }
    elseif ($action === 'delete_user') {
        $id = intval($_POST['id']);

        // First delete user's products (if foreign key constraints don't handle this)
        $conn->query("DELETE FROM store WHERE userid = $id");

        // Then delete the user
        $stmt = $conn->prepare("DELETE FROM users WHERE id = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'User deleted successfully']);
        } else {
            throw new Exception("Failed to delete user: " . $stmt->error);
        }
    }
    elseif ($action === 'get_messages') {
        $query = "SELECT c.messageid, c.userid, c.message, c.created_at, c.is_read, 
                     u.username, u.email 
              FROM contact c 
              JOIN users u ON c.userid = u.id 
              ORDER BY c.created_at DESC 
              LIMIT 50";

        $result = $conn->query($query);
        if (!$result) {
            throw new Exception("Failed to fetch messages: " . $conn->error);
        }

        $messages = [];
        while ($row = $result->fetch_assoc()) {
            $messages[] = $row;
        }
        // Get unread count
        $unreadResult = $conn->query("SELECT COUNT(*) AS unread_count FROM contact WHERE is_read = 0");
        $unreadCount = $unreadResult->fetch_assoc()['unread_count'];

        echo json_encode(['success' => true, 'messages' => $messages,'unread_count' => $unreadCount]);
    }
    elseif ($action === 'mark_messages_read') {
        $stmt = $conn->prepare("UPDATE contact SET is_read = 1 WHERE is_read = 0");
        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Messages marked as read','unread_count' => 0]);
        } else {
            throw new Exception("Failed to mark messages as read: " . $stmt->error);
        }
    }
    elseif ($action === 'get_products') {
        $search = $_POST['search'] ?? '';
        $query = "SELECT productid, product_name, price, description, image FROM products";

        if (!empty($search)) {
            $search = $conn->real_escape_string($search);
            $query .= " WHERE product_name LIKE '%$search%' OR description LIKE '%$search%'";
        }

        $result = $conn->query($query);
        if (!$result) {
            throw new Exception("Failed to fetch products: " . $conn->error);
        }

        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }

        echo json_encode(['success' => true, 'products' => $products]);
    }
    elseif ($action === 'get_products') {
        $search = $_POST['search'] ?? '';
        $priceFilter = $_POST['price_filter'] ?? 'all';

        $query = "SELECT productid, product_name, price, description, image FROM products";
        $conditions = [];

        if (!empty($search)) {
            $search = $conn->real_escape_string($search);
            $conditions[] = "(product_name LIKE '%$search%' OR description LIKE '%$search%')";
        }

        // Add price filtering conditions
        if ($priceFilter === 'cheap') {
            $conditions[] = "price < 100";
        } elseif ($priceFilter === 'middle') {
            $conditions[] = "price >= 100 AND price < 200";
        } elseif ($priceFilter === 'expensive') {
            $conditions[] = "price >= 200";
        }

        if (!empty($conditions)) {
            $query .= " WHERE " . implode(" AND ", $conditions);
        }

        $result = $conn->query($query);
        if (!$result) {
            throw new Exception("Failed to fetch products: " . $conn->error);
        }

        $products = [];
        while ($row = $result->fetch_assoc()) {
            $products[] = $row;
        }

        echo json_encode(['success' => true, 'products' => $products]);
    }

    elseif ($action === 'add_product') {
        $required = ['product_name', 'price'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                throw new Exception("Missing required field: $field");
            }
        }

        $product_name = $conn->real_escape_string($_POST['product_name']);
        $price = floatval($_POST['price']);
        $description = $conn->real_escape_string($_POST['description'] ?? '');

        // Handle file upload
        $imagePath = '';
        if (!empty($_FILES['image']['name'])) {
            $targetDir = "../photos/products/";
            if (!file_exists($targetDir)) {
                mkdir($targetDir, 0777, true);
            }

            $fileName = basename($_FILES['image']['name']);
            $targetFile = $targetDir . uniqid() . '_' . $fileName;
            $imageFileType = strtolower(pathinfo($targetFile, PATHINFO_EXTENSION));

            // Check if image file is actual image
            $check = getimagesize($_FILES['image']['tmp_name']);
            if ($check === false) {
                throw new Exception("File is not an image.");
            }

            // Check file size (5MB max)
            if ($_FILES['image']['size'] > 5000000) {
                throw new Exception("Sorry, your file is too large (max 5MB).");
            }

            // Allow certain file formats
            if (!in_array($imageFileType, ['jpg', 'jpeg', 'png', 'gif'])) {
                throw new Exception("Sorry, only JPG, JPEG, PNG & GIF files are allowed.");
            }

            if (move_uploaded_file($_FILES['image']['tmp_name'], $targetFile)) {
                $imagePath = str_replace('../', '', $targetFile);
            } else {
                throw new Exception("Sorry, there was an error uploading your file.");
            }
        }

        // If no image was uploaded, set a default image
        if (empty($imagePath)) {
            $imagePath = 'photos/products/default-product.jpg';
        }

        $stmt = $conn->prepare("INSERT INTO products (product_name, price, description, image) VALUES (?, ?, ?, ?)");
        $stmt->bind_param("sdss", $product_name, $price, $description, $imagePath);

        if ($stmt->execute()) {
            $productId = $stmt->insert_id;
            echo json_encode([
                'success' => true,
                'message' => 'Product added successfully',
                'product_id' => $productId
            ]);
        } else {
            throw new Exception("Failed to add product: " . $stmt->error);
        }
    }
    elseif ($action === 'update_product') {
        $required = ['productid', 'product_name', 'price'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                throw new Exception("Missing required field: $field");
            }
        }

        $product_id = intval($_POST['productid']);
        $product_name = $conn->real_escape_string($_POST['product_name']);
        $price = floatval($_POST['price']);
        $description = $conn->real_escape_string($_POST['description'] ?? '');

        // Handle file upload
        $imagePath = '';
        if (!empty($_FILES['image']['name'])) {
            $targetDir = "../photos/products/";
            if (!file_exists($targetDir)) {
                mkdir($targetDir, 0777, true);
            }

            $fileName = basename($_FILES['image']['name']);
            $targetFile = $targetDir . uniqid() . '_' . $fileName;
            $imageFileType = strtolower(pathinfo($targetFile, PATHINFO_EXTENSION));

            // Check if image file is actual image
            $check = getimagesize($_FILES['image']['tmp_name']);
            if ($check === false) {
                throw new Exception("File is not an image.");
            }

            // Check file size (5MB max)
            if ($_FILES['image']['size'] > 5000000) {
                throw new Exception("Sorry, your file is too large (max 5MB).");
            }

            // Allow certain file formats
            if (!in_array($imageFileType, ['jpg', 'jpeg', 'png', 'gif'])) {
                throw new Exception("Sorry, only JPG, JPEG, PNG & GIF files are allowed.");
            }

            if (move_uploaded_file($_FILES['image']['tmp_name'], $targetFile)) {
                $imagePath = str_replace('../', '', $targetFile);

                // Delete old image if it's not the default one
                $result = $conn->query("SELECT image FROM products WHERE productid = $product_id");
                if ($result && $result->num_rows > 0) {
                    $row = $result->fetch_assoc();
                    $oldImage = '../' . $row['image'];
                    if (file_exists($oldImage) && $oldImage !== '../photos/products/default-product.jpg') {
                        unlink($oldImage);
                    }
                }
            } else {
                throw new Exception("Sorry, there was an error uploading your file.");
            }
        }

        // If no new image was uploaded, keep the existing one
        if (empty($imagePath)) {
            $result = $conn->query("SELECT image FROM products WHERE productid = $product_id");
            if ($result && $result->num_rows > 0) {
                $row = $result->fetch_assoc();
                $imagePath = $row['image'];
            } else {
                $imagePath = 'photos/products/default-product.jpg';
            }
        }

        $stmt = $conn->prepare("UPDATE products SET product_name = ?, price = ?, description = ?, image = ? WHERE productid = ?");
        $stmt->bind_param("sdssi", $product_name, $price, $description, $imagePath, $product_id);

        if ($stmt->execute()) {
            echo json_encode([
                'success' => true,
                'message' => 'Product updated successfully'
            ]);
        } else {
            throw new Exception("Failed to update product: " . $stmt->error);
        }
    }
    elseif ($action === 'delete_product') {
        $id = intval($_POST['id']);

        // First get the image path to delete the file
        $result = $conn->query("SELECT image FROM products WHERE productid = $id");
        if ($result && $result->num_rows > 0) {
            $row = $result->fetch_assoc();
            $imagePath = '../' . $row['image'];
            if (file_exists($imagePath) && $imagePath !== '../photos/products/default-product.jpg') {
                unlink($imagePath);
            }
        }

        // Then delete the product
        $stmt = $conn->prepare("DELETE FROM products WHERE productid = ?");
        $stmt->bind_param("i", $id);

        if ($stmt->execute()) {
            echo json_encode(['success' => true, 'message' => 'Product deleted successfully']);
        } else {
            throw new Exception("Failed to delete product: " . $stmt->error);
        }
    }
    else {
        throw new Exception("Invalid action specified");
    }
} catch (Exception $e) {
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
} finally {
    if (isset($conn)) {
        $conn->close();
    }
}
?>