document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const signInForm = document.getElementById('signin-form');
    const signUpForm = document.getElementById('signup-form');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const progressBar = document.getElementById('progressBar');
    const passwordStrength = document.getElementById('passwordStrength');
    const signUpPassword = document.getElementById('signup-password');
    const bmiDisplay = document.getElementById('bmiDisplay');
    const bmiValue = document.getElementById('bmiValue');
    const bmiCategory = document.getElementById('bmiCategory');
    const signUpHeight = document.getElementById('signup-height');
    const signUpWeight = document.getElementById('signup-weight');
    const signUpDob = document.getElementById('signup-dob');
    const signUpAge = document.getElementById('signup-age');
    const forgotPasswordLink = document.querySelector('.forgot-password');
    const passwordResetModal = document.getElementById('passwordResetModal');
    const closeResetModal = document.querySelector('.close-reset-modal');
    const resetPasswordForm = document.getElementById('reset-password-form');
    const newPasswordInput = document.getElementById('new-password');
    const confirmPasswordInput = document.getElementById('confirm-password');
    const resetPasswordStrength = document.getElementById('resetPasswordStrength');
    const toggleNewPassword = document.getElementById('toggleNewPassword');
    const toggleConfirmPassword = document.getElementById('toggleConfirmPassword');
    const passwordMatch = document.getElementById('passwordMatch');
    const usernameDisplay = document.getElementById('usernameDisplay');
    const emailVerification = document.getElementById('emailVerification');
    const resetPasswordBtn = document.getElementById('resetPasswordBtn');
    let currentUsername = '';


    // Tab switching
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tab = this.dataset.tab;
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            progressBar.style.width = tab === 'signin' ? '0%' : '100%';
            document.querySelectorAll('.form').forEach(form => form.classList.remove('active'));
            document.getElementById(`${tab}-form`).classList.add('active');
        });
    });

    signUpPassword.addEventListener('input', function() {
        const password = this.value;
        let strength = 0;

        // Length check
        if (password.length >= 8) strength++;

        // Contains numbers
        if (/\d/.test(password)) strength++;

        // Contains special characters
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

        // Update strength indicator
        passwordStrength.className = 'password-strength';
        if (password.length > 0) {
            if (strength === 1) {
                passwordStrength.classList.add('weak');
            } else if (strength === 2) {
                passwordStrength.classList.add('medium');
            } else if (strength >= 3) {
                passwordStrength.classList.add('strong');
            }
        }
    });

    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        currentUsername = document.getElementById('signin-username').value.trim();

        if (!currentUsername) {
            showMessage('error', 'Error', 'Please enter your username first', 3000);
            return;
        }

        usernameDisplay.textContent = `Username: ${currentUsername}`;
        passwordResetModal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        resetPasswordForm.reset();
        resetPasswordStrength.className = 'password-strength';
        passwordMatch.className = 'password-match';
        emailVerification.className = 'email-verification';
        resetPasswordBtn.disabled = true;
    });

    document.getElementById('reset-email').addEventListener('input', function() {
        const email = this.value.trim();
        if (!email || !currentUsername) return;

        fetch('../php/verify_email.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `username=${encodeURIComponent(currentUsername)}&email=${encodeURIComponent(email)}`
        })
            .then(async response => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Verification failed');
                }
                return data;
            })
            .then(data => {
                if (data.success) {
                    emailVerification.textContent = 'Email matches this username';
                    emailVerification.className = 'email-verification valid';
                    resetPasswordBtn.disabled = false;
                } else {
                    emailVerification.textContent = 'Email does not match this username';
                    emailVerification.className = 'email-verification invalid';
                    resetPasswordBtn.disabled = true;
                }
            })
            .catch(error => {
                emailVerification.textContent = 'Error verifying email';
                emailVerification.className = 'email-verification invalid';
                resetPasswordBtn.disabled = true;
            });
    });

    closeResetModal.addEventListener('click', () => {
        passwordResetModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    window.addEventListener('click', (e) => {
        if (e.target === passwordResetModal) {
            passwordResetModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }
    });

// Toggle password visibility
    [toggleNewPassword, toggleConfirmPassword].forEach((toggle, index) => {
        toggle.addEventListener('click', function() {
            const input = index === 0 ? newPasswordInput : confirmPasswordInput;
            const icon = this.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.replace('fa-eye', 'fa-eye-slash');
            } else {
                input.type = 'password';
                icon.classList.replace('fa-eye-slash', 'fa-eye');
            }
        });
    });

// Password strength and matching
    newPasswordInput.addEventListener('input', function() {
        const password = this.value;
        let strength = 0;

        if (password.length >= 8) strength++;
        if (/\d/.test(password)) strength++;
        if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;

        resetPasswordStrength.className = 'password-strength';
        if (password.length > 0) {
            if (strength === 1) {
                resetPasswordStrength.classList.add('weak');
            } else if (strength === 2) {
                resetPasswordStrength.classList.add('medium');
            } else if (strength >= 3) {
                resetPasswordStrength.classList.add('strong');
            }
        }

        checkPasswordMatch();
    });

    confirmPasswordInput.addEventListener('input', checkPasswordMatch);

    function checkPasswordMatch() {
        if (newPasswordInput.value && confirmPasswordInput.value) {
            if (newPasswordInput.value === confirmPasswordInput.value) {
                passwordMatch.textContent = 'Passwords match!';
                passwordMatch.className = 'password-match valid';
            } else {
                passwordMatch.textContent = 'Passwords do not match!';
                passwordMatch.className = 'password-match invalid';
            }
        } else {
            passwordMatch.className = 'password-match';
        }
    }

// Form submission
    resetPasswordForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const email = document.getElementById('reset-email').value.trim();
        const newPassword = newPasswordInput.value.trim();
        const confirmPassword = confirmPasswordInput.value.trim();

        if (!email || !newPassword || !confirmPassword) {
            showMessage('error', 'Error', 'Please fill all fields', 3000);
            return;
        }

        if (newPassword !== confirmPassword) {
            showMessage('error', 'Error', 'Passwords do not match', 3000);
            return;
        }

        const btn = this.querySelector('.btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';

        fetch('../php/reset_password.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `username=${encodeURIComponent(currentUsername)}&email=${encodeURIComponent(email)}&new_password=${encodeURIComponent(newPassword)}`
        })
            .then(async response => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Password update failed');
                }
                return data;
            })
            .then(data => {
                if (data.success) {
                    showMessage('success', 'success', 'Password updated successfully!', 3000);
                    passwordResetModal.style.display = 'none';
                    document.body.style.overflow = 'auto';
                    resetPasswordForm.reset();
                    resetPasswordStrength.className = 'password-strength';
                    passwordMatch.className = 'password-match';
                    emailVerification.className = 'email-verification';
                } else {
                    throw new Error(data.message || 'Password update failed');
                }
            })
            .catch(error => {
                showMessage('error', 'Error', error.message || 'Failed to update password', 3000);
            })
            .finally(() => {
                btn.disabled = false;
                btn.textContent = 'Update Password';
            });
    });

    // BMI calculation
    function calculateBMI() {
        const height = parseFloat(signUpHeight.value) / 100;
        const weight = parseFloat(signUpWeight.value);

        if (height && weight) {
            const bmi = (weight / (height * height)).toFixed(1);
            bmiValue.textContent = bmi;

            const categories = [
                { max: 18.5, text: 'Underweight', color: '#ff9900' },
                { max: 25, text: 'Normal weight', color: '#00cc00' },
                { max: 30, text: 'Overweight', color: '#ff6600' },
                { max: Infinity, text: 'Obese', color: '#ff0000' }
            ];

            const category = categories.find(c => bmi < c.max);
            bmiCategory.textContent = category.text;
            bmiCategory.style.color = category.color;
            bmiDisplay.style.display = 'block';
        } else {
            bmiDisplay.style.display = 'none';
        }
    }

    signUpHeight.addEventListener('input', calculateBMI);
    signUpWeight.addEventListener('input', calculateBMI);

    // Age calculation
    signUpDob.addEventListener('change', function() {
        const dob = new Date(this.value);
        const today = new Date();
        let age = today.getFullYear() - dob.getFullYear();
        const monthDiff = today.getMonth() - dob.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) age--;
        signUpAge.value = age;
    });

    // Form submissions
    signInForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('signin-username').value.trim();
        const password = document.getElementById('signin-password').value.trim();

        if (!username || !password) {
            alert('Please enter both username and password');
            return;
        }

        loginUser(username, password);
    });

    signUpForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = {
            username: document.getElementById('signup-username').value.trim(),
            email: document.getElementById('signup-email').value.trim(),
            password: document.getElementById('signup-password').value.trim(),
            gender: document.getElementById('signup-gender').value,
            dob: document.getElementById('signup-dob').value,
            height: document.getElementById('signup-height').value,
            weight: document.getElementById('signup-weight').value
        };

        if (Object.values(formData).some(val => !val)) {
            alert('Please fill all required fields');
            return;
        }

        registerUser(formData);
    });

    // Enhanced login function
