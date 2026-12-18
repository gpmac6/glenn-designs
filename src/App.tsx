import { lazy, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { SmoothScroll } from './components/SmoothScroll'
import { Nav } from './components/Nav'
import { Cursor } from './components/Cursor'
import { Hero } from './sections/Hero'
import { Manifesto } from './sections/Manifesto'
import { Services } from './sections/services/Services'

// Below-the-fold sections are split into their own chunk.
const Below = lazy(() => import('./sections/Below'))

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <SmoothScroll>
        <a
          href="#main"
          className="fixed left-4 top-4 z-[80] -translate-y-24 rounded-full bg-frost px-5 py-3 font-medium text-void transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        {/*
          Viewport layer: a zero-height sticky strip holding everything that must
          stay on screen (nav, mobile menu, cursor). Sticky, unlike position: fixed,
          keeps working when a host page wraps the site in a transformed container.
        */}
        <div className="pointer-events-none sticky top-0 z-50 h-0">
          <div className="absolute inset-x-0 top-0 h-[100svh]">
            <Nav />
            <Cursor />
          </div>
        </div>
        <main id="main">
          <Hero />
          <Manifesto />
          <Services />
          <Suspense fallback={<div className="h-[300vh]" aria-hidden />}>
            <Below />
          </Suspense>
        </main>
        <div className="grain" aria-hidden />
      </SmoothScroll>
    </MotionConfig>
  )
}
