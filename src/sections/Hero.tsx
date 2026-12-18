import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ButtonLink } from '../components/Button'
import { LogoMark } from '../components/Logo'
import { useSmoothScroll } from '../components/SmoothScroll'
import { useInView } from '../hooks/useInView'
import { useReducedMotionPref } from '../hooks/useMedia'
import { hasWebGL, qualityTier, type Tier } from '../lib/device'
import { scrollState } from '../lib/scrollState'

const HeroScene = lazy(() => import('../three/HeroScene'))

// Set as three lines on wide screens for a controlled rag; wraps naturally on phones.
const LINES = ['We Build Websites', 'That Make Businesses', 'Impossible to Ignore.']

/** Static composition shown before WebGL is ready, or instead of it. */
function StaticArt() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden bg-void">
      <div className="absolute right-[-10%] top-[5%] h-[70vh] w-[70vh] rounded-full bg-signal/25 blur-[140px]" />
      <div className="absolute bottom-[-20%] left-[-10%] h-[60vh] w-[60vh] rounded-full bg-ion/15 blur-[140px]" />
      <div className="absolute left-1/2 top-[18%] w-[54vw] max-w-[620px] -translate-x-1/2 opacity-90 lg:left-[76%] lg:top-1/2 lg:w-[24vw] lg:-translate-y-1/2">
        <LogoMark className="h-auto w-full drop-shadow-[0_30px_80px_rgba(59,140,255,0.35)]" />
      </div>
    </div>
  )
}

export function Hero() {
  const section = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null) // tall scroll track; the hero sticks inside it
  const content = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotionPref()
  const inView = useInView(section, '0px')
  const { scrollTo } = useSmoothScroll()
  const [mountScene, setMountScene] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [tier] = useState<Tier>(() => qualityTier())
  const [webgl] = useState(() => hasWebGL())

  // Load the 3D chunk after first paint so the headline is the LCP.
  useEffect(() => {
    if (!webgl) return
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void, o?: object) => number }).requestIdleCallback
    const id = idle ? idle(() => setMountScene(true), { timeout: 900 }) : window.setTimeout(() => setMountScene(true), 300)
    return () => {
      if (!idle) clearTimeout(id)
    }
  }, [webgl])

  const onReady = useCallback(() => setSceneReady(true), [])

  const veil = useRef<HTMLDivElement>(null)
  const bloom = useRef<HTMLDivElement>(null)

  // Scroll story: the hero pins while the camera pushes into the lit gap of
  // the G; the copy clears first, then the light fades to the next section.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: track.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: (st) => (scrollState.hero = st.progress),
          },
        })
          .to(content.current, { y: -60, opacity: 0, duration: 0.32 }, 0)
          .to('[data-cue]', { opacity: 0, duration: 0.1 }, 0)
          .fromTo(bloom.current, { opacity: 0, scale: 0.15 }, { opacity: 1, scale: 2.4, duration: 0.3, ease: 'power2.in' }, 0.5)
          .to(bloom.current, { opacity: 0, duration: 0.14 }, 0.86)
          .fromTo(veil.current, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.8)
      })
      return () => {
        scrollState.hero = 0
      }
    },
    { scope: track },
  )

  return (
    <div ref={track} className={reduced ? 'relative' : 'relative h-[220svh]'}>
    <section
      id="home"
      ref={section}
      aria-labelledby="hero-title"
      className="sticky top-0 h-[100svh] min-h-[620px] overflow-hidden"
    >
      <div ref={stage} className="absolute inset-0 will-change-transform">
        <StaticArt />
        {mountScene && (
          <div
            className="absolute inset-0 transition-opacity duration-[1400ms] ease-out"
            style={{ opacity: sceneReady ? 1 : 0 }}
          >
            <Suspense fallback={null}>
              <HeroScene tier={tier} active={inView} reduced={reduced} onReady={onReady} />
            </Suspense>
          </div>
        )}
      </div>

      {/* entering the light of the G, then settling to black for the next section */}
      <div aria-hidden className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center overflow-hidden">
        <div
          ref={bloom}
          className="aspect-square w-[90vmax] shrink-0 rounded-full opacity-0 mix-blend-screen [background:radial-gradient(circle,#dbeaff_0%,#7db3ff_18%,rgb(59_140_255/0.75)_34%,rgb(59_140_255/0)_62%)]"
        />
      </div>
      <div ref={veil} aria-hidden className="pointer-events-none absolute inset-0 z-[1] bg-void opacity-0" />

      {/* legibility scrims */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgb(4_6_11/0.85)_0%,rgb(4_6_11/0.35)_45%,transparent_70%)] max-lg:bg-[linear-gradient(0deg,rgb(4_6_11/0.95)_0%,rgb(4_6_11/0.6)_45%,transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-void" />

      <div ref={content} className="container-x relative z-[2] flex h-full flex-col justify-end pb-[max(2rem,6svh)] lg:justify-center lg:pb-0 lg:pt-16">
        <h1 id="hero-title" className="t-hero">
          {LINES.map((line, i) => (
            <span key={line} className="block overflow-hidden pb-[0.06em]">
              <motion.span
                className="steel-text block"
                initial={reduced ? false : { y: '108%' }}
                animate={{ y: 0 }}
                transition={{ delay: 0.55 + i * 0.12, duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
              >
                {line}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.p
          className="t-lead mt-6 max-w-[34rem] sm:mt-8"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          Glenn Designs creates modern, high-performance websites that capture attention, build trust, and turn
          visitors into customers.
        </motion.p>

        <motion.div
          className="mt-7 flex flex-wrap items-center gap-2.5 sm:mt-10 sm:gap-4"
          initial={reduced ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.3, duration: 1, ease: [0.16, 1, 0.3, 1] }}
        >
          <ButtonLink
            href="#contact"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#contact')
            }}
          >
            Start Your Project
          </ButtonLink>
          <ButtonLink
            variant="ghost"
            href="#work"
            onClick={(e) => {
              e.preventDefault()
              scrollTo('#work')
            }}
          >
            Explore Our Work
          </ButtonLink>
        </motion.div>
      </div>

      {/* scroll cue */}
      <motion.button
        type="button"
        onClick={() => scrollTo('#manifesto')}
        aria-label="Scroll to the next section"
        data-cue
        className="absolute bottom-8 right-[clamp(1.25rem,4vw,3.5rem)] z-[2] hidden items-center gap-4 text-sm text-muted transition-colors hover:text-frost lg:flex"
        initial={reduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
      >
        <span>Scroll to explore</span>
        <span className="relative h-14 w-px overflow-hidden bg-frost/15">
          <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2.2s_var(--ease-in-out-quart)_infinite] bg-signal" />
        </span>
      </motion.button>
    </section>
    </div>
  )
}