// Updated loginUser function in signin.js
    function loginUser(username, password) {
        const btn = signInForm.querySelector('.btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';

        fetch('../php/signin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: `action=login&username=${encodeURIComponent(username)}&password=${encodeURIComponent(password)}`
        })
            .then(async response => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Login failed');
                }
                return data;
            })
            .then(data => {
                if (data.success) {
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('userData', JSON.stringify({
                        id: data.user.id,
                        username: data.user.username,
                        email: data.user.email
                    }));

                    showMessage('welcome', `Welcome, ${data.user.username}!`, 'You have successfully signed in.', 3000);

                    // Redirect after showing the message
                    setTimeout(() => {
                        window.location.href = '../index.html';
                    }, 3000);
                } else {
                    throw new Error(data.message || 'Login failed');
                }
            })
            .catch(error => {
                console.error('Login Error:', error);
                showMessage('error', 'Login Failed', error.message || 'An error occurred during login. Please try again.', 5000);
            })
            .finally(() => {
                btn.disabled = false;
                btn.textContent = 'Sign In';
            });
    }

    function showMessage(type, title, content, duration = 5000) {
        const messageContainer = document.getElementById('messageContainer');

        const messageBox = document.createElement('div');
        messageBox.className = `message-box ${type}`;
        messageBox.innerHTML = `
        <div class="message-icon">
            <i class="${type === 'success' || type === 'welcome' ? 'fa-solid fa-circle-check' : 'fas fa-xmark-circle'}"></i>
        </div>
        <div class="message-content">
            <h3>${title}</h3>
            <p>${content}</p>
        </div>
        <div class="close-message">&times;</div>
    `;

        messageContainer.appendChild(messageBox);

        // Close on click
        messageBox.querySelector('.close-message').addEventListener('click', () => {
            messageBox.style.animation = 'fadeOut 0.3s forwards';
            setTimeout(() => messageBox.remove(), 300);
        });

        // Auto close after duration
        if (duration) {
            setTimeout(() => {
                messageBox.style.animation = 'fadeOut 0.3s forwards';
                setTimeout(() => messageBox.remove(), 300);
            }, duration);
        }
    }

    // Enhanced registration function
    function registerUser(formData) {
        const btn = signUpForm.querySelector('.btn');
        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';

        const params = new URLSearchParams();
        params.append('action', 'register');
        Object.entries(formData).forEach(([key, value]) => params.append(key, value));

        fetch('../php/signin.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: params
        })
            .then(async response => {
                const data = await response.json();
                if (!response.ok) {
                    throw new Error(data.message || 'Registration failed');
                }
                return data;
            })
            .then(data => {
                if (data.success) {
                    showMessage('success', 'Registration Successful!', 'Your account has been created. Please sign in to continue.', 5000);
                    document.querySelector('.tab-btn[data-tab="signin"]').click();
                    document.getElementById('signin-username').value = formData.username;
                } else {
                    throw new Error(data.message || 'Registration failed');
                }
            })
            .catch(error => {
                console.error('Registration Error:', error);
                showMessage('error', 'Registration Failed', error.message || 'An error occurred during registration. Please try again.', 5000);
            })
            .finally(() => {
                btn.disabled = false;
                btn.textContent = 'Get Started';
            });
    }

    // Check login status
    if (localStorage.getItem('isLoggedIn') === 'true') {
        window.location.href = '../index.html';
    }
});