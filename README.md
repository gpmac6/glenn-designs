# Glenn Designs — website

The marketing site for Glenn Designs: a single-page, scroll-driven experience. A real-time 3D hero where scrolling pushes the camera into the lit gap of the logo; an editorial manifesto with inline image chips; a portfolio where the stage takes on each concept's colours; a before/after redesign slider; a scroll-filled "Why" section; and a multi-step project inquiry form.

**Stack:** React 19 · Vite · TypeScript · Tailwind CSS 4 · Three.js with React Three Fiber and Drei · custom GLSL · GSAP and ScrollTrigger · Lenis · Motion · Lucide · Cloudflare Pages and Pages Functions

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-checks, then builds to dist/
npm run preview    # serves dist/ at http://localhost:4173
```

Requires Node 20 or newer (22 recommended).

To run the inquiry form's backend locally as well:

```bash
cp .dev.vars.example .dev.vars   # fill in your Resend key and addresses
npm run build
npx wrangler pages dev           # serves dist/ and functions/ together
```

---

## Before launch

Everything below is a placeholder until you change it.

| What | Where |
| --- | --- |
| Domain (`https://www.glenndesigns.com`) | `src/config.ts`, `index.html` (canonical, Open Graph, JSON-LD), `public/sitemap.xml`, `public/robots.txt` |
| Contact email (`hello@glenndesigns.com`) | `src/config.ts`, `index.html` (JSON-LD and `<noscript>`) |
| Form delivery | Set the three Pages secrets described in **Inquiry form** below |
| Social share image | `public/og-image.png` (1200×630, a capture of the hero). Replace it if you change the hero. |
| `lastmod` date | `public/sitemap.xml` |

The portfolio shows **concept projects for fictional businesses** and is labelled that way throughout. When you have real client work, edit or replace entries in `src/data/concepts.ts`. There are no testimonials or performance statistics on the site; add them only when they are real.

---

## Deploying to Cloudflare Pages

### Option A — Git integration (recommended)

1. Push this folder to a GitHub repository.
2. In Cloudflare: **Workers & Pages → Create → Pages → Connect to Git**, and pick the repository.
3. Build settings:
   - Framework preset: **Vite** (or None)
   - Build command: `npm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = `22`
4. Deploy. The `functions/` folder is picked up automatically and serves `POST /api/contact`.
5. Add your custom domain under **Custom domains**.

### Option B — Direct upload with Wrangler

```bash
npm run build
npx wrangler pages deploy        # uses wrangler.toml; first run will ask you to log in
```

`public/_headers` sets security headers (including a Content Security Policy) and long-term caching for fingerprinted assets.

---

## Inquiry form

The form validates every step in the browser, then posts JSON to `/api/contact`. The Pages Function in `functions/api/contact.ts` re-validates, filters bots (a hidden honeypot field and a minimum fill time), and emails the inquiry to you through [Resend](https://resend.com), with Reply-To set to the visitor.

**Setup (about 10 minutes):**

1. Create a Resend account and verify your sending domain (add the DNS records it gives you; if your DNS is on Cloudflare this is quick).
2. Create an API key.
3. In Cloudflare Pages → your project → **Settings → Variables and Secrets**, add for Production (and Preview if you want):
   - `RESEND_API_KEY` (as a secret)
   - `CONTACT_TO_EMAIL` — where inquiries arrive
   - `CONTACT_FROM_EMAIL` — e.g. `Glenn Designs <inquiries@yourdomain.com>` on the verified domain
   - optional `ALLOWED_ORIGIN` — e.g. `https://www.glenndesigns.com` to reject posts from elsewhere
4. Redeploy, then send yourself a test inquiry.

Until those are set, the function answers with "The inquiry form is not configured yet." and the form shows its error state with an email fallback, so nothing is lost silently.

**Using another service instead:** set `VITE_CONTACT_ENDPOINT` at build time (for example a Formspree URL) and add that origin to `connect-src` in `public/_headers`.

**Previews without a backend:** building with `VITE_FORM_DEMO=true` makes the form simulate a successful send and says so on the confirmation screen. Never enable this in production.

---

## Project structure

```
src/
  App.tsx                 page shell: nav, sections, cursor, grain
  config.ts               site URL, email, form endpoint flags
  index.css               design tokens (Tailwind @theme), type scale, utilities
  components/             Nav, Logo, Button, Magnetic, Cursor, Reveal, SmoothScroll (Lenis + GSAP)
  hooks/                  media queries, in-view, cursor spotlight
  lib/                    logo geometry (shared by SVG, favicon and 3D), device tiering, scroll state
  three/
    HeroScene.tsx         R3F scene: extruded logo, glass site panels, GLSL aurora, orbit rings
    siteTextures.ts       paints concept-site UIs onto canvases for the 3D panels
  data/concepts.ts        the six concept projects (fictional, labelled as concepts)
  sections/
    Hero, Manifesto, services/, work/, BeforeAfter, Process, Why, contact/, Footer
functions/api/contact.ts  Cloudflare Pages Function for the form
public/                   favicon, icons, OG image, robots.txt, sitemap.xml, _headers, manifest
```

### Design system

- **Colour:** Void `#04060B`, Deep `#0A1020`, Signal blue `#3B8CFF` (from the logo), Ion violet `#8A6BFF` (used sparingly), Steel `#B9C3D3`, Frost `#EDF2FA`.
- **Type:** Unbounded (display, a wide geometric face that echoes the logo's wordmark) and Hanken Grotesk (text). Both are self-hosted through Fontsource; no third-party font requests.
- **Logo:** the "G" mark is defined once in `src/lib/logoShape.ts` and drives the SVG logo, the favicon and the extruded 3D mark.

React Bits and Aceternity UI are copy-in component collections. Rather than pasting generic versions, the equivalent effects (magnetic buttons, word-mask text reveals, spotlight cards, 3D tilt, animated underlines) are built as small custom components here, so they match the brand and add almost no bundle weight.

---

## Performance and accessibility

- The 3D scene is code-split and loaded after first paint, so the headline is the Largest Contentful Paint. A static SVG composition shows first and remains as the fallback when WebGL is unavailable.
- Rendering quality adapts: an initial device tier (cores, memory, screen, Save-Data) sets pixel ratio, bevel detail and glass transmission, and Drei's `PerformanceMonitor` lowers resolution if frame rate drops.
- The render loop stops when the hero is off screen. Auto-scrolling portfolio previews and service animations run only while visible or active.
- Below-the-fold sections are in their own chunk.
- `prefers-reduced-motion`: smooth scrolling, pinned sections, the 3D intro and looping animations are turned off; pinned sections become normal scrolling layouts.
- Touch devices: no custom cursor, magnetic or tilt effects; native momentum scrolling; carousel uses native swipe with snap.
- Semantic landmarks, a skip link, visible focus styles, a keyboard-operable before/after slider (arrows, Shift+arrows, Home/End), a native `<dialog>` for previews (Escape to close), labelled form fields with announced errors and focus moved to the first problem.

---

## What was tested

Rendered and checked with headless Chrome at 1440×900, 1280×800, 820×1180, 390×844 and 360×740: every section, navigation and active-link tracking, the project preview dialog (desktop and mobile views, demo buttons, Escape), the before/after slider (pointer and keyboard), every form step's validation, the error state, reduced motion, the no-WebGL fallback, and the production build under the Content Security Policy from `_headers` with no console errors. Headless Chrome uses software WebGL, so test frame rate on real phones before launch.
