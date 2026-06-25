# VELCOMX — IT Services Website

A stunning, single-page marketing site for **Velcomx**, a full-stack IT & AI engineering studio.
Built with vanilla HTML/CSS/JS plus **Three.js** (3D hero) and **GSAP + ScrollTrigger** (scroll
animations). No build step required.

![Deep-blue VX theme](assets/css/styles.css)

## ✨ Highlights

- **3D animated hero** — a glowing wireframe core + particle starfield that reacts to your mouse and scroll (Three.js).
- **Scroll animations** — reveal-on-scroll, animated stat counters, a scrubbed process timeline, and a marquee whose speed reacts to scroll velocity (GSAP ScrollTrigger).
- **Micro-interactions** — custom cursor, magnetic buttons, 3D tilt service cards, animated preloader, mobile slide-in menu.
- **Deep-blue VX identity** — palette, gradients and the `VX` monogram pulled straight from the brand mark.
- **Fully responsive** — desktop → tablet → mobile, with `prefers-reduced-motion` fallbacks.

## 🧱 Sections

1. **Hero** — headline, value prop, CTAs, live 3D background
2. **Stats** — animated counters
3. **Services** — Web, Mobile, AI, AI Agents, Cloud, Data Entry, UI/UX, DevOps, Cybersecurity
4. **Tech marquee** — scrolling stack ticker
5. **Process** — 5-step timeline (Discover → Design → Build → Launch → Scale)
6. **Why Velcomx** — differentiators
7. **Work** — selected project showcase
8. **Testimonials**
9. **Contact** — validated enquiry form
10. **Footer**

## 🚀 Run it

**Option A — just open the file**

```bash
open index.html
```

**Option B — local server (recommended, avoids any CDN/CORS quirks)**

```bash
node server.js          # → http://127.0.0.1:4173
# or
python3 -m http.server 4173
```

## 🎨 Customise

- **Colors / theme:** edit the CSS variables at the top of [`assets/css/styles.css`](assets/css/styles.css).
- **Copy & services:** edit the markup in [`index.html`](index.html).
- **3D scene:** tweak the core, particles and rings in [`assets/js/scene.js`](assets/js/scene.js).
- **Animations & interactions:** [`assets/js/main.js`](assets/js/main.js).

## 📁 Structure

```
velcomex-site/
├── index.html
├── server.js              # zero-dependency static server
├── assets/
│   ├── css/styles.css
│   └── js/
│       ├── scene.js        # Three.js 3D background
│       └── main.js         # GSAP scroll animations + UI
└── README.md
```

> The contact form is a front-end demo (no backend). Wire the submit handler in
> `assets/js/main.js` to your email service or API to make it live.
