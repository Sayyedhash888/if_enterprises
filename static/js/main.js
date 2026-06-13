/**
 * IF Enterprises — Main JavaScript
 * Handles scroll animations, navbar effects, 3D tilt, and stat counters.
 */

document.addEventListener('DOMContentLoaded', function () {

    // ==========================================
    // 1. Scroll-triggered animations (IntersectionObserver)
    // ==========================================
    const animateElements = document.querySelectorAll('.animate-on-scroll');
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    // Add staggered delay for sibling animate elements
                    const parent = entry.target.parentElement;
                    if (parent) {
                        const siblings = parent.querySelectorAll('.animate-on-scroll');
                        siblings.forEach((sib, i) => {
                            sib.style.transitionDelay = `${i * 0.1}s`;
                        });
                    }
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );
    animateElements.forEach((el) => observer.observe(el));

    // ==========================================
    // 2. Navbar scroll effect
    // ==========================================
    const navbar = document.querySelector('.glass-nav');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        });
        // Trigger once on load in case page is already scrolled
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        }
    }

    // ==========================================
    // 3. Product card 3D tilt effect
    // ==========================================
    document.querySelectorAll('.product-card').forEach((card) => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            const rotateX = ((y - centerY) / centerY) * -5;
            const rotateY = ((x - centerX) / centerX) * 5;
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)';
        });
    });

    // ==========================================
    // 4. Auto-add animate-on-scroll to cards
    // ==========================================
    document.querySelectorAll('.product-card, .feature-card').forEach((el) => {
        if (!el.classList.contains('animate-on-scroll')) {
            el.classList.add('animate-on-scroll');
            observer.observe(el);
        }
    });

    // ==========================================
    // 5. Smooth counter animation for stats
    // ==========================================
    const statNumbers = document.querySelectorAll('.stat-number');
    const statsObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const text = target.textContent.trim();
                    const num = parseInt(text, 10);

                    if (!isNaN(num) && num > 0) {
                        const suffix = text.replace(num.toString(), '');
                        let current = 0;
                        const duration = 1500; // ms
                        const steps = 60;
                        const increment = Math.ceil(num / steps);
                        const interval = duration / steps;

                        const timer = setInterval(() => {
                            current += increment;
                            if (current >= num) {
                                current = num;
                                clearInterval(timer);
                            }
                            target.textContent = current + suffix;
                        }, interval);
                    }

                    statsObserver.unobserve(target);
                }
            });
        },
        { threshold: 0.5 }
    );
    statNumbers.forEach((el) => statsObserver.observe(el));

    // ==========================================
    // 6. Active nav link highlighting
    // ==========================================
    const currentPath = window.location.pathname;
    document.querySelectorAll('.nav-link-custom').forEach((link) => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        }
    });

});
