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
        const dotCanvas = backgroundEffects?.querySelector('.dot-canvas');

        if (backgroundEffects && cursorGlow && window.matchMedia('(pointer: fine)').matches) {
            const dotContext = dotCanvas?.getContext('2d') ?? null;
            const dotRadius = 160;
            const dotSpacing = 24;
            const pointerEase = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.25;
            let pointerX = 0;
            let pointerY = 0;
            let currentX = 0;
            let currentY = 0;
            let lastDrawX = null;
            let lastDrawY = null;
            let hasPointerPosition = false;
            let animationFrame = 0;

            function drawDotField(x, y) {
                if (!dotCanvas || !dotContext) {
                    return;
                }

                const clearRadius = dotRadius + 12;

                if (lastDrawX !== null && lastDrawY !== null) {
                    dotContext.clearRect(lastDrawX - clearRadius, lastDrawY - clearRadius, clearRadius * 2, clearRadius * 2);
                }
                dotContext.clearRect(x - clearRadius, y - clearRadius, clearRadius * 2, clearRadius * 2);

                const startX = Math.floor((x - dotRadius) / dotSpacing) * dotSpacing;
                const endX = Math.ceil((x + dotRadius) / dotSpacing) * dotSpacing;
                const startY = Math.floor((y - dotRadius) / dotSpacing) * dotSpacing;
                const endY = Math.ceil((y + dotRadius) / dotSpacing) * dotSpacing;

                for (let dotX = startX; dotX <= endX; dotX += dotSpacing) {
                    for (let dotY = startY; dotY <= endY; dotY += dotSpacing) {
                        const distance = Math.hypot(dotX - x, dotY - y);

                        if (distance >= dotRadius) {
                            continue;
                        }

                        const proximity = 1 - distance / dotRadius;
                        const strength = proximity * proximity;
                        const radius = 1 + strength * 2.1;

                        dotContext.beginPath();
                        dotContext.arc(dotX, dotY, radius, 0, Math.PI * 2);
                        dotContext.fillStyle = 'rgba(20, 184, 166, 1)';
                        dotContext.globalAlpha = 0.18 + strength * 0.82;
                        dotContext.shadowColor = `rgba(20, 184, 166, ${strength})`;
                        dotContext.shadowBlur = strength * 12;
                        dotContext.fill();
                    }
                }

                dotContext.globalAlpha = 1;
                dotContext.shadowBlur = 0;
                lastDrawX = x;
                lastDrawY = y;
            }

            function resizeDotCanvas() {
                if (!dotCanvas || !dotContext) {
                    return;
                }

                const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
                dotCanvas.width = Math.round(window.innerWidth * pixelRatio);
                dotCanvas.height = Math.round(window.innerHeight * pixelRatio);
                dotContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
                lastDrawX = null;
                lastDrawY = null;

                if (hasPointerPosition) {
                    drawDotField(currentX, currentY);
                }
            }

            function animatePointer() {
                const deltaX = pointerX - currentX;
                const deltaY = pointerY - currentY;
                currentX += deltaX * pointerEase;
                currentY += deltaY * pointerEase;

                cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
                backgroundEffects.classList.add('is-active');
                drawDotField(currentX, currentY);

                if (Math.abs(deltaX) > 0.3 || Math.abs(deltaY) > 0.3) {
                    animationFrame = window.requestAnimationFrame(animatePointer);
                } else {
                    animationFrame = 0;
                }
            }

            resizeDotCanvas();
            window.addEventListener('resize', resizeDotCanvas, { passive: true });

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
