/**
 * Site-wide settings. Update these before launch (see README → "Before launch").
 */
export const SITE = {
  name: 'Glenn Designs',
  /** Public URL without trailing slash. Also update index.html, public/sitemap.xml and public/robots.txt. */
  url: 'https://www.glenndesigns.com',
  /** Shown on the site as a direct contact option. */
  email: 'glenndesigns6@gmail.com',
}

/** Where the inquiry form posts. Defaults to the Cloudflare Pages Function in /functions/api/contact.ts. */
export const CONTACT_ENDPOINT: string = import.meta.env.VITE_CONTACT_ENDPOINT || '/api/contact'

/** Build-time flag for previews without a backend: the form simulates a successful send. */
export const FORM_DEMO = import.meta.env.VITE_FORM_DEMO === 'true'
