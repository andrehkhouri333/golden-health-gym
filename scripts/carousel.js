document.addEventListener("DOMContentLoaded", function() {
    // DOM Elements
    const elements = {

        // Courses Carousel
        carousel: document.querySelector(".carousel"),
        courses: document.querySelectorAll(".course"),
        prevBtn: document.querySelector(".prev"),
        nextBtn: document.querySelector(".next"),
        dotsContainer: document.querySelector(".carousel-dots"),

        // Testimonials
        testimonials: document.querySelectorAll(".testimonial"),
        testimonialPrev: document.querySelector(".testimonial-prev"),
        testimonialNext: document.querySelector(".testimonial-next"),
        testimonialDotsContainer: document.querySelector(".testimonial-dots"),
        testimonialContainer: document.querySelector(".testimonial-container"),

        // Enrollment Modal
        enrollButtons: document.querySelectorAll('.enroll-button'),
        modal: document.getElementById('exerciseModal'),
        closeModal: document.querySelector('.close-modal'),
        enrollmentForm: document.getElementById('enrollmentForm')
    };

    // Initialize modules
    initCourseCarousel();
    initTestimonials();
    initCourseCards();
    initEnrollmentModal();

    function initCourseCarousel() {
        if (!elements.carousel || elements.courses.length === 0) return;

        let currentIndex = 0;
        const courseWidth = elements.courses[0].offsetWidth + 30;
        const getVisibleCourses = () =>
            window.innerWidth >= 992 ? 3 :
                window.innerWidth >= 768 ? 2 : 1;

        let visibleCourses = getVisibleCourses();

        // Add CSS transition for smooth sliding
        elements.carousel.style.transition = 'transform 0.5s ease-in-out';

        // Create navigation dots
        elements.courses.forEach((_, index) => {
            const dot = document.createElement("div");
            dot.classList.add("dot");
            if (index === 0) dot.classList.add("active");
            dot.addEventListener("click", () => goToSlide(index));
            elements.dotsContainer.appendChild(dot);
        });

        const dots = document.querySelectorAll(".dot");

        function updateCarousel() {
            const offset = -currentIndex * courseWidth;
            elements.carousel.style.transform = `translateX(${offset}px)`;

            dots.forEach((dot, i) => {
                dot.classList.toggle("active", i === currentIndex);
            });
        }

        function goToSlide(index) {
            // Handle infinite looping
            if (index < 0) {
                currentIndex = elements.courses.length - visibleCourses;
            } else if (index > elements.courses.length - visibleCourses) {
                currentIndex = 0;
            } else {
                currentIndex = index;
            }
            updateCarousel();
        }

        // Event listeners
        elements.prevBtn?.addEventListener("click", () => goToSlide(currentIndex - 1));
        elements.nextBtn?.addEventListener("click", () => goToSlide(currentIndex + 1));

        // Reset transition when window resizes to prevent animation during resize
        window.addEventListener("resize", () => {
            elements.carousel.style.transition = 'none';
            const newVisibleCourses = getVisibleCourses();
            if (newVisibleCourses !== visibleCourses) {
                visibleCourses = newVisibleCourses;
                currentIndex = 0;
                updateCarousel();
            }
            // Restore transition after resize
            setTimeout(() => {
                elements.carousel.style.transition = 'transform 0.5s ease-in-out';
            }, 10);
        });
    }

    function initTestimonials() {
        if (elements.testimonials.length === 0) return;

        let testimonialIndex = 0;
        const testimonialDots = [];

        // Create dots
        elements.testimonials.forEach((_, index) => {
            const dot = document.createElement("div");
            dot.classList.add("testimonial-dot");
            if (index === 0) {
                dot.classList.add("active");
                dot.style.backgroundColor = "var(--primary-color)"; // Add color to active dot
            }
            dot.addEventListener("click", () => showTestimonial(index));
            elements.testimonialDotsContainer.appendChild(dot);
            testimonialDots.push(dot);
        });

        function showTestimonial(index) {
            testimonialIndex = index;

            // Hide all testimonials and reset dot colors
            elements.testimonials.forEach(t => t.classList.remove("active"));
            testimonialDots.forEach(d => {
                d.classList.remove("active");
                d.style.backgroundColor = "#ddd"; // Default inactive color
            });

            // Show current testimonial and highlight active dot
            elements.testimonials[testimonialIndex]?.classList.add("active");
            testimonialDots[testimonialIndex]?.classList.add("active");
            testimonialDots[testimonialIndex].style.backgroundColor = "var(--primary-color)";
        }

        // Navigation - with color change
        elements.testimonialPrev?.addEventListener("click", () => {
            const newIndex = testimonialIndex - 1 < 0 ?
                elements.testimonials.length - 1 : testimonialIndex - 1;
            showTestimonial(newIndex);
        });

        elements.testimonialNext?.addEventListener("click", () => {
            const newIndex = testimonialIndex + 1 >= elements.testimonials.length ?
                0 : testimonialIndex + 1;
            showTestimonial(newIndex);
        });

        // Auto-advance with color change
        let autoTestimonial = setInterval(() => {
            const newIndex = (testimonialIndex + 1) % elements.testimonials.length;
            showTestimonial(newIndex);
        }, 7000);

        // Pause on hover
        elements.testimonialContainer?.addEventListener("mouseenter", () => {
            clearInterval(autoTestimonial);
        });

        elements.testimonialContainer?.addEventListener("mouseleave", () => {
            autoTestimonial = setInterval(() => {
                const newIndex = (testimonialIndex + 1) % elements.testimonials.length;
                showTestimonial(newIndex);
            }, 7000);
        });
    }

// Course Cards (Flip Functionality)
    function initCourseCards() {
        elements.courses.forEach(course => {
            // Click handler - modified to completely exclude enroll button clicks
            course.addEventListener('click', (e) => {
                // Check if the clicked element is OR is inside an enroll button
                if (e.target.closest('.enroll-button')) {
                    // If it is an enroll button, do nothing (don't flip)
                    return;
                }

                if (e.target.closest('.enroll-button2')) {
                    // If it is an enroll button, do nothing (don't flip)
                    return;
                }

                // Otherwise, flip the card
                course.classList.toggle('flipped');
            });

            // Hover effects remain the same
            const front = course.querySelector('.course-front');
            if (!front) return;

            front.addEventListener('mouseenter', () => {
                if (!course.classList.contains('flipped')) {
                    course.style.transform = 'translateY(-10px)';
                    course.style.boxShadow = '0 15px 30px rgba(0, 0, 0, 0.15)';
                }
            });

            front.addEventListener('mouseleave', () => {
                if (!course.classList.contains('flipped')) {
                    course.style.transform = '';
                    course.style.boxShadow = '';
                }
            });
        });
    }

    // Enrollment Modal
    // Enrollment Modal and Unavailable Courses
    // Enrollment Modal and Unavailable Courses
    function initEnrollmentModal() {
        if (!elements.modal) return;

        // Get all enroll buttons
        const enrollButtons = document.querySelectorAll('.enroll-button'); // Card #1 (index 0)
        const enrollButtons2 = document.querySelectorAll('.enroll-button2'); // Cards #2-6 (indices 0-5 in this NodeList)
        const unavailableModal = document.getElementById('unavailableModal');
        const closeUnavailableModal = document.querySelector('.close-unavailable-modal');

        // Card #1 (index 0) - opens exercise modal
        enrollButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                elements.modal.style.display = 'block';
                document.body.style.overflow = 'hidden';
            });
        });

        // Cards #2-6 (enroll-button2 class)
        enrollButtons2.forEach((button, index) => {
            button.addEventListener('click', (e) => {
                // Cards #4-6 (indices 3,4,5 in enrollButtons2) show the unavailable modal
                if (index >= 2) { // Yoga (4th card), Zumba (5th), Pilates (6th)
                    e.preventDefault();
                    e.stopPropagation();
                    unavailableModal.style.display = 'block';
                    document.body.style.overflow = 'hidden';
                }
                // Cards #2-3 (indices 0,1,2) follow their normal links (boxing.html, hiit.html)
            });
        });

        // Close modals
        const closeModals = () => {
            elements.modal.style.display = 'none';
            if (unavailableModal) unavailableModal.style.display = 'none';
            document.body.style.overflow = 'auto';
        };

        elements.closeModal?.addEventListener('click', closeModals);
        closeUnavailableModal?.addEventListener('click', closeModals);

        window.addEventListener('click', (e) => {
            if (e.target === elements.modal || e.target === unavailableModal) {
                closeModals();
            }
        });

        // Form handling
        elements.enrollmentForm?.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    }
});

function navigateToPage(page, category) {
    // Store the category in sessionStorage before navigating
    sessionStorage.setItem('activeCategory', category);
    window.location.href = page;
}