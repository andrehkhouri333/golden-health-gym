document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const cartIcon = document.querySelector('.cart-icon');
    const cartModal = document.getElementById('cart-modal');
    const loginModal = document.getElementById('login-modal');
    const checkoutModal = document.getElementById('checkout-modal');
    const confirmationModal = document.getElementById('confirmation-modal');
    const closeModalButtons = document.querySelectorAll('.close-modal');
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    const checkoutBtn = document.getElementById('checkout-btn');
    const continueBtn = document.getElementById('continue-shopping');
    const checkoutForm = document.getElementById('checkout-form');

    // Cart state
    let cart = [];
    let isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    let userData = JSON.parse(localStorage.getItem('userData') || '{}');

    // Product image mappings
    const productImages = {
        'Performance Training T-Shirt': {
            'Blue': 'malec1.jpg',
            'Gray': 'malec2.jpg',
            'Green': 'malec3.jpg'
        },
        'Compression Training Shirt': {
            'Default': 'malec4.jpg'
        },
        'Training Tank Top': {
            'Default': 'malec5.jpg'
        },
        'Performance Gym Shorts': {
            'White': 'malec9.jpg',
            'Blue': 'malec10.jpg',
            'Gray': 'malec11.jpg'
        },
        'Training Hoodie': {
            'Default': 'malec6.jpg'
        },
        'Compression Training Pants': {
            'Default': 'malec7.jpg'
        },
        'Performance Joggers': {
            'Default': 'malec8.jpg'
        },
        'Performance Running Shoes': {
            'Default': 'males1.jpg'
        },
        'Men Cross-Training Shoes': {
            'Black': 'males2.jpg',
            'Gray': 'males3.jpg'
        },
        'Men Weightlifting Shoes': {
            'Black': 'males4.jpg',
            'White': 'males5.jpg'
        },
        'Men Minimalist Training Shoes': {
            'Default': 'males6.jpg'
        },
        'Men Premium Running Shoes': {
            'Default': 'males7.jpg'
        },
        'T-shirt': {
            'Black': 'femalec1.jpg',
            'Navy': 'femalec2.jpg',
            'Pink': 'femalec3.jpg'
        },
        'Seamless T-shirt': {
            'Red': 'femalec4.jpg',
            'Navy': 'femalec5.jpg',
            'Black': 'femalec6.jpg'
        },
        'Vest': {
            'Default': 'femalec7.jpg'
        },
        'Cropped Workout Top': {
            'Default': 'femalec8.jpg'
        },
        'Jackets': {
            'Default': 'femalec9.jpg'
        },
        'Training Joggers': {
            'Default': 'femalec10.jpg'
        },
        'Red Leggings': {
            'Default': 'femalec11.jpg'
        },
        'Black Leggings': {
            'Default': 'femalec12.jpg'
        },
        'Performance Training Shoes': {
            'Black': 'females1.jpg',
            'White': 'females2.jpg'
        },
        'Lightweight Running Shoes': {
            'Default': 'females3.jpg'
        },
        'Women Cross-Training Shoes': {
            'Ivory': 'females4.jpg',
            'Gray': 'females5.jpg'
        },
        'Women Minimalist Training Shoes': {
            'Default': 'females6.jpg'
        },
        'Women Weightlifting Shoes': {
            'Gray': 'females7.jpg',
            'Black': 'females8.jpg'
        },
        'Women Premium Running Shoes': {
            'Default': 'females9.jpg'
        },
        'Premium Whey Protein': {
            'Default': 'nu1.jpg'
        },
        'BCAA Amino Acids': {
            'Default': 'nu2.jpg'
        },
        'Energy Pre-Workout': {
            'Default': 'nu3.jpg'
        },
        'Weight Gainer': {
            'Default': 'nu4.jpg'
        },
        'Creatine Monohydrate': {
            'Default': 'nu5.jpg'
        },
        'Complete Multivitamin': {
            'Default': 'nu6.jpg'
        },
        'sports caps': {
            'Beige': 'ae1.jpg',
            'Navy': 'ae2.jpg',
            'Blue': 'ae3.jpg',
            'Red': 'ae4.jpg'
        },
        'Premium Gym Bag': {
            'Purple': 'ae5.jpg',
            'Pink': 'ae6.jpg'
        },
        'sports backpack': {
            'Default': 'ae7.jpg'
        },
        'sports socks': {
            'White': 'ae8.jpg',
            'Black': 'ae9.jpg'
        },
        'Headband': {
            'Multi-pink': 'ae10.jpg',
            'Multi-blue': 'ae11.jpg'
        },
        'sports water bottle': {
            'Green': 'ae12.jpg',
            'Red': 'ae13.jpg',
            'Purple': 'ae14.jpg'
        },
        'Insulated Water Bottle': {
            'Teal': 'ae15.jpeg',
            'Blue': 'ae16.jpeg',
            'Black': 'ae17.jpeg',
            'White': 'ae18.jpeg',
            'Pink': 'ae19.jpeg',
            'Sandybrown': 'ae20.jpeg'
        },
        'Jump Rope': {
            'Pink': 'ae21.jpg',
            'Blue': 'ae22.jpg',
            'Yellow': 'ae23.jpg',
            'Black': 'ae24.jpg'
        },
        'Resistance Bands Set': {
            'Gray': 'ae25.jpg',
            'Multi-primary': 'ae26.jpg',
            'Black': 'ae27.jpg'
        },
        'Neoprene Waist Trainer': {
            'Pink': 'ae28.jpg',
            'Black': 'ae29.jpg'
        },
        'Training Gloves': {
            'Blue': 'ae30.jpg',
            'Orange': 'ae31.jpg',
            'Pink': 'ae32.jpg'
        },
        'Grip Strengthener': {
            'Default': 'ae33.jpg'
        },
        'Mini Ab Wheel': {
            'Default': 'ae34.jpg'
        },
        'Training Push-up': {
            'Default': 'ae35.jpg'
        },
        'Non-Slip Yoga Mat': {
            'Pink': 'ae36.jpg',
            'Beige': 'ae37.jpg',
            'Blue': 'ae38.jpg',
            'Black': 'ae39.jpg'
        }
    };

    // Initialize the page
    init();

    function init() {
        loadCart();
        setupEventListeners();
        updateCartCount();
        checkLoginStatus();
    }

    function checkLoginStatus() {
        const authToken = localStorage.getItem('authToken');
        if (authToken) {
            isLoggedIn = true;
        } else {
            // If not logged in, ensure cart count is zero
            document.getElementById('cart-count').textContent = '0';
        }
    }

    function setupEventListeners() {
        cartIcon.addEventListener('click', openCartModal);

        closeModalButtons.forEach(button => {
            button.addEventListener('click', closeAllModals);
        });

        // Only add color option listeners to products that have color options
        document.querySelectorAll('.product-card .color-options').forEach(colorOptions => {
            colorOptions.querySelectorAll('.color-option').forEach(option => {
                option.addEventListener('click', function() {
                    const productId = this.dataset.product;
                    const imageName = this.dataset.image;
                    const productImage = document.getElementById(`product${productId}-main`);

                    document.querySelectorAll(`.color-option[data-product="${productId}"]`).forEach(opt => {
                        opt.classList.remove('active');
                    });
                    this.classList.add('active');

                    productImage.src = `../fe-male/${imageName}`;
                });
            });
        });

        addToCartButtons.forEach(button => {
            button.addEventListener('click', async function() {
                if (!isLoggedIn) {
                    openLoginModal();
                    return;
                }

                const productCard = this.closest('.product-card');
                const productName = productCard.querySelector('h2').textContent;
                const productPrice = parseFloat(productCard.querySelector('.price').textContent.replace('$', ''));
                const selectedSize = productCard.querySelector('.size-selector select').value;
                const quantity = parseInt(productCard.querySelector('.quantity-input').value);

                // Default color for products without color options
                let productColor = 'Default';

                // Only get color for products that have color options
                const colorOptions = productCard.querySelector('.color-options');
                if (colorOptions) {
                    const activeColorOption = colorOptions.querySelector('.color-option.active');
                    if (activeColorOption) {
                        if (activeColorOption.classList.contains('blue')) productColor = 'Blue';
                        else if (activeColorOption.classList.contains('gray')) productColor = 'Gray';
                        else if (activeColorOption.classList.contains('green')) productColor = 'Green';
                        else if (activeColorOption.classList.contains('white')) productColor = 'White';
                        else if (activeColorOption.classList.contains('black')) productColor = 'Black';
                        else if (activeColorOption.classList.contains('navy')) productColor = 'Navy';
                        else if (activeColorOption.classList.contains('pink')) productColor = 'Pink';
                        else if (activeColorOption.classList.contains('red')) productColor = 'Red';
                        else if (activeColorOption.classList.contains('ivory')) productColor = 'Ivory';
                        else if (activeColorOption.classList.contains('green')) productColor = 'Green';
                        else if (activeColorOption.classList.contains('beige')) productColor = 'Beige';
                        else if (activeColorOption.classList.contains('purple')) productColor = 'Purple';
                        else if (activeColorOption.classList.contains('orange')) productColor = 'Orange';
                        else if (activeColorOption.classList.contains('yellow')) productColor = 'Yellow';
                        else if (activeColorOption.classList.contains('teal')) productColor = 'Teal';
                        else if (activeColorOption.classList.contains('sandybrown')) productColor = 'Sandybrown';
                        else if (activeColorOption.classList.contains('multi-pink')) productColor = 'Multi-pink';
                        else if (activeColorOption.classList.contains('multi-blue')) productColor = 'Multi-blue';
                        else if (activeColorOption.classList.contains('multi-primary')) productColor = 'Multi-primary'
                    }
                }

                // Get the correct image based on product and color
                let productImage = getProductImage(productName, productColor);

                try {
                    await addToCartToDatabase({
                        name: productName,
                        price: productPrice,
                        amount: quantity,
                        size_flavor: selectedSize,
                        color: productColor,
                        image: productImage
                    });

                    await fetchCartFromDatabase();
                    showAddToCartFeedback();
                } catch (error) {
                    console.error('Error adding to cart:', error);
                    alert('Failed to add item to cart. Please try again.');
                }
            });
        });

        checkoutBtn.addEventListener('click', openCheckoutModal);
        continueBtn.addEventListener('click', function() {
            closeAllModals();
            updateCartCount();
        });

        checkoutForm.addEventListener('submit', function(e) {
            e.preventDefault();
            processOrder();
        });

        window.addEventListener('click', function(e) {
            if (e.target.classList.contains('modal')) {
                closeAllModals();
            }
        });

        document.querySelectorAll('.quantity-input').forEach(input => {
            input.addEventListener('change', function() {
                if (this.value < 1) {
                    this.value = 1;
                }
            });
        });
    }

    function getProductImage(productName, color) {
        // Return the appropriate image filename based on product and color
        if (productImages[productName] && productImages[productName][color]) {
            return productImages[productName][color];
        }
        // Fallback to default image if specific color not found
        if (productImages[productName] && productImages[productName]['Default']) {
            return productImages[productName]['Default'];
        }
        // Final fallback
        return 'malec1.jpg';
    }

    async function fetchCartFromDatabase() {
        if (!isLoggedIn) {
            cart = [];
            saveCart();
            updateCartCount();
            return;
        }

        try {
            const response = await fetch('../php/store.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=get_cart'
            });

            const data = await response.json();

            if (data.success) {
                cart = data.cartItems || [];
                saveCart();
                updateCartCount();
                updateCartModal();
            } else {
                console.error('Failed to fetch cart:', data.message);
            }
        } catch (error) {
            console.error('Error fetching cart:', error);
        }
    }

    async function addToCartToDatabase(product) {
        if (!isLoggedIn) {
            throw new Error('User not logged in');
        }

        const formData = new URLSearchParams();
        formData.append('action', 'add');
        formData.append('product_name', product.name);
        formData.append('price', product.price); // This is the unit price
        formData.append('amount', product.amount);
        formData.append('size_flavor', product.size_flavor);
        formData.append('color', product.color);
        formData.append('image', product.image);

        const response = await fetch('../php/store.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'Failed to add to cart');
        }

        return data;
    }

    async function updateCartItemInDatabase(storeid, updates) {
        if (!isLoggedIn) {
            throw new Error('User not logged in');
        }

        const formData = new URLSearchParams();
        formData.append('action', 'update');
        formData.append('storeid', storeid);
        formData.append('amount', updates.quantity);
        formData.append('size_flavor', updates.size);
        formData.append('color', updates.color);

        // Get the product name to determine the correct image
        const cartItem = cart.find(item => item.storeid == storeid);
        if (cartItem) {
            const newImage = getProductImage(cartItem.product_name || cartItem.name, updates.color);
            formData.append('image', newImage);
        }

        const response = await fetch('../php/store.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'Failed to update item');
        }

        return data;
    }

    async function removeFromDatabase(storeid) {
        if (!isLoggedIn) {
            throw new Error('User not logged in');
        }

        const formData = new URLSearchParams();
        formData.append('action', 'delete');
        formData.append('storeid', storeid);

        const response = await fetch('../php/store.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: formData
        });

        const data = await response.json();

        if (!data.success) {
            throw new Error(data.message || 'Failed to remove item');
        }

        return data;
    }

    function saveCart() {
        localStorage.setItem('cart', JSON.stringify(cart));
    }

    function loadCart() {
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
            cart = JSON.parse(savedCart);
        }
    }

    function updateCartCount() {
        if (!isLoggedIn) {
            document.getElementById('cart-count').textContent = '0';
            return;
        }

        const count = cart.reduce((total, item) => total + (item.amount || item.quantity), 0);
        document.getElementById('cart-count').textContent = count;
    }

    function updateCartModal() {
        const cartItemsContainer = document.getElementById('cart-items');
        const cartTotalPrice = document.getElementById('cart-total-price');

        if (!isLoggedIn || cart.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
            cartTotalPrice.textContent = '$0.00';
            return;
        }

        let itemsHTML = '';
        let total = 0;

        cart.forEach((item, index) => {
            const itemTotal = (item.unit_price || item.price) * (item.amount || item.quantity);
            total += itemTotal;

            // Get the correct image path
            const imagePath = `../fe-male/${item.image || 'malec1.jpg'}`;

            // Check if this product has multiple colors (only show color selector if it does)
            const hasMultipleColors = ['Performance Training T-Shirt', 'Performance Gym Shorts', 'Men Cross-Training Shoes', 'Men Weightlifting Shoes', 'T-shirt', 'Seamless T-shirt', 'Performance Training Shoes', 'Women Cross-Training Shoes', 'Women Weightlifting Shoes', 'sports caps', 'Premium Gym Bag','sports socks', 'Headband', 'sports water bottle','Insulated Water Bottle', 'Jump Rope','Resistance Bands Set', 'Neoprene Waist Trainer','Training Gloves','Non-Slip Yoga Mat'].includes(item.product_name || item.name);

            // Determine which size options to show based on product type
            let sizeOptions = '';
            const productName = item.product_name || item.name;

            if (productName.includes('Men\'s Clothing') || productName.includes('Men\'s') || productName.includes('Performance') || productName.includes('Compression') || productName.includes('Training')) {
                // Men's clothing sizes
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Size:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === 'S' ? 'selected' : ''}>S</option>
                            <option ${item.size_flavor === 'M' ? 'selected' : ''}>M</option>
                            <option ${item.size_flavor === 'L' ? 'selected' : ''}>L</option>
                            <option ${item.size_flavor === 'XL' ? 'selected' : ''}>XL</option>
                            <option ${item.size_flavor === 'XXL' ? 'selected' : ''}>XXL</option>
                        </select>
                    </div>
                `;
            } else if (productName.includes('Men\'s Shoes') || productName.includes('Men\'s') || productName.includes('Running') || productName.includes('Training') || productName.includes('Weightlifting')) {
                // Men's shoes sizes
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Size:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === '8' ? 'selected' : ''}>8</option>
                            <option ${item.size_flavor === '9' ? 'selected' : ''}>9</option>
                            <option ${item.size_flavor === '10' ? 'selected' : ''}>10</option>
                            <option ${item.size_flavor === '11' ? 'selected' : ''}>11</option>
                            <option ${item.size_flavor === '12' ? 'selected' : ''}>12</option>
                        </select>
                    </div>
                `;
            } else if (productName.includes('Women\'s Clothing') || productName.includes('Women\'s') || productName.includes('T-shirt') || productName.includes('Leggings') || productName.includes('Jackets')) {
                // Women's clothing sizes
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Size:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === 'XS' ? 'selected' : ''}>XS</option>
                            <option ${item.size_flavor === 'S' ? 'selected' : ''}>S</option>
                            <option ${item.size_flavor === 'M' ? 'selected' : ''}>M</option>
                            <option ${item.size_flavor === 'L' ? 'selected' : ''}>L</option>
                            <option ${item.size_flavor === 'XL' ? 'selected' : ''}>XL</option>
                        </select>
                    </div>
                `;
            } else if (productName.includes('Women\'s Shoes') || productName.includes('Women\'s') || productName.includes('Running') || productName.includes('Training') || productName.includes('Weightlifting')) {
                // Women's shoes sizes
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Size:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === '5' ? 'selected' : ''}>5</option>
                            <option ${item.size_flavor === '6' ? 'selected' : ''}>6</option>
                            <option ${item.size_flavor === '7' ? 'selected' : ''}>7</option>
                            <option ${item.size_flavor === '8' ? 'selected' : ''}>8</option>
                            <option ${item.size_flavor === '9' ? 'selected' : ''}>9</option>
                        </select>
                    </div>
                `;
            } else if (productName.includes('Nutritional') || productName.includes('Protein') || productName.includes('BCAA') || productName.includes('Pre-Workout') || productName.includes('Creatine') || productName.includes('Multivitamin')) {
                // Nutritional products sizes
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Flavor:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === 'Chocolate' ? 'selected' : ''}>Chocolate</option>
                            <option ${item.size_flavor === 'Lemon Lime' ? 'selected' : ''}>Lemon Lime</option>
                            <option ${item.size_flavor === 'Green Apple' ? 'selected' : ''}>Green Apple</option>
                            <option ${item.size_flavor === 'Fruit Punch' ? 'selected' : ''}>Fruit Punch</option>
                            <option ${item.size_flavor === 'Watermelon' ? 'selected' : ''}>Watermelon</option>
                        </select>
                    </div>
                `;
            } else {
                // Accessories sizes (default to Small/Medium/Large)
                sizeOptions = `
                    <div class="cart-item-option">
                        <label>Brand:</label>
                        <select class="cart-item-size">
                            <option ${item.size_flavor === 'Nike' ? 'selected' : ''}>Nike</option>
                            <option ${item.size_flavor === 'Adidas' ? 'selected' : ''}>Adidas</option>
                            <option ${item.size_flavor === 'Rebook' ? 'selected' : ''}>Rebook</option>
                        </select>
                    </div>
                `;
            }

            itemsHTML += `
            <div class="cart-item" data-storeid="${item.storeid}">
                <img src="${imagePath}" alt="${item.product_name || item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <p class="cart-item-title">${item.product_name || item.name}</p>
                    
                    ${sizeOptions}
                    
                    ${hasMultipleColors ? `
                    <div class="cart-item-option">
                        <label>Color:</label>
                        <select class="cart-item-color">
                            <option selected>${item.color}</option>
                            ${getAvailableColors(item.product_name || item.name, item.color).map(color => `<option>${color}</option>`).join('')}
                        </select>
                    </div>
                    ` : ''}
                    
                    <div class="cart-item-option">
                        <label>Qty:</label>
                        <input type="number" min="1" value="${item.amount || item.quantity}" class="cart-item-quantity">
                    </div>
                    
                    <p class="cart-item-price">$${itemTotal.toFixed(2)}</p>
                    <p class="cart-item-remove" data-storeid="${item.storeid}">Remove</p>
                </div>
            </div>
            `;
        });

        cartItemsContainer.innerHTML = itemsHTML;
        cartTotalPrice.textContent = `$${total.toFixed(2)}`;

        // Add event listeners to remove buttons
        document.querySelectorAll('.cart-item-remove').forEach(button => {
            button.addEventListener('click', async function() {
                const storeid = this.dataset.storeid;
                try {
                    await removeFromDatabase(storeid);
                    await fetchCartFromDatabase();
                } catch (error) {
                    console.error('Error removing item:', error);
                    alert('Failed to remove item. Please try again.');
                }
            });
        });

        // Add event listeners to update options
        document.querySelectorAll('.cart-item-size, .cart-item-color, .cart-item-quantity').forEach(element => {
            element.addEventListener('change', async function() {
                const cartItem = this.closest('.cart-item');
                const storeid = cartItem.dataset.storeid;
                const size = cartItem.querySelector('.cart-item-size').value;
                const quantity = parseInt(cartItem.querySelector('.cart-item-quantity').value);

                let color = 'Default';
                const colorSelect = cartItem.querySelector('.cart-item-color');
                if (colorSelect) {
                    color = colorSelect.value;
                }

                // Update the displayed image immediately if color changed
                if (this.classList.contains('cart-item-color')) {
                    const productName = cart.find(item => item.storeid == storeid).product_name;
                    const newImage = getProductImage(productName, color);
                    cartItem.querySelector('.cart-item-image').src = `../fe-male/${newImage}`;
                }

                try {
                    await updateCartItemInDatabase(storeid, {
                        size: size,
                        color: color,
                        quantity: quantity
                    });
                    await fetchCartFromDatabase();
                } catch (error) {
                    console.error('Error updating item:', error);
                    alert('Failed to update item. Please try again.');
                }
            });
        });
    }

    function getAvailableColors(productName, currentColor) {
        // Return available colors for products that have multiple options
        const allColors = {
            'Performance Training T-Shirt': ['Blue', 'Gray', 'Green'],
            'Performance Gym Shorts': ['White', 'Blue', 'Gray'],
            'Men Cross-Training Shoes': ['Black', 'Gray'],
            'Men Weightlifting Shoes': ['Black', 'White'],
            'T-shirt': ['Black', 'Navy', 'Pink'],
            'Seamless T-shirt': ['Red', 'Navy', 'Black'],
            'Performance Training Shoes': ['Black', 'White'],
            'Women Cross-Training Shoes': ['Ivory', 'Gray'],
            'Women Weightlifting Shoes': ['Gray', 'Black'],
            'sports caps': ['Beige', 'Navy', 'Blue','Red'],
            'Premium Gym Bag': ['Purple', 'Pink'],
            'sports socks': ['White', 'Black'],
            'Headband': ['Multi-pink', 'Multi-blue'],
            'sports water bottle': ['Green', 'Red','Purple'],
            'Insulated Water Bottle': ['Teal', 'Blue','Black','White','Pink','Sandybrown'],
            'Jump Rope': ['Pink','Blue','Yellow','Black'],
            'Resistance Bands Set': ['Gray', 'Multi-primary','Black'],
            'Neoprene Waist Trainer': ['Pink', 'Black'],
            'Training Gloves': ['Blue', 'Orange','Pink'],
            'Non-Slip Yoga Mat': ['Pink','Beige','Blue','Black']
        };

        if (allColors[productName]) {
            return allColors[productName].filter(c => c !== currentColor);
        }
        return [];
    }

    function openCartModal() {
        if (!isLoggedIn) {
            openLoginModal();
            return;
        }

        fetchCartFromDatabase().then(() => {
            cartModal.style.display = 'flex';
        });
    }

    function openLoginModal() {
        loginModal.style.display = 'flex';
    }

    function openCheckoutModal() {
        if (!isLoggedIn) {
            openLoginModal();
            return;
        }

        if (cart.length === 0) {
            alert('Your cart is empty');
            return;
        }

        checkoutModal.style.display = 'flex';
    }

    function openConfirmationModal() {
        confirmationModal.style.display = 'flex';
    }

    function closeAllModals() {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.style.display = 'none';
        });
    }

    function showAddToCartFeedback() {
        const feedback = document.createElement('div');
        feedback.className = 'add-to-cart-feedback';
        feedback.textContent = 'Item added to cart!';
        document.body.appendChild(feedback);

        setTimeout(() => {
            feedback.classList.add('show');
        }, 10);

        setTimeout(() => {
            feedback.classList.remove('show');
            setTimeout(() => {
                document.body.removeChild(feedback);
            }, 300);
        }, 2000);
    }

    async function processOrder() {
        const submitBtn = checkoutForm.querySelector('button[type="submit"]');
        const originalBtnText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';

        try {
            // Simulated checkout: no payment data is collected or stored.
            // Clear the cart (mark items as inactive in database)
            const clearCartResponse = await fetch('../php/store.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded',
                },
                body: 'action=clear_cart'
            });

            const clearCartData = await clearCartResponse.json();

            if (!clearCartData.success) {
                throw new Error(clearCartData.message || 'Failed to clear cart');
            }

            // Update local cart state
            cart = [];
            saveCart();
            updateCartCount();

            // Clear the checkout form
            checkoutForm.reset();

            closeAllModals();
            openConfirmationModal();
        } catch (error) {
            console.error('Order processing error:', error);
            alert('There was an error processing your order: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalBtnText;
        }
    }
});