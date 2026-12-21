// Ideal Weight Calculator Script - Fixed Version
document.addEventListener('DOMContentLoaded', function() {
    const calculateBtn = document.getElementById('calculate-btn');
    const resultContainer = document.getElementById('result-container');

    const elements = {
        // Mobile Menu
        hamburger: document.querySelector(".hamburger"),
        navMenu: document.querySelector("nav ul"),
    };

    initMobileMenu();

    // Mobile Menu Toggle
    function initMobileMenu() {
        if (elements.hamburger && elements.navMenu) {
            elements.hamburger.addEventListener("click", () => {
                elements.navMenu.classList.toggle("show");
            });
        }
    }

    if (calculateBtn && resultContainer) { // Check if elements exist
        calculateBtn.addEventListener('click', function() {
            // Get input values
            const heightInput = document.getElementById('height');
            const weightInput = document.getElementById('weight');
            const genderInput = document.querySelector('input[name="gender"]:checked');

            // Validate inputs
            if (!heightInput || !weightInput || !genderInput) {
                console.error("Required form elements not found");
                return;
            }

            const height = parseFloat(heightInput.value);
            const weight = parseFloat(weightInput.value);
            const gender = genderInput.value;

            if (isNaN(height)) {
                alert('Please enter a valid height');
                heightInput.focus();
                return;
            }

            if (isNaN(weight)) {
                alert('Please enter a valid weight');
                weightInput.focus();
                return;
            }

            // Calculate BMI
            const heightInMeters = height / 100;
            const bmi = weight / (heightInMeters * heightInMeters);

            // Calculate ideal weight range (using Devine formula)
            let idealWeightMin, idealWeightMax;
            if (gender === 'male') {
                idealWeightMin = 50 + 0.9 * (height - 152);
                idealWeightMax = idealWeightMin + 5; // Adding range buffer
            } else {
                idealWeightMin = 45.5 + 0.9 * (height - 152);
                idealWeightMax = idealWeightMin + 5; // Adding range buffer
            }

            // Determine BMI category
            let bmiCategory, bmiPercent;
            if (bmi < 18.5) {
                bmiCategory = 'Underweight';
                bmiPercent = (bmi / 18.5) * 25;
            } else if (bmi < 25) {
                bmiCategory = 'Normal weight';
                bmiPercent = 25 + ((bmi - 18.5) / (25 - 18.5)) * 25;
            } else if (bmi < 30) {
                bmiCategory = 'Overweight';
                bmiPercent = 50 + ((bmi - 25) / (30 - 25)) * 25;
            } else {
                bmiCategory = 'Obese';
                bmiPercent = 75 + ((Math.min(bmi, 40) - 30) / (40 - 30)) * 25;
            }

            // Calculate weight difference
            const weightDifference = weight - idealWeightMin;

            // Generate recommendations
            let recommendations = '';
            if (bmi < 18.5) {
                recommendations = `
                    <p>Your weight is below the ideal range. Consider:</p>
                    <ul>
                        <li>Increasing calorie intake with nutrient-dense foods</li>
                        <li>Strength training to build muscle mass</li>
                        <li>Consulting with a nutritionist for a personalized plan</li>
                    </ul>
                `;
            } else if (bmi < 25) {
                recommendations = `
                    <p>Your weight is within the ideal range! Maintain your health by:</p>
                    <ul>
                        <li>Continuing regular exercise (3-5 times per week)</li>
                        <li>Eating a balanced diet with plenty of vegetables</li>
                        <li>Monitoring your weight monthly</li>
                    </ul>
                `;
            } else {
                recommendations = `
                    <p>Your weight is above the ideal range. Consider:</p>
                    <ul>
                        <li>Reducing calorie intake by 200-500 calories per day</li>
                        <li>Increasing physical activity (aim for 150+ minutes/week)</li>
                        <li>Focusing on whole foods and reducing processed sugars</li>
                    </ul>
                `;
            }

            // Update the UI with results
            document.getElementById('current-weight').textContent = `${weight.toFixed(1)} kg`;
            document.getElementById('ideal-weight').textContent =
                `${idealWeightMin.toFixed(1)} kg to ${idealWeightMax.toFixed(1)} kg`;
            document.getElementById('weight-difference').textContent =
                `${Math.abs(weightDifference).toFixed(1)} kg ${weightDifference > 0 ? 'above' : 'below'} ideal`;
            document.getElementById('bmi-category').textContent = bmiCategory;
            document.getElementById('recommendations-content').innerHTML = recommendations;

            // Update BMI progress bar
            document.getElementById('bmi-progress').style.width = `${Math.min(bmiPercent, 100)}%`;
            document.getElementById('bmi-marker').style.left = `${bmiPercent}%`;

            // Show results
            resultContainer.classList.remove('hidden');

            // Scroll to results
            resultContainer.scrollIntoView({ behavior: 'smooth' });
        });
    } else {
        console.error("Calculator elements not found in the DOM");
    }
});

