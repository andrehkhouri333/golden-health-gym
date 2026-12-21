document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const contactForm = document.getElementById('contactForm');
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const messageInput = document.getElementById('message');
    const sendButton = document.getElementById('sendButton');
    const charCount = document.getElementById('charCount');

    // Check login status
    checkLoginStatus();

    // Character counter
    messageInput.addEventListener('input', function() {
        const currentLength = this.value.length;
        charCount.textContent = currentLength;

        if (currentLength > 500) {
            this.value = this.value.substring(0, 500);
            charCount.textContent = 500;
            charCount.style.color = '#ff0000';
        } else if (currentLength > 450) {
            charCount.style.color = '#ff6600';
        } else {
            charCount.style.color = '#666';
        }
    });

    // Form submission
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();

        const formData = {
            username: usernameInput.value,
            email: emailInput.value,
            message: messageInput.value
        };

        try {
            // Disable button and show loading state
            sendButton.disabled = true;
            sendButton.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';

            const response = await sendMessage(formData);

            if (response.success) {
                showSuccessMessage();
                messageInput.value = '';
                charCount.textContent = '0';
                charCount.style.color = '#666';
            } else {
                throw new Error(response.message || 'Failed to send message');
            }
        } catch (error) {
            console.error('Error:', error);
            showErrorMessage(error.message || 'An error occurred while sending your message');
        } finally {
            sendButton.disabled = false;
            sendButton.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message';
        }
    });

    // Check if user is logged in
    function checkLoginStatus() {
        const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');

        if (isLoggedIn && userData.username && userData.email) {
            // User is logged in - enable form
            usernameInput.value = userData.username;
            emailInput.value = userData.email;
            messageInput.readOnly = false;
            sendButton.disabled = false;
        } else {
            // User is not logged in - show prompt
            showLoginPrompt();
        }
    }

    // Show login prompt
    function showLoginPrompt() {
        const promptHTML = `
            <div class="login-prompt">
                <h2>Sign In Required</h2>
                <p>You need to be signed in to send us a message. Please sign in or create an account to continue.</p>
                <button class="btn" onclick="window.location.href='signin.html'">
                    <i class="fas fa-sign-in-alt"></i> Go to Sign In Page
                </button>
            </div>
        `;

        document.body.insertAdjacentHTML('beforeend', promptHTML);
    }

    // Send message function (now returns a Promise)
    function sendMessage(formData) {
        return new Promise((resolve, reject) => {
            fetch('../php/contact.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            })
                .then(response => {
                    if (!response.ok) {
                        return response.json().then(err => {
                            throw new Error(err.message || 'Network response was not ok');
                        });
                    }
                    return response.json();
                })
                .then(data => {
                    if (data.success) {
                        // Increment the notification count in the admin panel
                        // This would work if the admin is on the same page
                        // For a real app, you'd need a more robust solution like websockets
                        if (window.opener && typeof window.opener.incrementNotificationCount === 'function') {
                            window.opener.incrementNotificationCount();
                        }
                        resolve(data);
                    } else {
                        reject(new Error(data.message || 'Failed to send message'));
                    }
                })
                .catch(error => {
                    reject(error);
                });
        });
    }

    // Show success message
    function showSuccessMessage() {
        const successHTML = `
            <div class="success-message">
                <i class="fas fa-check-circle"></i>
                <h3>Message Sent Successfully!</h3>
                <p>Thank you for ,contacting us. We'll get back to you soon.</p>
            </div>
        `;

        const successElement = document.createElement('div');
        successElement.className = 'success-container';
        successElement.innerHTML = successHTML;
        contactForm.appendChild(successElement);

        // Remove after 5 seconds
        setTimeout(() => {
            successElement.remove();
        }, 5000);
    }

    // Show error message
    function showErrorMessage(message) {
        const errorHTML = `
            <div class="error-message">
                <i class="fas fa-exclamation-circle"></i>
                <h3>Error Sending Message</h3>
                <p>${message}</p>
            </div>
        `;

        const errorElement = document.createElement('div');
        errorElement.className = 'error-container';
        errorElement.innerHTML = errorHTML;
        contactForm.appendChild(errorElement);

        // Remove after 5 seconds
        setTimeout(() => {
            errorElement.remove();
        }, 5000);
    }
});