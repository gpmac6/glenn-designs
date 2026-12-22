/**
 * Live client websites built by Glenn Designs. Everything here describes what
 * is on each site; there are no invented results, quotes or statistics.
 * Screenshots are full-page captures in public/work/ (re-capture them when the
 * sites change).
 */
export interface ClientProject {
  id: string
  kind: 'client'
  /** Business name as it appears on the site. */
  name: string
  industry: string
  location: string
  url: string
  /** Display form of the address, shown in the browser mockup. */
  domain: string
  tagline: string
  /** What the site is and what it does for the business. */
  summary: string
  features: string[]
  shots: {
    desktop: { src: string; width: number; height: number }
    mobile: { src: string; width: number; height: number }
  }
  /** The world the portfolio stage turns into while this project is on screen. */
  stage: { bg: string; ink: string; muted: string; glow: string }
}

export const CLIENTS: ClientProject[] = [
  {
    id: 'sellinginri',
    kind: 'client',
    name: 'Selling in RI',
    industry: 'Real estate',
    location: 'East Greenwich, Rhode Island',
    url: 'https://www.sellinginri.com',
    domain: 'sellinginri.com',
    tagline: 'A personal brand site for Rhode Island REALTOR® Gretel McCrory.',
    summary:
      'Built to make a local agent the obvious call: coastal photography and a clear consultation offer up front, her real Zillow rating and sales record as proof, and a page for every community she serves.',
    features: [
      'Consultation-first hero with one-tap calling',
      'Credibility strip pulled from her real track record',
      'Community pages for eight Rhode Island service areas',
      'Separate buying, selling and reviews pages',
    ],
    shots: {
      desktop: { src: 'work/sellinginri-desktop.webp', width: 1280, height: 2608 },
      mobile: { src: 'work/sellinginri-mobile.webp', width: 390, height: 3088 },
    },
    stage: { bg: '#13202d', ink: '#f6f1e7', muted: '#b9b2a4', glow: 'rgb(201 155 74 / 0.26)' },
  },
  {
    id: 'coreconstruction',
    kind: 'client',
    name: 'Core Construction',
    industry: 'Construction',
    location: 'Rhode Island',
    url: 'https://www.coreconstructionri.com',
    domain: 'coreconstructionri.com',
    tagline: 'A one-stop-shop site for a licensed, multi-trade construction company.',
    summary:
      'Built to show that one accountable team handles every trade: plumbing, heating, electrical, contracting, remodeling and design on a single page, with trade licence numbers and a gallery of finished work to back it up.',
    features: [
      'Six services organised into mechanical and construction',
      'Tabbed directory of trade licence numbers',
      'Filterable gallery of completed projects',
      'Click-to-call and email from every screen',
    ],
    shots: {
      desktop: { src: 'work/coreconstruction-desktop.webp', width: 1280, height: 5528 },
      mobile: { src: 'work/coreconstruction-mobile.webp', width: 390, height: 2617 },
    },
    stage: { bg: '#ecebe7', ink: '#16294a', muted: '#566174', glow: 'rgb(240 138 0 / 0.22)' },
  },
]
