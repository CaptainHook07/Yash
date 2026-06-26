document.addEventListener('DOMContentLoaded', () => {
    
    /* ==========================================
       PAGE PRELOADER & ENTRANCE ANIMATION
       ========================================== */
    const preloader = document.getElementById('preloader');
    const heroContent = document.querySelector('.hero-content');
    
    // Character Reveal Animation Setup (Canva style)
    const splitTextIntoSpans = (selector, baseDelay = 0) => {
        const elements = document.querySelectorAll(selector);
        elements.forEach(element => {
            const text = element.textContent.trim();
            element.innerHTML = '';
            
            // Create letters array
            const letters = [...text];
            
            // Create indices array and shuffle it to randomize the entrance sequence
            const indices = Array.from({ length: letters.length }, (_, i) => i);
            for (let i = indices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [indices[i], indices[j]] = [indices[j], indices[i]];
            }
            
            letters.forEach((char, index) => {
                const span = document.createElement('span');
                if (char === ' ') {
                    span.innerHTML = '&nbsp;';
                } else {
                    span.textContent = char;
                }
                span.classList.add('reveal-letter');
                
                // Assign a randomized delay based on the shuffled index
                const shuffledPosition = indices.indexOf(index);
                const delay = baseDelay + (shuffledPosition * 0.045); // 45ms stagger per letter
                span.style.animationDelay = `${delay}s`;
                
                element.appendChild(span);
            });
        });
    };

    // Split hero titles immediately
    splitTextIntoSpans('.glow-white', 0.35);    // Starts at 0.35s after loaded class is added
    splitTextIntoSpans('.glow-purple', 0.55);   // Starts at 0.55s after loaded class is added
    
    function hidePreloader() {
        if (preloader && !preloader.classList.contains('fade-out')) {
            preloader.classList.add('fade-out');
            setTimeout(() => {
                preloader.remove();
                if (heroContent) {
                    heroContent.classList.add('loaded');
                }
            }, 600); // Match CSS transition duration
        } else if (heroContent && !heroContent.classList.contains('loaded')) {
            heroContent.classList.add('loaded');
        }
    }
    
    // Fallback: hide preloader after 2.5 seconds anyway
    const fallbackTimeout = setTimeout(hidePreloader, 2500);
    
    // Smooth transition when page fully loads
    window.addEventListener('load', () => {
        clearTimeout(fallbackTimeout);
        setTimeout(hidePreloader, 400); // Short delay for visual polish
    });

    /* ==========================================
       THEME TOGGLE & PERSISTENCE
       ========================================== */
    const themeToggleBtn = document.getElementById('theme-toggle');
    const htmlElement = document.documentElement;
    
    // Check local storage or system preference
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
    htmlElement.setAttribute('data-theme', initialTheme);
    
    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = htmlElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    });

    /* ==========================================
       MOBILE MENU TOGGLE
       ========================================== */
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navigationMenu = document.getElementById('navigation-menu');
    const navLinks = document.querySelectorAll('.nav-link');
    
    const toggleMenu = () => {
        const isExpanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
        mobileMenuBtn.setAttribute('aria-expanded', !isExpanded);
        mobileMenuBtn.classList.toggle('active');
        navigationMenu.classList.toggle('active');
    };
    
    mobileMenuBtn.addEventListener('click', toggleMenu);
    
    // Close menu when navigation links are clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navigationMenu.classList.contains('active')) {
                toggleMenu();
            }
        });
    });



    /* ==========================================
       SCROLL REVEAL ANIMATIONS (INTERSECTION OBSERVER)
       ========================================== */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // Unobserve after showing so it stays visible
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.12, // Trigger when 12% of the element is visible
        rootMargin: '0px 0px -40px 0px' // Offset trigger point slightly
    });
    
    revealElements.forEach(element => {
        revealObserver.observe(element);
    });



    /* ==========================================
       MODAL SYSTEM
       ========================================== */
    function openModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.add('is-open');
        document.body.classList.add('modal-open');
        // Reset scroll inside modal box
        const box = modal.querySelector('.modal-box');
        if (box) box.scrollTop = 0;
    }

    function closeModal(id) {
        const modal = document.getElementById(id);
        if (!modal) return;
        modal.classList.remove('is-open');
        // Only remove body class if no other modals are open
        if (!document.querySelector('.modal-overlay.is-open')) {
            document.body.classList.remove('modal-open');
        }
    }

    function closeAllModals() {
        document.querySelectorAll('.modal-overlay.is-open').forEach(m => {
            m.classList.remove('is-open');
        });
        document.body.classList.remove('modal-open');
    }

    // Open modal via trigger links / buttons
    document.querySelectorAll('.modal-trigger').forEach(trigger => {
        trigger.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = trigger.getAttribute('data-modal');
            // Close mobile menu if open
            if (navigationMenu.classList.contains('active')) {
                toggleMenu();
            }
            openModal(targetId);
        });
    });

    // Close via [data-close] button
    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-close');
            closeModal(targetId);
        });
    });

    // Close by clicking the backdrop (outside the modal-box)
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) {
                closeAllModals();
            }
        });
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });
});
