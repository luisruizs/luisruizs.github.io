/*!
* Start Bootstrap - Resume v7.0.4 (https://startbootstrap.com/theme/resume)
* Copyright 2013-2021 Start Bootstrap
* Licensed under MIT (https://github.com/StartBootstrap/startbootstrap-resume/blob/master/LICENSE)
*
* Modified: the Bootstrap bundle is gone. The scrollspy and the mobile menu are
* implemented here with native platform APIs (scroll-target-group, IntersectionObserver).
*/
//
// Scripts
// 

window.addEventListener('DOMContentLoaded', event => {

    const sideNav = document.body.querySelector('#sideNav');
    const navbarToggler = document.body.querySelector('#navToggle');
    const navbarList = document.body.querySelector('#navbarResponsive');
    const navLinks = [].slice.call(
        document.querySelectorAll('#navbarResponsive .nav-link')
    );

    // Mobile menu: the stylesheet already hides .collapse without .show
    if (navbarToggler && navbarList) {
        navbarToggler.addEventListener('click', () => {
            const open = navbarList.classList.toggle('show');
            navbarToggler.setAttribute('aria-expanded', String(open));
        });
        navLinks.forEach(navLink => {
            navLink.addEventListener('click', () => {
                if (navbarList.classList.contains('show')) {
                    navbarList.classList.remove('show');
                    navbarToggler.setAttribute('aria-expanded', 'false');
                }
            });
        });
    }

    // Scrollspy: the browser tracks the section in view where it can, IntersectionObserver otherwise
    if (sideNav && navbarList) {
        const nativeTracking = window.CSS && CSS.supports('scroll-target-group: auto');
        const syncCurrentSection = () => {
            const activeItem = nativeTracking
                ? navbarList.querySelector('a:target-current')
                : navLinks.find(navLink => navLink.classList.contains('active'));
            if (!activeItem) return;
            navLinks.forEach(navLink => {
                navLink.setAttribute('aria-current', navLink === activeItem ? 'true' : 'false');
            });
        };

        if (nativeTracking) {
            // Read after the frame that commits :target-current
            document.addEventListener('scrollend', () => requestAnimationFrame(syncCurrentSection), { passive: true });
        } else {
            const sections = document.querySelectorAll('main section[id]');
            const observer = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    navLinks.forEach(navLink => {
                        navLink.classList.toggle('active', navLink.getAttribute('href') === `#${entry.target.id}`);
                    });
                    syncCurrentSection();
                });
            }, { rootMargin: '-45% 0px -45% 0px' });
            sections.forEach(section => observer.observe(section));
        }

        syncCurrentSection();
    }

    // Light/dark toggle: a stored choice wins, otherwise the OS preference rules
    const themeToggle = document.body.querySelector('#themeToggle');
    if (themeToggle) {
        const root = document.documentElement;
        const themeLabel = document.body.querySelector('#themeToggleLabel');
        const themeIcon = document.body.querySelector('#themeToggleIcon');
        const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');
        const currentTheme = () => root.dataset.theme || (darkMedia.matches ? 'dark' : 'light');
        themeToggle.hidden = false;
        const syncThemeToggle = () => {
            const isDark = currentTheme() === 'dark';
            themeLabel.textContent = isDark ? 'Light mode' : 'Dark mode';
            themeIcon.setAttribute('href', isDark ? '#icon-sun' : '#icon-moon');
        };
        const applyTheme = theme => {
            root.dataset.theme = theme;
            const schemeMeta = document.querySelector('meta[name="color-scheme"]');
            if (schemeMeta) schemeMeta.setAttribute('content', theme);
            document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
                meta.setAttribute('content', theme === 'dark' ? '#14181d' : '#ffffff');
            });
            syncThemeToggle();
        };

        themeToggle.addEventListener('click', () => {
            const nextTheme = currentTheme() === 'dark' ? 'light' : 'dark';
            try {
                localStorage.setItem('theme', nextTheme);
            } catch (error) { /* storage blocked: the choice lasts for this page only */ }
            applyTheme(nextTheme);
        });

        darkMedia.addEventListener('change', () => {
            if (!root.dataset.theme) {
                syncThemeToggle();
            }
        });

        syncThemeToggle();
    }

    // Print button in the header
    const printButton = document.body.querySelector('#printResume');
    if (printButton) {
        printButton.addEventListener('click', () => window.print());
    }

    // Service worker: register it and offer a reload when a new version is waiting
    if ('serviceWorker' in navigator) {
        const updateBanner = document.body.querySelector('#updateBanner');
        const updateButton = document.body.querySelector('#updateButton');
        let reloading = false;

        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (reloading) return;
            reloading = true;
            window.location.reload();
        });

        navigator.serviceWorker.register('/pwabuilder-sw.js').then(registration => {
            if (updateBanner && registration.waiting && navigator.serviceWorker.controller) {
                updateBanner.hidden = false;
            }
            registration.addEventListener('updatefound', () => {
                const worker = registration.installing;
                if (!worker) return;
                worker.addEventListener('statechange', () => {
                    if (worker.state === 'installed' && navigator.serviceWorker.controller && updateBanner) {
                        updateBanner.hidden = false;
                    }
                });
            });
        }).catch(() => { /* no service worker: the page still works */ });

        if (updateButton) {
            updateButton.addEventListener('click', () => {
                navigator.serviceWorker.getRegistration().then(registration => {
                    if (registration && registration.waiting) {
                        registration.waiting.postMessage({ type: 'SKIP_WAITING' });
                    } else {
                        window.location.reload();
                    }
                }).catch(() => { /* nothing to wait for */ });
                if (updateBanner) updateBanner.hidden = true;
            });
        }
    }

});
