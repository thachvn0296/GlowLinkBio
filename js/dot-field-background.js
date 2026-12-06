class DotFieldBackground extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: 'open' });
        this.animationFrame = 0;
        this.hasPointerPosition = false;
        this.lastDrawX = null;
        this.lastDrawY = null;

        this.handlePointerMove = this.handlePointerMove.bind(this);
        this.handleResize = this.handleResize.bind(this);
        this.animatePointer = this.animatePointer.bind(this);
        this.handleThemeChange = this.handleThemeChange.bind(this);
    }

    connectedCallback() {
        if (!this.shadowRoot.hasChildNodes()) {
            this.shadowRoot.innerHTML = `
                <div part="pattern"></div>
                <canvas part="highlight" aria-hidden="true"></canvas>
            `;
        }

        this.canvas = this.shadowRoot.querySelector('canvas');
        this.context = this.canvas.getContext('2d');
        this.pointerEase = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 0.25;
        this.handleResize();

        if (window.matchMedia('(pointer: fine)').matches) {
            window.addEventListener('pointermove', this.handlePointerMove, { passive: true });
        }

        if ('ResizeObserver' in window) {
            this.resizeObserver = new ResizeObserver(this.handleResize);
            this.resizeObserver.observe(this);
        } else {
            window.addEventListener('resize', this.handleResize, { passive: true });
        }

        if ('MutationObserver' in window && document.body) {
            this.themeObserver = new MutationObserver(this.handleThemeChange);
            this.themeObserver.observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['class', 'style', 'data-theme']
            });
            this.themeObserver.observe(document.body, {
                attributes: true,
                attributeFilter: ['class', 'style', 'data-theme']
            });
        }
    }

    disconnectedCallback() {
        window.removeEventListener('pointermove', this.handlePointerMove);
        window.removeEventListener('resize', this.handleResize);
        this.resizeObserver?.disconnect();
        this.themeObserver?.disconnect();

        if (this.animationFrame) {
            window.cancelAnimationFrame(this.animationFrame);
            this.animationFrame = 0;
        }
    }

    handleResize() {
        if (!this.context) {
            return;
        }

        const { width, height } = this.getBoundingClientRect();
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        this.canvas.width = Math.round(width * pixelRatio);
        this.canvas.height = Math.round(height * pixelRatio);
        this.context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        this.lastDrawX = null;
        this.lastDrawY = null;

        if (this.hasPointerPosition) {
            this.drawDotField(this.currentX, this.currentY);
        }
    }

    handlePointerMove(event) {
        if (event.pointerType !== 'mouse') {
            return;
        }

        const bounds = this.getBoundingClientRect();
        this.pointerX = event.clientX - bounds.left;
        this.pointerY = event.clientY - bounds.top;

        if (!this.animationFrame) {
            if (!this.hasPointerPosition) {
                this.currentX = this.pointerX;
                this.currentY = this.pointerY;
                this.hasPointerPosition = true;
            }

            this.animationFrame = window.requestAnimationFrame(this.animatePointer);
        }
    }

    animatePointer() {
        const deltaX = this.pointerX - this.currentX;
        const deltaY = this.pointerY - this.currentY;
        this.currentX += deltaX * this.pointerEase;
        this.currentY += deltaY * this.pointerEase;
        this.drawDotField(this.currentX, this.currentY);

        if (Math.abs(deltaX) > 0.3 || Math.abs(deltaY) > 0.3) {
            this.animationFrame = window.requestAnimationFrame(this.animatePointer);
        } else {
            this.animationFrame = 0;
        }
    }

    drawDotField(x, y) {
        if (!this.context) {
            return;
        }

        const styles = getComputedStyle(this);
        const dotRadius = Number.parseFloat(styles.getPropertyValue('--dot-field-radius')) || 160;
        const dotSpacing = Number.parseFloat(styles.getPropertyValue('--dot-field-spacing')) || 24;
        const highlightColor = styles.getPropertyValue('--dot-field-highlight-color').trim() || '20, 184, 166';
        const clearRadius = dotRadius + 12;

        if (this.lastDrawX !== null && this.lastDrawY !== null) {
            this.context.clearRect(this.lastDrawX - clearRadius, this.lastDrawY - clearRadius, clearRadius * 2, clearRadius * 2);
        }
        this.context.clearRect(x - clearRadius, y - clearRadius, clearRadius * 2, clearRadius * 2);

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
                const dotSize = 1 + strength * 2.1;

                this.context.beginPath();
                this.context.arc(dotX, dotY, dotSize, 0, Math.PI * 2);
                this.context.fillStyle = `rgba(${highlightColor}, 1)`;
                this.context.globalAlpha = 0.18 + strength * 0.82;
                this.context.shadowColor = `rgba(${highlightColor}, ${strength})`;
                this.context.shadowBlur = strength * 12;
                this.context.fill();
            }
        }

        this.context.globalAlpha = 1;
        this.context.shadowBlur = 0;
        this.lastDrawX = x;
        this.lastDrawY = y;
    }

    handleThemeChange() {
        if (this.hasPointerPosition) {
            this.drawDotField(this.currentX, this.currentY);
        }
    }
}

if (!customElements.get('dot-field-background')) {
    customElements.define('dot-field-background', DotFieldBackground);
}
