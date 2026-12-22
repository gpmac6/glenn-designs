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
| Form delivery | Create a Resend account and set the Pages variables described in **Inquiry form** below |
| Social share image | `public/og-image.png` (1200×630, a capture of the hero). Replace it if you change the hero. |
| `lastmod` date | `public/sitemap.xml` |

The contact email shown on the site is `glenndesigns6@gmail.com` (set in `src/config.ts` and `index.html`).

The portfolio leads with **live client sites** (`src/data/clients.ts`), followed by **concept projects for fictional businesses** (`src/data/concepts.ts`), each labelled. There are no testimonials or performance statistics on the site; add them only when they are real.

### Adding a client site to the portfolio

1. Capture the site as a full-length screenshot at desktop width (about 1440px wide) and at phone width.
2. Save them as WebP in `public/work/`: desktop resized to 1280px wide, phone to 390px wide.
3. Add an entry to `CLIENTS` in `src/data/clients.ts` with the name, address, a short description, features, the two images (with their pixel sizes) and stage colours from the client's brand. It appears first in the portfolio and in the confirmation email's "recent work" list after you also add it to `DEFAULT_WORK` in `server/emails.ts`.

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

The form validates every step in the browser, then posts JSON to `/api/contact`. The Pages Function in `functions/api/contact.ts` re-validates, filters bots (a hidden honeypot field and a minimum fill time) and sends two emails through [Resend](https://resend.com):

1. **A notification to you** at `glenndesigns6@gmail.com` with everything the customer entered and a "Reply to …" button. Hitting reply in Gmail answers the customer directly.
2. **A thank-you confirmation to the customer**: thanks them for filling out the form, says you'll get back to them as soon as possible, repeats what they sent, explains what happens next and links to your recent client sites. Their replies come to your Gmail.

The templates live in `server/emails.ts`. `npm run test:contact` runs the function against a mocked Resend and writes both emails to `email-preview/` so you can open them in a browser.

### Setup

Resend only lets you email other people (your customers) from a domain you've verified, so setup happens in two stages. The site works after either one.

**Stage 1: notifications to your Gmail (about 5 minutes, no domain needed)**

1. Sign up at resend.com **using glenndesigns6@gmail.com**. Until a domain is verified, Resend's test sender can only deliver to the address you signed up with.
2. Create an API key (Sending access).
3. In Cloudflare Pages → your project → **Settings → Variables and Secrets**, add `RESEND_API_KEY` as a secret for Production, then redeploy.

Now every inquiry arrives in your Gmail. Customers don't get a confirmation yet (your notification says so).

**Stage 2: thank-you emails to customers (once you have your domain)**

1. In Resend → **Domains**, add your domain (for example `glenndesigns.com`) and add the DNS records it shows you. On Cloudflare DNS this takes a few minutes.
2. In Cloudflare Pages, add `CONTACT_FROM_EMAIL` = `Glenn Designs <hello@yourdomain.com>` (any address at the verified domain works; it doesn't need to exist as a mailbox).
3. Optionally add `SITE_URL` = `https://www.yourdomain.com` so links in the emails point at your main address.
4. Redeploy and send yourself a test inquiry.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `RESEND_API_KEY` | yes (secret) | | Resend API key |
| `CONTACT_FROM_EMAIL` | for customer emails | Resend test sender | Sender on your verified domain |
| `CONTACT_TO_EMAIL` | no | `glenndesigns6@gmail.com` | Where notifications go |
| `CONTACT_REPLY_TO` | no | same as above | Where customers' replies go |
| `SITE_URL` | no | the site's own address | Links and logo in the emails |
| `ALLOWED_ORIGIN` | no | | Reject posts from other sites |

If an email can't be sent, nothing is lost silently: a failed confirmation still notifies you, and a failed notification makes the form show its error with your email address as a fallback.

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
  data/clients.ts         live client sites (screenshots in public/work/)
  data/concepts.ts        the six concept projects (fictional, labelled as concepts)
  sections/
    Hero, Manifesto, services/, work/, BeforeAfter, Process, Why, contact/, Footer
functions/api/contact.ts  Cloudflare Pages Function for the form
server/emails.ts          the notification and customer confirmation email templates
scripts/test-contact.ts   tests for the form function (npm run test:contact)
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
