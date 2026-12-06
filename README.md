# GlowLinkBio

A simple static landing page for sharing social links and contact info.

## Features

- Responsive mobile-first layout
- Glassmorphism-style card UI
- Social links using Font Awesome icons
- Reusable `<dot-field-background>` custom element with cursor-reactive dots

## Getting Started

### Install dependencies

```bash
npm install
```

### Run locally

```bash
npx http-server
```

Then open the URL shown in the terminal, typically `http://127.0.0.1:8080`.

### Alternative

You can also open `index.html` directly in a browser for a local preview without running a server.

## Project Structure

- `index.html` — main page markup
- `css/styles.css` — page styling and theme settings
- `css/dot-field-background.css` — reusable dot field styles
- `js/script.js` — theme and cursor-glow behavior
- `js/dot-field-background.js` — reusable dot background web component
- `package.json` — dependency listing
- `package-lock.json` — exact dependency versions
- `assets/` — optional static assets used by the page

## Customization

Edit `index.html` to update:

- profile name and bio
- social icon links
- link cards and URLs

## Reusing the dot background

Copy `js/dot-field-background.js` and `css/dot-field-background.css` into the other project.

Place the custom element inside a positioned container, then load its stylesheet and script:

```html
<link rel="stylesheet" href="css/dot-field-background.css">

<div class="page-background">
    <dot-field-background aria-hidden="true"></dot-field-background>
    <main class="page-content">
        <!-- Your page content -->
    </main>
</div>
<script src="js/dot-field-background.js" defer></script>
```

```css
.page-background {
    position: fixed;
    inset: 0;
    isolation: isolate;
}

.page-content {
    position: relative;
    z-index: 1;
}
```

Customize the appearance with CSS custom properties on the container:

```css
.page-background {
    --dot-field-base-color: 20, 184, 166;
    --dot-field-highlight-color: 20, 184, 166;
    --dot-field-spacing: 24px;
    --dot-field-radius: 160px;
    --dot-field-highlight-opacity: 0.95;
}
```

## Notes

This is a static frontend page only; no backend or build step is required.
