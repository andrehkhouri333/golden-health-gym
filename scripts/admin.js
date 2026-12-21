
document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const sidebar = document.querySelector('.admin-sidebar');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    const menuItems = document.querySelectorAll('.sidebar-nav li');
    const sections = document.querySelectorAll('.admin-section');
    const logoutBtn = document.getElementById('logout-btn');
    const sectionTitle = document.getElementById('section-title');

    // Notification elements
    const notificationIcon = document.querySelector('.notification-icon');
    const notificationCount = document.querySelector('.notification-count');
    const notificationDropdown = document.querySelector('.notification-dropdown');
    const notificationList = document.querySelector('.notification-list');
    const markAllReadBtn = document.querySelector('.mark-all-read');


    // User Management Elements
    const userSearch = document.getElementById('user-search');
    const userFilter = document.getElementById('user-filter');
    const addUserBtn = document.getElementById('add-user-btn');
    const refreshUsersBtn = document.getElementById('refresh-users-btn');
    const usersTable = document.getElementById('users-table');

    // Product Management Elements
    const productSearch = document.getElementById('product-search');
    const productFilter = document.getElementById('product-filter');
    const addProductBtn = document.getElementById('add-product-btn');
    const refreshProductsBtn = document.getElementById('refresh-products-btn');
    const productsTable = document.getElementById('products-table');

    // Modal Elements
    const userModal = document.getElementById('user-modal');
    const productModal = document.getElementById('product-modal');
    const confirmModal = document.getElementById('confirm-modal');
    const closeModals = document.querySelectorAll('.close-modal');
    const cancelUserBtn = document.getElementById('cancel-user');
    const cancelProductBtn = document.getElementById('cancel-product');
    const cancelConfirmBtn = document.getElementById('cancel-confirm');
    const confirmActionBtn = document.getElementById('confirm-action');

    // Form Elements
    const userForm = document.getElementById('user-form');
    const productForm = document.getElementById('product-form');

    // State variables
    let unreadCount = 0;
    let notificationDropdownVisible = false;

    let currentAction = '';
    let currentItemId = '';
    let usersData = [];
    let productsData = [];

    // Check admin status
    const userData = JSON.parse(localStorage.getItem('userData'));
    if (!userData || userData.username !== 'admin') {
        window.location.href = '../index.html';
    }

    // Initialize the admin panel
    initAdminPanel();

    function initAdminPanel() {
        const storedCount = localStorage.getItem('unreadCount');
        unreadCount = storedCount ? parseInt(storedCount) : 0;
        updateNotificationCount();
        if (storedCount) {
            unreadCount = parseInt(storedCount);
            updateNotificationCount();
        }
        // Toggle sidebar on mobile
        sidebarToggle.addEventListener('click', function(e) {
            e.stopPropagation();
            sidebar.classList.toggle('active');
        });

        document.addEventListener('click', function(e) {
            // Only close if sidebar is open and click is outside
            if (sidebar.classList.contains('active') &&
                !sidebar.contains(e.target) &&
                e.target !== sidebarToggle) {
                sidebar.classList.remove('active');
            }
        });

// Close sidebar when clicking on menu items (for mobile)
        menuItems.forEach(item => {
            item.addEventListener('click', function() {
                if (window.innerWidth <= 1280) {
                    sidebar.classList.remove('active');
                }
            });
        });


        // Menu navigation
        menuItems.forEach(item => {
            item.addEventListener('click', function() {
                // Update active menu item
                menuItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');

                // Show corresponding section
                const sectionId = this.dataset.section;
                sections.forEach(section => {
                    section.classList.remove('active');
                    if (section.id === sectionId) {
                        section.classList.add('active');
                        sectionTitle.textContent = this.querySelector('span').textContent;

                        // Animate the section
                        section.style.animation = 'none';
                        setTimeout(() => {
                            section.style.animation = 'fadeIn 0.5s ease';
                        }, 10);
                    }
                });

                // Close sidebar on mobile after selection
                if (window.innerWidth < 768) {
                    sidebar.classList.remove('active');
                }
            });
        });

        // Logout
        logoutBtn.addEventListener('click', async function() {
            try { await fetch('../php/logout.php', { method: 'POST' }); } catch (_) { alert('Logout failed. Please try again.'); return; }
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('userData');
            window.location.href = '../index.html';
        });

        // Close modals
        closeModals.forEach(btn => {
            btn.addEventListener('click', function() {
                userModal.style.display = 'none';
                productModal.style.display = 'none';
                confirmModal.style.display = 'none';
            });
        });

        // Cancel buttons
        cancelUserBtn.addEventListener('click', function() {
            userModal.style.display = 'none';
        });

        cancelProductBtn.addEventListener('click', function() {
            productModal.style.display = 'none';
        });

        cancelConfirmBtn.addEventListener('click', function() {
            confirmModal.style.display = 'none';
        });

        // Close modals when clicking outside
        window.addEventListener('click', function(e) {
            if (e.target === userModal) {
                userModal.style.display = 'none';
            }
            if (e.target === productModal) {
                productModal.style.display = 'none';
            }
            if (e.target === confirmModal) {
                confirmModal.style.display = 'none';
            }
        });

        // Add these inside the initAdminPanel function, after the existing event listeners
        document.getElementById('close-confirmation').addEventListener('click', function() {
            document.getElementById('confirmation-dialog').style.display = 'none';
        });

        document.getElementById('cancel-confirmation').addEventListener('click', function() {
            document.getElementById('confirmation-dialog').style.display = 'none';
        });

        document.getElementById('confirm-action-btn').addEventListener('click', function() {
            const dialog = document.getElementById('confirmation-dialog');
            dialog.style.display = 'none';

            if (currentAction === 'delete_user') {
                deleteUser(currentItemId);
            } else if (currentAction === 'delete_product') {
                deleteProduct(currentItemId);
            }
        });

        document.getElementById('close-view-data').addEventListener('click', function() {
            document.getElementById('view-data-dialog').style.display = 'none';
        });

        document.getElementById('close-view-data-btn').addEventListener('click', function() {
            document.getElementById('view-data-dialog').style.display = 'none';
        });

// Close dialogs when clicking outside
        window.addEventListener('click', function(e) {
            if (e.target === document.getElementById('confirmation-dialog')) {
                document.getElementById('confirmation-dialog').style.display = 'none';
            }
            if (e.target === document.getElementById('view-data-dialog')) {
                document.getElementById('view-data-dialog').style.display = 'none';
            }
        });

        notificationIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleNotificationDropdown();
        });

        markAllReadBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            markAllMessagesRead();
        });

        document.addEventListener('click', function(e) {
            if (!notificationIcon.contains(e.target) &&
                !document.querySelector('.notification-dropdown').contains(e.target)) {
                closeNotificationDropdown();
            }
        });

        initUserManagement();
        initProductManagement();
        initNotifications();
        initNotificationCount();
        loadNotifications();
        setupNotificationHandlers();
    }
    window.incrementNotificationCount = function() {
        unreadCount++;
        updateNotificationCount();
        loadNotifications();
    };

    function initNotifications() {
        // Load notifications when page loads
        loadNotifications();

        // Refresh notifications every 30 seconds
        setInterval(loadNotifications, 30000);

        // Setup notification icon click handler
        notificationIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleNotificationDropdown();
        });

        // Setup mark all as read button
        markAllReadBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            markAllMessagesRead();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!notificationIcon.contains(e.target) &&
                !document.querySelector('.notification-dropdown').contains(e.target)) {
                closeNotificationDropdown();
            }
        });
    }
    window.incrementNotificationCount = incrementNotificationCount;

    function initUserManagement() {
        // Add user button
        addUserBtn.addEventListener('click', function() {
            document.getElementById('user-modal-title').textContent = 'Add New User';
            userForm.reset();
            document.getElementById('user-id').value = '';
            userModal.style.display = 'flex';
        });

        // Refresh users button
        refreshUsersBtn.addEventListener('click', function() {
            loadUsers();
        });

        // Search users
        userSearch.addEventListener('input', function() {
            filterUsers();
        });

        // Filter users
        userFilter.addEventListener('change', function() {
            filterUsers();
        });

        // Load initial users
        loadUsers();
    }

    function loadUsers() {
        // Show loading state
        const tbody = usersTable.querySelector('tbody');
        tbody.innerHTML = '<tr><td colspan="8"><div class="loading"><i class="fas fa-spinner"></i> Loading users...</div></td></tr>';

        // Simulate API call (replace with actual fetch)
        setTimeout(() => {
            fetch('../php/admin.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=get_users'
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        usersData = data.users;
                        renderUsersTable(usersData);
                    } else {
                        showError('Failed to load users: ' + (data.message || 'Unknown error'));
                    }
                })
                .catch(error => {
                    showError('An error occurred while loading users: ' + error.message);
                });
        }, 500);
    }

    function renderUsersTable(users) {
        const tbody = usersTable.querySelector('tbody');
        tbody.innerHTML = '';

        if (users.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="no-data">No users found</td></tr>';
            return;
        }

        users.forEach(user => {
            // Calculate age from DOB
            const dob = new Date(user.dob);
            const ageDiff = Date.now() - dob.getTime();
            const ageDate = new Date(ageDiff);
            const age = Math.abs(ageDate.getUTCFullYear() - 1970);

            // Calculate BMI
            const heightInMeters = user.height / 100;
            const bmi = user.weight / (heightInMeters * heightInMeters);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${user.id}</td>
                <td>
                    <div class="user-info">
                        <span class="username">${user.username}</span>
                    </div>
                </td>
                <td>${user.email}</td>
                <td>Not displayed</td>
                <td>${user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}</td>
                <td>${age}</td>
                <td>${bmi.toFixed(1)}</td>
                <td>
                    <div class="table-actions">
                        <button class="btn-view" data-id="${user.id}" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-edit" data-id="${user.id}" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" data-id="${user.id}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Add event listeners to action buttons
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.id;
                viewUser(userId);
            });
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.id;
                editUser(userId);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const userId = this.dataset.id;
                confirmDelete('user', userId);
            });
        });
    }

    function filterUsers() {
        const searchTerm = userSearch.value.toLowerCase();
        const filterValue = userFilter.value;

        let filteredUsers = usersData.filter(user => {
            const matchesSearch =
                user.id.toString().includes(searchTerm) ||
                user.username.toLowerCase().includes(searchTerm) ||
                user.email.toLowerCase().includes(searchTerm);

            let matchesFilter = true;
            if (filterValue === 'male') {
                matchesFilter = user.gender === 'male';
            } else if (filterValue === 'female') {
                matchesFilter = user.gender === 'female';
            }

            return matchesSearch && matchesFilter;
        });

        renderUsersTable(filteredUsers);
    }

    function viewUser(userId) {
        const user = usersData.find(u => u.id == userId);
        if (!user) return;

        const dialog = document.getElementById('view-data-dialog');
        const title = document.getElementById('view-data-title');
        const body = document.getElementById('view-data-body');

        title.textContent = 'User Details';

        // Calculate age from DOB
        const dob = new Date(user.dob);
        const ageDiff = Date.now() - dob.getTime();
        const ageDate = new Date(ageDiff);
        const age = Math.abs(ageDate.getUTCFullYear() - 1970);

        // Calculate BMI
        const heightInMeters = user.height / 100;
        const bmi = user.weight / (heightInMeters * heightInMeters);

        body.innerHTML = `
        <table class="view-data-table">
            <tr>
                <th>ID</th>
                <td>${user.id}</td>
            </tr>
            <tr>
                <th>Username</th>
                <td>${user.username}</td>
            </tr>
            <tr>
                <th>Email</th>
                <td>${user.email}</td>
            </tr>
            <tr>
                <th>Password</th>
                <td>Not displayed</td>
            </tr>
            <tr>
                <th>Gender</th>
                <td>${user.gender.charAt(0).toUpperCase() + user.gender.slice(1)}</td>
            </tr>
            <tr>
                <th>Date of Birth</th>
                <td>${user.dob}</td>
            </tr>
            <tr>
                <th>Age</th>
                <td>${age}</td>
            </tr>
            <tr>
                <th>Height</th>
                <td>${user.height} cm</td>
            </tr>
            <tr>
                <th>Weight</th>
                <td>${user.weight} kg</td>
            </tr>
            <tr>
                <th>BMI</th>
                <td>${bmi.toFixed(1)}</td>
            </tr>
        </table>
    `;

        dialog.style.display = 'flex';
    }

    function editUser(userId) {
        const user = usersData.find(u => u.id == userId);
        if (!user) return;

        document.getElementById('user-modal-title').textContent = 'Edit User';
        document.getElementById('user-id').value = user.id;
        document.getElementById('username').value = user.username;
        document.getElementById('email').value = user.email;
        document.getElementById('password').value = '';
        document.getElementById('gender').value = user.gender;
        document.getElementById('dob').value = user.dob;
        document.getElementById('height').value = user.height;
        document.getElementById('weight').value = user.weight;
        userModal.style.display = 'flex';
    }

    function confirmDelete(type, id) {
        currentAction = 'delete_' + type;
        currentItemId = id;

        const dialog = document.getElementById('confirmation-dialog');
        const title = document.getElementById('confirmation-title');
        const message = document.getElementById('confirmation-message');

        title.textContent = `Delete ${type.charAt(0).toUpperCase() + type.slice(1)}`;
        message.textContent = type === 'user'
            ? 'Are you sure you want to delete this user? This action cannot be undone.'
            : 'Are you sure you want to delete this product? This action cannot be undone.';

        dialog.style.display = 'flex';
    }

    // User form submission
    userForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const formData = {
            id: document.getElementById('user-id').value,
            username: document.getElementById('username').value,
            email: document.getElementById('email').value,
            password: document.getElementById('password').value,
            //  confirm_password: document.getElementById('confirm-password').value,
            gender: document.getElementById('gender').value,
            dob: document.getElementById('dob').value,
            height: document.getElementById('height').value,
            weight: document.getElementById('weight').value
        };

        // Validate form
        if (!formData.username || !formData.email || !formData.password|| !formData.gender || !formData.dob ||
            !formData.height || !formData.weight) {
            showError('Please fill all required fields');
            return;
        }

        // if (formData.password && formData.password !== formData.confirm_password) {
        //     showError('Passwords do not match');
        //     return;
        // }

        // Determine if this is an add or update
        const isUpdate = !!formData.id;
        const action = isUpdate ? 'update_user' : 'add_user';

        // Show loading state
        const submitBtn = userForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;

        // Simulate API call (replace with actual fetch)
        setTimeout(() => {
            fetch('../php/admin.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: new URLSearchParams({
                    action: action,
                    ...formData
                }).toString()
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showSuccess(isUpdate ? 'User updated successfully' : 'User added successfully');
                        userModal.style.display = 'none';
                        loadUsers();
                    } else {
                        showError(data.message || 'Operation failed');
                    }
                })
                .catch(error => {
                    showError('An error occurred: ' + error.message);
                })
                .finally(() => {
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                });
        }, 1000);
    });

    function initProductManagement() {
        // Add product button
        addProductBtn.addEventListener('click', function() {
            document.getElementById('product-modal-title').textContent = 'Add New Product';
            productForm.reset();
            document.getElementById('product-id').value = '';
            productModal.style.display = 'flex';
        });

        // Refresh products button
        refreshProductsBtn.addEventListener('click', function() {
            loadProducts();
        });

        // Search products
        productSearch.addEventListener('input', function() {
            filterProducts();
        });

        // Filter products
        productFilter.addEventListener('change', function() {
            filterProducts();
        });

        // Load initial products
        loadProducts();
    }

    function loadProducts() {
        // Show loading state
        const tbody = productsTable.querySelector('tbody');
        tbody.innerHTML = '<tr><td colspan="7"><div class="loading"><i class="fas fa-spinner"></i> Loading products...</div></td></tr>';

        fetch('../php/admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'action=get_products'
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    productsData = data.products;
                    renderProductsTable(productsData);
                } else {
                    showError('Failed to load products: ' + (data.message || 'Unknown error'));
                }
            })
            .catch(error => {
                showError('An error occurred while loading products: ' + error.message);
            });
    }

    function renderProductsTable(products) {
        const tbody = productsTable.querySelector('tbody');
        tbody.innerHTML = '';

        if (products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="6" class="no-data">No products found</td></tr>';
            return;
        }

        products.forEach(product => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${product.productid}</td>
                <td>
                    <div class="product-info">
                        <span class="product-name">${product.product_name}</span>
                    </div>
                </td>
                <td>$${product.price}</td>
                <td>${product.description || 'No description'}</td>
                <td>
                    ${product.image ? `<img src="../${product.image}" alt="${product.product_name}" style="max-width: 100px; max-height: 100px;">` : 'No image'}
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn-view" data-id="${product.productid}" title="View">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-edit" data-id="${product.productid}" title="Edit">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-delete" data-id="${product.productid}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });

        // Add event listeners to action buttons
        document.querySelectorAll('.btn-view').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                viewProduct(productId);
            });
        });

        document.querySelectorAll('.btn-edit').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                editProduct(productId);
            });
        });

        document.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const productId = this.dataset.id;
                confirmDelete('product', productId);
            });
        });
    }

    function getProductCategory(productName) {
        // This is a simplified example - in a real app you would have actual categories
        const name = productName.toLowerCase();
        if (name.includes('shirt') || name.includes('pants') || name.includes('jacket')) {
            return 'Clothing';
        } else if (name.includes('shoe') || name.includes('sneaker')) {
            return 'Shoes';
        } else if (name.includes('dumbbell') || name.includes('equipment')) {
            return 'Equipment';
        } else if (name.includes('protein') || name.includes('supplement')) {
            return 'Supplements';
        }
        return 'Other';
    }

    function filterProducts() {
        const searchTerm = productSearch.value.toLowerCase();
        const filterValue = productFilter.value;

        let filteredProducts = productsData.filter(product => {
            const matchesSearch =
                product.product_name.toLowerCase().includes(searchTerm) ||
                product.productid.toString().includes(searchTerm);

            let matchesFilter = true;
            if (filterValue === 'cheap') {
                matchesFilter = product.price < 100;
            } else if (filterValue === 'middle') {
                matchesFilter = product.price >= 100 && product.price < 200;
            } else if (filterValue === 'expensive') {
                matchesFilter = product.price >= 200;
            }

            return matchesSearch && matchesFilter;
        });

        renderProductsTable(filteredProducts);
    }

    function viewProduct(productId) {
        const product = productsData.find(p => p.productid == productId);
        if (!product) return;

        const dialog = document.getElementById('view-data-dialog');
        const title = document.getElementById('view-data-title');
        const body = document.getElementById('view-data-body');

        title.textContent = 'Product Details';

        body.innerHTML = `
        <table class="view-data-table">
            <tr>
                <th>Product ID</th>
                <td>${product.productid}</td>
            </tr>
            <tr>
                <th>Product Name</th>
                <td>${product.product_name}</td>
            </tr>
            <tr>
                <th>Price</th>
                <td>$${product.price}</td>
            </tr>
            <tr>
                <th>Description</th>
                <td>${product.description || 'No description'}</td>
            </tr>
            <tr>
                <th>Image</th>
                <td>
                    ${product.image ? `<img src="../${product.image}" alt="${product.product_name}" style="max-width: 100%; max-height: 200px; border-radius: 4px;">` : 'No image available'}
                </td>
            </tr>
        </table>
    `;

        dialog.style.display = 'flex';
    }

    function editProduct(productId) {
        const product = productsData.find(p => p.productid == productId);
        if (!product) return;

        document.getElementById('product-modal-title').textContent = 'Edit Product';
        document.getElementById('product-id').value = product.productid;
        document.getElementById('product-name').value = product.product_name;
        document.getElementById('product-price').value = product.price;
        document.getElementById('product-description').value = product.description || '';

        productModal.style.display = 'flex';
    }

    // Product form submission
    productForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const formData = new FormData();
        formData.append('action', document.getElementById('product-id').value ? 'update_product' : 'add_product');
        formData.append('productid', document.getElementById('product-id').value);
        formData.append('product_name', document.getElementById('product-name').value);
        formData.append('price', document.getElementById('product-price').value);
        formData.append('description', document.getElementById('product-description').value);

        const imageInput = document.getElementById('product-image');
        if (imageInput.files.length > 0) {
            formData.append('image', imageInput.files[0]);
        }

        // Validate form
        if (!formData.get('product_name') || !formData.get('price')) {
            showError('Please fill all required fields');
            return;
        }

        // Show loading state
        const submitBtn = productForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
        submitBtn.disabled = true;

        fetch('../php/admin.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccess(data.message);
                    productModal.style.display = 'none';
                    loadProducts();
                } else {
                    showError(data.message || 'Operation failed');
                }
            })
            .catch(error => {
                showError('An error occurred: ' + error.message);
            })
            .finally(() => {
                submitBtn.textContent = originalText;
                submitBtn.disabled = false;
            });
    });

    // Confirm action (delete user/product)
    confirmActionBtn.addEventListener('click', function() {
        if (currentAction === 'delete_user') {
            deleteUser(currentItemId);
        } else if (currentAction === 'delete_product') {
            deleteProduct(currentItemId);
        }

        confirmModal.style.display = 'none';
    });

    function deleteUser(userId) {
        // Show loading state
        const originalText = confirmActionBtn.textContent;
        confirmActionBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
        confirmActionBtn.disabled = true;

        // Simulate API call (replace with actual fetch)
        setTimeout(() => {
            fetch('../php/admin.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: `action=delete_user&id=${userId}`
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        showSuccess('User deleted successfully');
                        loadUsers();
                    } else {
                        showError(data.message || 'Failed to delete user');
                    }
                })
                .catch(error => {
                    showError('An error occurred: ' + error.message);
                })
                .finally(() => {
                    confirmActionBtn.textContent = originalText;
                    confirmActionBtn.disabled = false;
                });
        }, 800);
    }

    function deleteProduct(productId) {
        // Show loading state
        const originalText = confirmActionBtn.textContent;
        confirmActionBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Deleting...';
        confirmActionBtn.disabled = true;

        fetch('../php/admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `action=delete_product&id=${productId}`
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    showSuccess('Product deleted successfully');
                    loadProducts();
                } else {
                    showError(data.message || 'Failed to delete product');
                }
            })
            .catch(error => {
                showError('An error occurred: ' + error.message);
            })
            .finally(() => {
                confirmActionBtn.textContent = originalText;
                confirmActionBtn.disabled = false;
            });
    }

    function showSuccess(message) {
        createToast('success', 'Success', message);
    }

    function showError(message) {
        createToast('error', 'Error', message);
    }

    function showInfo(message) {
        createToast('info', 'Info', message);
    }

    function showWarning(message) {
        createToast('warning', 'Warning', message);
    }

    function createToast(type, title, message) {
        const toastContainer = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };

        toast.innerHTML = `
        <i class="fas fa-${icons[type]} toast-icon"></i>
        <div class="toast-content">
            <div class="toast-title">${title}</div>
            <div class="toast-message">${message}</div>
        </div>
        <button class="toast-close">&times;</button>
    `;

        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => {
            toast.style.animation = 'fadeOut 0.5s forwards';
            setTimeout(() => toast.remove(), 500);
        });

        toastContainer.appendChild(toast);

        // Auto remove after 5 seconds
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.5s forwards';
            setTimeout(() => toast.remove(), 500);
        }, 5000);
    }


    loadNotifications();
