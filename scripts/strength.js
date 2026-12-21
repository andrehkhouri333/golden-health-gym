document.addEventListener('DOMContentLoaded', function() {
    // Update the setActiveNavLink function in strength.js
    function setActiveNavLink() {
        const navLinks = document.querySelectorAll('.nav-link:not(.courses)');
        const currentPage = window.location.pathname.split('/').pop();

        // Map pages to their categories
        const pageCategories = {
            'st1.html': 'arm-shoulder',
            'st2.html': 'back-chest',
            'st3.html': 'leg-exercises',
            'st4.html': 'abdominal'
        };

        // Remove all active classes first
        navLinks.forEach(link => {
            link.classList.remove('active', 'arm-shoulder', 'back-chest', 'leg-exercises', 'abdominal');
        });

        // Check sessionStorage first (for when coming from courses page)
        const storedCategory = sessionStorage.getItem('activeCategory');
        if (storedCategory) {
            const activeLink = document.querySelector(`.nav-link[data-category="${storedCategory}"]`);
            if (activeLink) {
                activeLink.classList.add('active', storedCategory);
            }
            sessionStorage.removeItem('activeCategory'); // Clear after use
            return;
        }

        // Fall back to page URL mapping
        if (pageCategories[currentPage]) {
            const activeLink = document.querySelector(`.nav-link[data-category="${pageCategories[currentPage]}"]`);
            if (activeLink) {
                activeLink.classList.add('active', pageCategories[currentPage]);
            }
        }
    }

    // Call this function when page loads
    setActiveNavLink();

    // Track exercise completion
    const exerciseCards = document.querySelectorAll('.exercise-card');
    const progressFill = document.querySelector('.progress-fill');
    const completionText = document.querySelector('.completion-text');

    let completedExercises = 0;
    const totalExercises = exerciseCards.length;

    exerciseCards.forEach(card => {
        card.addEventListener('click', function() {
            if (!this.classList.contains('completed')) {
                this.classList.add('completed');
                completedExercises++;

                // Update progress
                const percentage = Math.round((completedExercises / totalExercises) * 100);
                progressFill.style.width = `${percentage}%`;
                completionText.textContent = `You've completed ${completedExercises} of ${totalExercises} exercises (${percentage}%)`;

                // Add checkmark
                const checkmark = document.createElement('i');
                checkmark.classList.add('fas', 'fa-check-circle', 'completed-icon');
                this.querySelector('.exercise-title').appendChild(checkmark);
            }
        });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });
});