function applyTheme(theme) {
            document.body.classList.toggle('light', theme === 'light');
            localStorage.setItem('theme', theme);
            const toggleIcon = document.querySelector('.toggle i');
            if (toggleIcon) {
                toggleIcon.className = theme === 'light' ? 'fas fa-sun' : 'fas fa-adjust';
            }
        }

        function toggleTheme() {
            const isLight = document.body.classList.contains('light');
            applyTheme(isLight ? 'dark' : 'light');
        }

        const savedTheme = localStorage.getItem('theme');
        applyTheme(savedTheme === 'light' ? 'light' : 'dark');

        const backgroundEffects = document.querySelector('.background-effects');
        const cursorGlow = backgroundEffects?.querySelector('.cursor-glow');

        if (backgroundEffects && cursorGlow && window.matchMedia('(pointer: fine)').matches) {
            const pointerEase = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.25;
            let pointerX = 0;
            let pointerY = 0;
            let currentX = 0;
            let currentY = 0;
            let hasPointerPosition = false;
            let animationFrame = 0;

            function animatePointer() {
                const deltaX = pointerX - currentX;
                const deltaY = pointerY - currentY;
                currentX += deltaX * pointerEase;
                currentY += deltaY * pointerEase;

                cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
                backgroundEffects.classList.add('is-active');

                if (Math.abs(deltaX) > 0.3 || Math.abs(deltaY) > 0.3) {
                    animationFrame = window.requestAnimationFrame(animatePointer);
                } else {
                    animationFrame = 0;
                }
            }

            document.addEventListener('pointermove', (event) => {
                if (event.pointerType !== 'mouse') {
                    return;
                }

                pointerX = event.clientX;
                pointerY = event.clientY;

                if (!animationFrame) {
                    if (!hasPointerPosition) {
                        currentX = pointerX;
                        currentY = pointerY;
                        hasPointerPosition = true;
                    }

                    animationFrame = window.requestAnimationFrame(animatePointer);
                }
            }, { passive: true });
        }