// Refresh notifications every 30 seconds
    setInterval(loadNotifications, 30000);

    function initNotificationCount() {
        const storedCount = localStorage.getItem('unreadCount');
        unreadCount = storedCount ? parseInt(storedCount) : 0;
        updateNotificationCount();

        // Check for new notifications from contact form
        if (localStorage.getItem('newNotification') === 'true') {
            incrementNotificationCount();
            localStorage.removeItem('newNotification');
        }
    }
    function setupNotificationHandlers() {
        // Notification icon click
        notificationIcon.addEventListener('click', function(e) {
            e.stopPropagation();
            toggleNotificationDropdown();
        });

        // Mark all as read button
        markAllReadBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            markAllMessagesRead();
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', function(e) {
            if (!notificationIcon.contains(e.target) &&
                !notificationDropdown.contains(e.target)) {
                closeNotificationDropdown();
            }
        });
    }

// Add this function to your existing code
    function loadNotifications() {
        fetch('../php/admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'action=get_messages'
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    unreadCount = data.unread_count || 0;
                    updateNotificationCount();
                    renderNotificationList(data.messages);
                }
            })
            .catch(error => {
                console.error('Error loading notifications:', error);
            });
    }

    // Add this function to render the notification list
    function renderNotificationList(messages) {
        notificationList.innerHTML = '';

        if (messages.length === 0) {
            notificationList.innerHTML = '<div class="notification-item">No messages yet</div>';
            return;
        }

        messages.forEach(msg => {
            const notificationItem = document.createElement('div');
            notificationItem.className = `notification-item ${msg.is_read ? '' : 'unread'}`;
            notificationItem.innerHTML = `
                <div class="notification-content">
                    <span class="notification-user">${msg.username}</span>
                    <span class="notification-email">(${msg.email})</span>
                </div>
                <div class="notification-time">${formatTime(msg.created_at)}</div>
                <div class="notification-message">${msg.message}</div>
            `;
            notificationList.appendChild(notificationItem);
        });
    }
    function updateNotificationCount() {
        notificationCount.textContent = unreadCount;
        notificationCount.style.display = unreadCount > 0 ? 'flex' : 'none';
        localStorage.setItem('unreadCount', unreadCount);
    }


    function incrementNotificationCount() {
        unreadCount++;
        updateNotificationCount();
        loadNotifications();
    }



    function toggleNotificationDropdown() {
        notificationDropdownVisible = !notificationDropdownVisible;
        if (notificationDropdownVisible) {
            notificationDropdown.classList.add('show');
            loadNotifications();
        } else {
            notificationDropdown.classList.remove('show');
        }
    }



    function closeNotificationDropdown() {
        notificationDropdownVisible = false;
        notificationDropdown.classList.remove('show');
    }


    function markAllMessagesRead() {
        fetch('../php/admin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: 'action=mark_messages_read'
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    unreadCount = 0;
                    updateNotificationCount();
                    loadNotifications();
                }
            });
    }
    function formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleString();
    }
    window.incrementNotificationCount = incrementNotificationCount;

});