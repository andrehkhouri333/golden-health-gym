// dynstore.js
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const addProductBtn = document.getElementById('add-product-btn');
    const addProductModal = document.getElementById('add-product-modal');
    const editProductModal = document.getElementById('edit-product-modal');
    const closeModalBtns = document.querySelectorAll('.close-modal');
    const productForm = document.getElementById('product-form');
    const editProductForm = document.getElementById('edit-product-form');
    const deleteProductBtn = document.getElementById('delete-product-btn');
    const productsGrid = document.getElementById('products-grid');
    const imagePreview = document.getElementById('image-preview');
    const editImagePreview = document.getElementById('edit-image-preview');
    const productImageInput = document.getElementById('product-image');
    const editProductImageInput = document.getElementById('edit-product-image');
    const notification = document.getElementById('notification');

    // Check if user is logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');

    // Initialize the page
    loadProducts();

    // Event Listeners
    addProductBtn.addEventListener('click', function(e) {
        if (!isLoggedIn) {
            showNotification('You need to be logged in to add products', 'warning', 3000, () => {
                window.location.href = '../pages/signin.html';
            });
            return;
        }
        addProductModal.style.display = 'flex';
        productForm.reset();
        imagePreview.innerHTML = '';
        imagePreview.classList.add('empty');
    });

    closeModalBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            addProductModal.style.display = 'none';
            editProductModal.style.display = 'none';
        });
    });

    window.addEventListener('click', function(e) {
        if (e.target === addProductModal || e.target === editProductModal) {
            addProductModal.style.display = 'none';
            editProductModal.style.display = 'none';
        }
    });

    productImageInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onload = function(event) {
                imagePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                imagePreview.classList.remove('empty');
            };

            reader.readAsDataURL(file);
        }
    });

    editProductImageInput.addEventListener('change', function(e) {
        if (e.target.files.length > 0) {
            const file = e.target.files[0];
            const reader = new FileReader();

            reader.onload = function(event) {
                editImagePreview.innerHTML = `<img src="${event.target.result}" alt="Preview">`;
                editImagePreview.classList.remove('empty');
            };

            reader.readAsDataURL(file);
        }
    });

    productForm.addEventListener('submit', function(e) {
        e.preventDefault();
        addProduct();
    });

    editProductForm.addEventListener('submit', function(e) {
        e.preventDefault();
        updateProduct();
    });

    deleteProductBtn.addEventListener('click', function() {
        const productId = document.getElementById('edit-product-id').value;
        showConfirmationDialog(
            'Are you sure you want to delete this product?',
            'This action cannot be undone.',
            () => deleteProduct(productId)
        );
    });

    // Notification Functions
    function showNotification(message, type, duration = 3000, callback = null) {
        notification.textContent = message;
        notification.className = 'notification';

        // Set icon based on type
        let icon;
        switch(type) {
            case 'success':
                icon = '<i class="fas fa-check-circle"></i>';
                break;
            case 'warning':
                icon = '<i class="fas fa-exclamation-triangle"></i>';
                break;
            case 'error':
                icon = '<i class="fas fa-times-circle"></i>';
                break;
            default:
                icon = '<i class="fas fa-info-circle"></i>';
        }

        notification.innerHTML = icon + ' ' + message;
        notification.classList.add(type);

        // Show notification
        setTimeout(() => {
            notification.classList.remove('hidden');
        }, 10);

        // Hide after duration
        setTimeout(() => {
            notification.classList.add('hidden');
            if (callback) callback();
        }, duration);
    }

    function showConfirmationDialog(title, message, confirmCallback) {
        const dialog = document.createElement('div');
        dialog.className = 'confirmation-dialog';
        dialog.innerHTML = `
            <h3>${title}</h3>
            <p>${message}</p>
            <div class="confirmation-buttons">
                <button class="cancel-btn">Cancel</button>
                <button class="confirm-btn">Confirm</button>
            </div>
        `;

        const overlay = document.createElement('div');
        overlay.className = 'confirmation-overlay';

        document.body.appendChild(overlay);
        document.body.appendChild(dialog);

        dialog.querySelector('.cancel-btn').addEventListener('click', () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
        });

        dialog.querySelector('.confirm-btn').addEventListener('click', () => {
            document.body.removeChild(overlay);
            document.body.removeChild(dialog);
            confirmCallback();
        });
    }

    // Functions
    function loadProducts() {
        if (!isLoggedIn) {
            showEmptyState('Please sign in to view your products');
            return;
        }

        fetch('../php/dynstore.php?action=getProducts&userId=' + userData.id)
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    displayProducts(data.products);
                } else {
                    showEmptyState(data.message || 'No products found');
                }
            })
            .catch(error => {
                console.error('Error loading products:', error);
                showEmptyState('Error loading products. Please try again.');
            });
    }

    function displayProducts(products) {
        productsGrid.innerHTML = '';

        if (products.length === 0) {
            showEmptyState('You haven\'t added any products yet');
            return;
        }

        products.forEach(product => {
            const productCard = document.createElement('div');
            productCard.className = 'product-card';
            productCard.dataset.id = product.dynstoreid;

            productCard.innerHTML = `
            <div class="product-image">
                <img src="../dyn/${product.image}" alt="${product.product_name}">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.product_name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-meta">
                    <span class="product-price">$${parseFloat(product.price).toFixed(2)}</span>
                    <span class="product-quantity">Qty: ${product.amount}</span>
                </div>
                <div class="product-actions">
                    <button class="edit-btn"><i class="fas fa-edit"></i> Edit</button>
                    <button class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
                </div>
            </div>
        `;

            productsGrid.appendChild(productCard);

            // Add event listeners to the new buttons
            productCard.querySelector('.edit-btn').addEventListener('click', () => editProduct(product));
            productCard.querySelector('.delete-btn').addEventListener('click', () => {
                showConfirmationDialog(
                    'Delete Product',
                    'Are you sure you want to delete this product?',
                    () => deleteProduct(product.dynstoreid)
                );
            });
        });
    }

    function showEmptyState(message) {
        productsGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-store-slash"></i>
                <h3>${message}</h3>
                ${!isLoggedIn ? '<a href="../pages/signin.html" class="btn add-product-btn">Sign In</a>' : ''}
            </div>
        `;
    }

    function addProduct() {
        if (!isLoggedIn) return;

        const formData = new FormData(productForm);
        formData.append('action', 'addProduct');
        formData.append('userId', userData.id);

        fetch('../php/dynstore.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    loadProducts();
                    addProductModal.style.display = 'none';
                    showNotification('Product added successfully!', 'success');
                } else {
                    showNotification(data.message || 'Error adding product', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error adding product. Please try again.', 'error');
            });
    }

    function editProduct(product) {
        editProductModal.style.display = 'flex';
        document.getElementById('edit-product-id').value = product.dynstoreid;
        document.getElementById('edit-product-name').value = product.product_name;
        document.getElementById('edit-product-price').value = product.price;
        document.getElementById('edit-product-description').value = product.description;
        document.getElementById('edit-product-quantity').value = product.amount;

        // Show current image preview
        editImagePreview.innerHTML = `<img src="../dyn/${product.image}" alt="Preview">`;
        editImagePreview.classList.remove('empty');
    }

    function updateProduct() {
        const productId = document.getElementById('edit-product-id').value;
        const formData = new FormData(editProductForm);
        formData.append('action', 'updateProduct');
        formData.append('productId', productId);

        fetch('../php/dynstore.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    loadProducts();
                    editProductModal.style.display = 'none';
                    showNotification('Product updated successfully!', 'success');
                } else {
                    showNotification(data.message || 'Error updating product', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error updating product. Please try again.', 'error');
            });
    }

    function deleteProduct(productId) {
        if (!productId) {
            productId = document.getElementById('edit-product-id').value;
        }

        fetch('../php/dynstore.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `action=deleteProduct&productId=${productId}`
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    loadProducts();
                    editProductModal.style.display = 'none';
                    showNotification('Product deleted successfully!', 'success');
                } else {
                    showNotification(data.message || 'Error deleting product', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('Error deleting product. Please try again.', 'error');
            });
    }
});