/**
 * Concept projects. These are design explorations created by Glenn Designs to
 * show range across industries — not client work. Every business name here is
 * fictional and is labelled "Concept" wherever it appears.
 */
export type ConceptId = 'construction' | 'realestate' | 'restaurant' | 'fitness' | 'landscaping' | 'professional'

export interface Concept {
  id: ConceptId
  industry: string
  name: string
  tagline: string
  /** What the concept is designed to do for this kind of business. */
  brief: string
  features: string[]
  palette: { bg: string; surface: string; ink: string; muted: string; accent: string; accentInk: string }
  /** The world the portfolio stage turns into while this concept is on screen. */
  stage: { bg: string; ink: string; muted: string; glow: string }
  font: { display: string; body: string; displayWeight: number; upper?: boolean; italic?: boolean; stretch?: string; tracking?: string }
  nav: string[]
  hero: { kicker: string; title: string; cta: string; secondary: string }
  sections: { title: string; items: { name: string; detail: string }[] }
  closing: string
}

const HANKEN = '"Hanken Grotesk Variable", system-ui, sans-serif'
const FRAUNCES = '"Fraunces Variable", Georgia, serif'

export const CONCEPTS: Concept[] = [
  {
    id: 'construction',
    stage: { bg: '#15120c', ink: '#f2efe9', muted: '#a8a296', glow: 'rgb(242 169 59 / 0.22)' },
    industry: 'Construction',
    name: 'Ironline Builders',
    tagline: 'Commercial and residential builds, on schedule.',
    brief:
      'A general contractor site built to win bigger bids: project credentials up front, a clear service map, and a quote request that collects scope, budget and timeline in one pass.',
    features: ['Project gallery filtered by sector', 'Multi-step quote request', 'Safety and licensing section'],
    palette: { bg: '#141619', surface: '#1e2125', ink: '#f2efe9', muted: '#9a9790', accent: '#f2a93b', accentInk: '#141619' },
    font: { display: '"Oswald Variable", Impact, sans-serif', body: HANKEN, displayWeight: 600, upper: true, tracking: '0.01em' },
    nav: ['Projects', 'Services', 'Safety', 'Quote'],
    hero: { kicker: 'General contractor', title: 'Built right. Built to last.', cta: 'Request a quote', secondary: 'See projects' },
    sections: {
      title: 'What we build',
      items: [
        { name: 'Commercial fit-outs', detail: 'Offices, retail and hospitality' },
        { name: 'Custom homes', detail: 'Ground-up residential builds' },
        { name: 'Renovations', detail: 'Structural and interior upgrades' },
      ],
    },
    closing: 'Tell us about your site.',
  },
  {
    id: 'realestate',
    stage: { bg: '#e6dfd4', ink: '#1d2321', muted: '#5c5850', glow: 'rgb(167 128 79 / 0.28)' },
    industry: 'Real estate',
    name: 'Harbor & Vale',
    tagline: 'Coastal homes, quietly represented.',
    brief:
      'A boutique brokerage concept with an editorial listing experience: generous photography space, a calm palette and a valuation request that feels personal rather than transactional.',
    features: ['Featured listings with map view', 'Home valuation request', 'Neighbourhood guides'],
    palette: { bg: '#efe9e1', surface: '#e4dcd1', ink: '#1d2321', muted: '#6c6a63', accent: '#a7804f', accentInk: '#ffffff' },
    font: { display: FRAUNCES, body: HANKEN, displayWeight: 300, tracking: '-0.02em' },
    nav: ['Listings', 'Sell', 'Neighbourhoods', 'Contact'],
    hero: { kicker: 'Residential brokerage', title: 'Homes with a view of what matters.', cta: 'View listings', secondary: 'Value my home' },
    sections: {
      title: 'Featured homes',
      items: [
        { name: 'The Lantern House', detail: '4 bed · Harbourfront' },
        { name: 'Willow Lane', detail: '3 bed · Old Town' },
        { name: 'North Point Loft', detail: '2 bed · Waterside' },
      ],
    },
    closing: 'Thinking of selling? Start with a conversation.',
  },
  {
    id: 'restaurant',
    stage: { bg: '#220c0a', ink: '#f3e6d3', muted: '#c9ab90', glow: 'rgb(226 87 43 / 0.28)' },
    industry: 'Restaurant',
    name: 'Ember & Oak',
    tagline: 'Wood-fired kitchen and wine bar.',
    brief:
      'A restaurant site that makes people hungry and gets them booked: the menu is one tap away, hours and location are never more than a scroll from view, and reservations are the primary action.',
    features: ['Seasonal menu with dietary tags', 'Reservation flow', 'Private dining enquiries'],
    palette: { bg: '#2a0f0d', surface: '#3a1714', ink: '#f3e6d3', muted: '#c2a58a', accent: '#e2572b', accentInk: '#ffffff' },
    font: { display: FRAUNCES, body: HANKEN, displayWeight: 500, italic: true, tracking: '-0.02em' },
    nav: ['Menu', 'Wine', 'Private dining', 'Book'],
    hero: { kicker: 'Wood-fired since day one', title: 'Fire, smoke and good company.', cta: 'Book a table', secondary: 'See the menu' },
    sections: {
      title: 'From the fire',
      items: [
        { name: 'Charred leeks', detail: 'Hazelnut, brown butter' },
        { name: 'Oak-roast chicken', detail: 'Salsa verde, potatoes' },
        { name: 'Ember-baked pear', detail: 'Honey, crème fraîche' },
      ],
    },
    closing: 'Tables for tonight are open.',
  },
  {
    id: 'fitness',
    stage: { bg: '#0b0c08', ink: '#f4f4f2', muted: '#9a9a94', glow: 'rgb(212 255 58 / 0.16)' },
    industry: 'Fitness',
    name: 'Pulse Athletic Club',
    tagline: 'Strength and conditioning for every level.',
    brief:
      'A gym site with energy that matches the floor: bold type, a live-feeling class schedule and a free-trial sign-up that removes every reason to put it off.',
    features: ['Weekly class timetable', 'Coach profiles', 'Free trial booking'],
    palette: { bg: '#0c0c0d', surface: '#18181a', ink: '#f4f4f2', muted: '#8c8c88', accent: '#d4ff3a', accentInk: '#0c0c0d' },
    font: { display: '"Archivo Variable", system-ui, sans-serif', body: HANKEN, displayWeight: 900, upper: true, italic: true, stretch: '125%', tracking: '-0.01em' },
    nav: ['Classes', 'Coaches', 'Pricing', 'Free trial'],
    hero: { kicker: 'Open 5am to 10pm', title: 'Stronger every session.', cta: 'Start free trial', secondary: 'Class schedule' },
    sections: {
      title: 'This week',
      items: [
        { name: 'Power hour', detail: 'Mon · Wed · 6:00' },
        { name: 'Engine', detail: 'Tue · Thu · 18:30' },
        { name: 'Mobility', detail: 'Sat · 9:00' },
      ],
    },
    closing: 'Your first week is on us.',
  },
  {
    id: 'landscaping',
    stage: { bg: '#dce3cf', ink: '#1f3325', muted: '#4f5d4c', glow: 'rgb(47 90 58 / 0.25)' },
    industry: 'Landscaping',
    name: 'Verdant Grounds',
    tagline: 'Garden design, build and care.',
    brief:
      'A landscaping concept that sells outdoor living, not lawn mowing: seasonal service plans, a visual project story and an estimate form that asks about the space before the price.',
    features: ['Seasonal care plans', 'Design-build project stories', 'Site estimate request'],
    palette: { bg: '#f1f0e6', surface: '#e2e5d3', ink: '#1f3325', muted: '#5f6b5c', accent: '#2f5a3a', accentInk: '#f1f0e6' },
    font: { display: FRAUNCES, body: HANKEN, displayWeight: 600, tracking: '-0.03em' },
    nav: ['Design', 'Maintenance', 'Projects', 'Estimate'],
    hero: { kicker: 'Design · Build · Care', title: 'Outdoor spaces worth stepping into.', cta: 'Get an estimate', secondary: 'Our projects' },
    sections: {
      title: 'Seasonal care',
      items: [
        { name: 'Spring refresh', detail: 'Beds, mulch, first cut' },
        { name: 'Summer care', detail: 'Weekly mowing and edging' },
        { name: 'Autumn clean-up', detail: 'Leaves, pruning, aeration' },
      ],
    },
    closing: 'Walk your yard with us.',
  },
  {
    id: 'professional',
    stage: { bg: '#0f1b2d', ink: '#f5f3ee', muted: '#a3abb9', glow: 'rgb(42 127 134 / 0.35)' },
    industry: 'Professional services',
    name: 'Lexwell Advisory',
    tagline: 'Accounting and advisory for owner-led businesses.',
    brief:
      'An advisory firm site that earns trust before the first call: plain-language services, partner introductions and a consultation booking that sets expectations clearly.',
    features: ['Service pages in plain language', 'Partner profiles', 'Consultation booking'],
    palette: { bg: '#f5f3ee', surface: '#e9e5dc', ink: '#0f1b2d', muted: '#5d6472', accent: '#0f1b2d', accentInk: '#f5f3ee' },
    font: { display: FRAUNCES, body: HANKEN, displayWeight: 400, tracking: '-0.02em' },
    nav: ['Services', 'Team', 'Insights', 'Book a call'],
    hero: { kicker: 'Accounting · Tax · Advisory', title: 'Clear numbers. Confident decisions.', cta: 'Book a consultation', secondary: 'Our services' },
    sections: {
      title: 'How we help',
      items: [
        { name: 'Bookkeeping & payroll', detail: 'Monthly, handled' },
        { name: 'Tax planning', detail: 'Year-round, not just April' },
        { name: 'Growth advisory', detail: 'Forecasts and funding' },
      ],
    },
    closing: 'A 30-minute call is a good place to start.',
  },
]