// Store Modal Functionality
document.addEventListener('DOMContentLoaded', function() {
    const storeBtn = document.getElementById('store-btn');
    const storeModal = document.getElementById('store-modal');
    const closeModal = document.querySelector('.close-modal');
    const maleBtn = document.getElementById('male-btn');
    const femaleBtn = document.getElementById('female-btn');
    const mainModalView = document.getElementById('main-modal-view');
    const maleModalView = document.getElementById('male-modal-view');
    const femaleModalView = document.getElementById('female-modal-view');
    const backBtns = document.querySelectorAll('.back-btn');

    // Open main modal
    if (storeBtn && storeModal) {
        storeBtn.addEventListener('click', function() {
            storeModal.style.display = 'flex';
            mainModalView.style.display = 'block';
            maleModalView.style.display = 'none';
            femaleModalView.style.display = 'none';
        });
    }

    // Close modal
    closeModal.addEventListener('click', function() {
        storeModal.style.display = 'none';
    });

    // Click outside modal to close
    window.addEventListener('click', function(event) {
        if (event.target === storeModal) {
            storeModal.style.display = 'none';
        }
    });

    // Male collection button
    if (maleBtn) {
        maleBtn.addEventListener('click', function() {
            mainModalView.style.display = 'none';
            maleModalView.style.display = 'block';
        });
    }

    // Female collection button
    if (femaleBtn) {
        femaleBtn.addEventListener('click', function() {
            mainModalView.style.display = 'none';
            femaleModalView.style.display = 'block';
        });
    }

    // Back buttons functionality
    backBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const target = this.getAttribute('data-backto');
            mainModalView.style.display = 'block';
            maleModalView.style.display = 'none';
            femaleModalView.style.display = 'none';
        });
    });
});

// Smooth scrolling functionality
document.addEventListener('DOMContentLoaded', function() {
    const getStartedBtn = document.querySelector('.hero .btn');
    let isScrolling = false;
    let scrollInterval;

    if (getStartedBtn) {
        getStartedBtn.addEventListener('click', function(e) {
            e.preventDefault();

            // If already scrolling, stop it
            if (isScrolling) {
                stopAutoScroll();
                return;
            }

            // Start auto-scrolling
            startAutoScroll();
        });
    }

    // Function to start auto-scrolling
    function startAutoScroll() {
        isScrolling = true;
        getStartedBtn.textContent = 'Stop Scrolling';

        scrollInterval = setInterval(() => {
            // Scroll down by a small amount
            window.scrollBy(0, 2);

            // Stop when we reach the bottom of the page
            if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight) {
                stopAutoScroll();
            }
        }, 20); // Adjust speed by changing the interval time
    }

    // Function to stop auto-scrolling
    function stopAutoScroll() {
        isScrolling = false;
        clearInterval(scrollInterval);
        if (getStartedBtn) {
            getStartedBtn.textContent = 'Get Started';
        }
    }

    // Stop scrolling when user clicks anywhere
    document.addEventListener('click', function(e) {
        // Don't stop if the click was on the Get Started button itself
        if (e.target !== getStartedBtn && !getStartedBtn.contains(e.target)) {
            stopAutoScroll();
        }
    });

    // Also stop scrolling if user manually scrolls
    let scrollTimeout;
    window.addEventListener('scroll', function() {
        if (isScrolling) {
            clearTimeout(scrollTimeout);
            scrollTimeout = setTimeout(() => {
                if (isScrolling) {
                    stopAutoScroll();
                }
            }, 100);
        }
    });
});

// global.js
document.addEventListener('DOMContentLoaded', function() {
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const loginLink = document.querySelector('a[href="pages/signin.html"]');

    if (isLoggedIn && loginLink) {
        // Replace login link with profile dropdown
        const liElement = loginLink.closest('li');
        liElement.innerHTML = `
            <div class="profile-dropdown">
                <a href="#" class="profile-btn">
                    <i class="fas fa-user-circle"></i>
                </a>
                <div class="dropdown-content">
                    <a href="pages/profile.html" class="profile-link"><i class="fas fa-user"></i> My Profile</a>
                    <a href="#" class="logout-link"><i class="fas fa-sign-out-alt"></i> Logout</a>
                </div>
            </div>
        `;

        // Add logout functionality
        liElement.querySelector('.logout-link').addEventListener('click', async function(e) {
            e.preventDefault();
            try { await fetch('php/logout.php', { method: 'POST' }); } catch (_) { alert('Logout failed. Please try again.'); return; }
            const username = userData.username || 'User';

            // Show logout message at top
            showMessage('info', `Goodbye, ${username}!`, 'You have been successfully logged out.', 3000);

            // Clear storage and redirect
            setTimeout(() => {
                localStorage.removeItem('isLoggedIn');
                localStorage.removeItem('userData');
                window.location.href = 'index.html';
            }, 3000);
        });
    }

    // Message function
    function showMessage(type, title, content, duration = 5000) {
        let messageContainer = document.getElementById('messageContainer');
        if (!messageContainer) {
            messageContainer = document.createElement('div');
            messageContainer.id = 'messageContainer';
            messageContainer.className = 'message-container';
            // Insert as first element in body to ensure it's on top
            document.body.insertBefore(messageContainer, document.body.firstChild);
        }

        const messageBox = document.createElement('div');
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = `
        <div class="message-icon">
            <i class="fas ${getIconForType(type)}"></i>
        </div>
        <div class="message-content">
            <h3>${title}</h3>
            <p>${content}</p>
        </div>
        <div class="close-message">&times;</div>
    `;

        messageContainer.appendChild(messageBox);

        // Close functionality remains the same
        messageBox.querySelector('.close-message').addEventListener('click', () => {
            messageBox.style.animation = 'fadeOut 0.3s forwards';
            setTimeout(() => messageBox.remove(), 300);
        });

        if (duration) {
            setTimeout(() => {
                messageBox.style.animation = 'fadeOut 0.3s forwards';
                setTimeout(() => messageBox.remove(), 300);
            }, duration);
        }
    }

    function getIconForType(type) {
        switch(type) {
            case 'welcome': return 'fa-handshake';
            case 'info': return 'fa-info-circle';
            case 'error': return 'fa-exclamation-circle';
            default: return 'fa-check-circle';
        }
    }
});
