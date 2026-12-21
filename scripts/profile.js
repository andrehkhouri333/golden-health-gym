document.addEventListener('DOMContentLoaded', function() {
    const userData = JSON.parse(localStorage.getItem('userData'));
    const editProfileBtn = document.getElementById('editProfileBtn');
    const editProfileForm = document.getElementById('editProfileForm');
    const saveProfileBtn = document.getElementById('saveProfileBtn');
    const cancelEditBtn = document.getElementById('cancelEditBtn');
    const changePasswordBtn = document.getElementById('changePasswordBtn');
    const changePasswordForm = document.getElementById('changePasswordForm');
    const savePasswordBtn = document.getElementById('savePasswordBtn');
    const cancelPasswordBtn = document.getElementById('cancelPasswordBtn');
    const newPasswordInput = document.getElementById('new-password');
    const passwordStrength = document.getElementById('passwordStrength');

    if (!userData || !userData.id) {
        window.location.href = '../pages/signin.html';
        return;
    }

    // Fetch and load profile data
    function fetchAndLoadProfileData() {
        fetchUserProfile(userData.id)
            .then(data => {
                if (data.success) {
                    loadProfileData(data.user);
                } else {
                    console.error('Error loading profile:', data.message);
                    // Fallback to localStorage data if available
                    if (userData) loadProfileData(userData);
                }
            })
            .catch(error => {
                console.error('Error:', error);
                if (userData) loadProfileData(userData);
            });
    }

    // Fetch user profile from server
    function fetchUserProfile(userId) {
        return fetch(`../php/profile.php?action=fetch&id=${userId}`)
            .then(response => response.json());
    }

    // Populate profile data
    function loadProfileData(user) {
        // Update all profile fields
        document.getElementById('profileUsername').textContent = user.username;
        document.getElementById('profileName').textContent = user.username;
        document.getElementById('profileEmail').textContent = user.email || '--';
        document.getElementById('profileGender').textContent = user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1) : '--';
        document.getElementById('currentHeight').textContent = user.height ? `${user.height} cm` : '--';
        document.getElementById('currentWeight').textContent = user.weight ? `${user.weight} kg` : '--';
        document.getElementById('welcomeMessage').textContent = `Welcome, ${user.username}`;

        // Format and display date of birth
        if (user.dob) {
            const dobDate = new Date(user.dob);
            const formattedDob = dobDate.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
            document.getElementById('profileDob').textContent = formattedDob;
        } else {
            document.getElementById('profileDob').textContent = '--';
        }

        // Calculate age from DOB if available
        if (user.dob) {
            const dob = new Date(user.dob);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const monthDiff = today.getMonth() - dob.getMonth();

            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }

            document.getElementById('profileAge').textContent = age;
        } else {
            document.getElementById('profileAge').textContent = '--';
        }

        // Calculate BMI if height and weight are available
        if (user.height && user.weight) {
            const heightInMeters = user.height / 100;
            const bmi = (user.weight / (heightInMeters * heightInMeters)).toFixed(1);
            document.getElementById('currentBMI').textContent = bmi;
        } else {
            document.getElementById('currentBMI').textContent = '--';
        }

        // Set avatar initials
        const initials = user.username.charAt(0).toUpperCase();
        document.getElementById('profileAvatar').textContent = initials || 'PF';

        // Update localStorage with fresh data
        localStorage.setItem('userData', JSON.stringify(user));
    }

    // Load initial data
    fetchAndLoadProfileData();

    // Edit profile functionality with smooth scrolling
    editProfileBtn.addEventListener('click', function() {
        // Get current user data
        const user = JSON.parse(localStorage.getItem('userData'));

        // Populate edit form with current data
        document.getElementById('edit-email').value = user.email || '';
        document.getElementById('edit-gender').value = user.gender || 'male';
        document.getElementById('edit-dob').value = user.dob || '';
        document.getElementById('edit-height').value = user.height || '';
        document.getElementById('edit-weight').value = user.weight || '';

        // Show edit form and hide password form if open
        changePasswordForm.classList.remove('active');
        editProfileForm.classList.add('active');

        // Smooth scroll to edit form
        setTimeout(() => {
            editProfileForm.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }, 10);
    });

    cancelEditBtn.addEventListener('click', function() {
        editProfileForm.classList.remove('active');
    });

    saveProfileBtn.addEventListener('click', function() {
        const updatedData = {
            email: document.getElementById('edit-email').value.trim(),
            gender: document.getElementById('edit-gender').value,
            dob: document.getElementById('edit-dob').value,
            height: parseFloat(document.getElementById('edit-height').value),
            weight: parseFloat(document.getElementById('edit-weight').value)
        };

        // Validate required fields
        if (!updatedData.email || !updatedData.dob || isNaN(updatedData.height) || isNaN(updatedData.weight)) {
            showNotification('Please fill all required fields with valid values', 'error');
            return;
        }

        // Show loading state
        saveProfileBtn.disabled = true;
        saveProfileBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

        // Update in database
        updateProfile(userData.id, updatedData);
    });

    // Password change functionality with smooth scrolling
    changePasswordBtn.addEventListener('click', function() {
        // Hide edit form if open
        editProfileForm.classList.remove('active');
        // Show password form
        changePasswordForm.classList.add('active');

        // Smooth scroll to password form
        setTimeout(() => {
            changePasswordForm.scrollIntoView({
                behavior: 'smooth',
                block: 'center'
            });
        }, 10);
    });

    cancelPasswordBtn.addEventListener('click', function() {
        changePasswordForm.classList.remove('active');
    });

    // Password strength indicator
    newPasswordInput.addEventListener('input', function() {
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

    savePasswordBtn.addEventListener('click', function() {
        const currentPassword = document.getElementById('current-password').value.trim();
        const newPassword = document.getElementById('new-password').value.trim();
        const confirmPassword = document.getElementById('confirm-password').value.trim();

        // Validate inputs
        if (!currentPassword || !newPassword || !confirmPassword) {
            showNotification('Please fill all password fields', 'error');
            return;
        }

        if (newPassword !== confirmPassword) {
            showNotification('New passwords do not match', 'error');
            return;
        }

        if (newPassword.length < 8) {
            showNotification('Password must be at least 8 characters', 'error');
            return;
        }

        // Show loading state
        savePasswordBtn.disabled = true;
        savePasswordBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Updating...';

        // Change password
        changePassword(userData.id, currentPassword, newPassword);
    });

    function updateProfile(userId, updatedData) {
        const formData = new FormData();
        formData.append('action', 'update');
        formData.append('id', userId);
        formData.append('email', updatedData.email);
        formData.append('gender', updatedData.gender);
        formData.append('dob', updatedData.dob);
        formData.append('height', updatedData.height);
        formData.append('weight', updatedData.weight);

        fetch('../php/profile.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Update local storage with new data
                    const currentUserData = JSON.parse(localStorage.getItem('userData'));
                    const updatedUser = {...currentUserData, ...updatedData};
                    localStorage.setItem('userData', JSON.stringify(updatedUser));

                    // Reload profile data
                    loadProfileData(updatedUser);
                    editProfileForm.classList.remove('active');

                    // Show success message
                    showNotification('Profile updated successfully!', 'success');
                } else {
                    showNotification(data.message || 'Error updating profile', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('An error occurred while updating profile', 'error');
            })
            .finally(() => {
                saveProfileBtn.disabled = false;
                saveProfileBtn.textContent = 'Save Changes';
            });
    }

    function changePassword(userId, currentPassword, newPassword) {
        const formData = new FormData();
        formData.append('action', 'change_password');
        formData.append('id', userId);
        formData.append('current_password', currentPassword);
        formData.append('new_password', newPassword);

        fetch('../php/profile.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    // Clear password fields
                    document.getElementById('current-password').value = '';
                    document.getElementById('new-password').value = '';
                    document.getElementById('confirm-password').value = '';
                    passwordStrength.className = 'password-strength';

                    // Hide password form
                    changePasswordForm.classList.remove('active');

                    // Show success message
                    showNotification('Password changed successfully!', 'success');
                } else {
                    showNotification(data.message || 'Error changing password', 'error');
                }
            })
            .catch(error => {
                console.error('Error:', error);
                showNotification('An error occurred while changing password', 'error');
            })
            .finally(() => {
                savePasswordBtn.disabled = false;
                savePasswordBtn.textContent = 'Change Password';
            });
    }

    // Helper function to show notifications
    function showNotification(message, type) {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('fade-out');
            setTimeout(() => notification.remove(), 500);
        }, 3000);
    }
});