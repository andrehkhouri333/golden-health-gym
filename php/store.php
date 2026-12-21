<?php
require_once __DIR__ . '/demo_only.php';
session_start();
header('Content-Type: application/json');

// Database connection
require_once __DIR__ . '/db_config.php';
$host = $ghgDb['host'];
$dbname = $ghgDb['name'];
$username = $ghgDb['user'];
$password = $ghgDb['password'];

try {
    $pdo = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    echo json_encode(['success' => false, 'message' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

function isLoggedIn() {
    return isset($_SESSION['user_id']);
}

function getUserId() {
    return $_SESSION['user_id'] ?? null;
}

$action = $_POST['action'] ?? '';

switch ($action) {
    case 'add':
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'Please login to add items to cart']);
            exit;
        }

        $required = ['product_name', 'price', 'amount', 'size_flavor', 'color', 'image'];
        foreach ($required as $field) {
            if (empty($_POST[$field])) {
                echo json_encode(['success' => false, 'message' => "Missing required field: $field"]);
                exit;
            }
        }

        try {
            $unitPrice = (float)$_POST['price'];
            $quantity = (int)$_POST['amount'];
            $totalPrice = $unitPrice * $quantity;

            $stmt = $pdo->prepare("INSERT INTO store (userid, product_name, price, amount, size_flavor, color, image, unit_price, is_active) 
                                 VALUES (:userid, :product_name, :price, :amount, :size_flavor, :color, :image, :unit_price, 1)");
            $result = $stmt->execute([
                ':userid' => getUserId(),
                ':product_name' => $_POST['product_name'],
                ':price' => $totalPrice,
                ':amount' => $quantity,
                ':size_flavor' => $_POST['size_flavor'],
                ':color' => $_POST['color'],
                ':image' => $_POST['image'],
                ':unit_price' => $unitPrice
            ]);

            echo json_encode(['success' => $result, 'message' => $result ? 'Item added to cart' : 'Failed to add item to cart']);
        } catch (PDOException $e) {
            error_log("Database error: " . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Database error: ' . $e->getMessage()]);
        }
        break;

    case 'update':
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'Please login to update items']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("SELECT unit_price FROM store WHERE storeid = :storeid AND userid = :userid AND is_active = 1");
            $stmt->execute([
                ':storeid' => (int)$_POST['storeid'],
                ':userid' => getUserId()
            ]);
            $item = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$item) {
                throw new Exception("Item not found");
            }

            $unitPrice = $item['unit_price'];
            $quantity = (int)$_POST['amount'];
            $totalPrice = $unitPrice * $quantity;

            $stmt = $pdo->prepare("UPDATE store 
                                 SET amount = :amount, 
                                     price = :price,
                                     size_flavor = :size_flavor, 
                                     color = :color,
                                     image = :image
                                 WHERE storeid = :storeid AND userid = :userid AND is_active = 1");
            $stmt->execute([
                ':amount' => $quantity,
                ':price' => $totalPrice,
                ':size_flavor' => $_POST['size_flavor'],
                ':color' => $_POST['color'],
                ':image' => $_POST['image'] ?? '',
                ':storeid' => (int)$_POST['storeid'],
                ':userid' => getUserId()
            ]);

            echo json_encode(['success' => true, 'message' => 'Item updated']);
        } catch (Exception $e) {
            error_log("Database error: " . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Failed to update item: ' . $e->getMessage()]);
        }
        break;

    case 'delete':
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'Please login to remove items']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE store SET is_active = 0 WHERE storeid = :storeid AND userid = :userid");
            $stmt->execute([
                ':storeid' => (int)$_POST['storeid'],
                ':userid' => getUserId()
            ]);

            echo json_encode(['success' => true, 'message' => 'Item removed from cart']);
        } catch (PDOException $e) {
            error_log("Database error: " . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Failed to remove item: ' . $e->getMessage()]);
        }
        break;

    case 'get_cart':
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'Please login to view cart']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("SELECT * FROM store WHERE userid = :userid AND is_active = 1");
            $stmt->execute([':userid' => getUserId()]);
            $cartItems = $stmt->fetchAll(PDO::FETCH_ASSOC);

            echo json_encode(['success' => true, 'cartItems' => $cartItems]);
        } catch (PDOException $e) {
            error_log("Database error: " . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Failed to fetch cart: ' . $e->getMessage()]);
        }
        break;

    case 'clear_cart':
        if (!isLoggedIn()) {
            echo json_encode(['success' => false, 'message' => 'Please login to clear cart']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("UPDATE store SET is_active = 0 WHERE userid = :userid AND is_active = 1");
            $stmt->execute([':userid' => getUserId()]);

            echo json_encode(['success' => true, 'message' => 'Cart cleared successfully']);
        } catch (PDOException $e) {
            error_log("Database error: " . $e->getMessage());
            echo json_encode(['success' => false, 'message' => 'Failed to clear cart: ' . $e->getMessage()]);
        }
        break;

    default:
        echo json_encode(['success' => false, 'message' => 'Invalid action']);
}
?>