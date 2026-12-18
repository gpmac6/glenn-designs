import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '../lib/device'
import { scrollState } from '../lib/scrollState'

gsap.registerPlugin(ScrollTrigger)

type ScrollTo = (target: string | number | HTMLElement, opts?: { offset?: number }) => void
const Ctx = createContext<{ scrollTo: ScrollTo; lenis: () => Lenis | null }>({
  scrollTo: () => {},
  lenis: () => null,
})

export const useSmoothScroll = () => useContext(Ctx)

export function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 1,
      // touch keeps native momentum: smoother and more predictable on phones
      syncTouch: false,
    })
    lenisRef.current = lenis
    ;(window as unknown as { __lenis?: Lenis }).__lenis = lenis
    lenis.on('scroll', (l: Lenis) => {
      scrollState.velocity = l.velocity
      ScrollTrigger.update()
    })
    const tick = (t: number) => lenis.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  // Keep every scroll position in step with the real layout: recalculate
  // whenever the page height changes (late fonts, opening accordions, lazy
  // sections, a resized frame) rather than trusting the first measurement.
  useEffect(() => {
    let last = 0
    let timer = 0
    const refresh = () => {
      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const h = document.documentElement.scrollHeight
        if (Math.abs(h - last) < 2) return
        last = h
        ScrollTrigger.refresh()
      }, 150)
    }
    const ro = new ResizeObserver(refresh)
    ro.observe(document.body)
    document.fonts?.addEventListener('loadingdone', refresh)
    document.fonts?.ready.then(refresh)
    return () => {
      ro.disconnect()
      document.fonts?.removeEventListener('loadingdone', refresh)
      window.clearTimeout(timer)
    }
  }, [])

  const scrollTo: ScrollTo = (target, opts) => {
    const offset = opts?.offset ?? 0
    const l = lenisRef.current
    if (l) {
      l.scrollTo(target as never, { offset, duration: 1.4 })
      return
    }
    const el = typeof target === 'string' ? document.querySelector(target) : target
    if (typeof el === 'number') window.scrollTo({ top: el + offset })
    else (el as HTMLElement | null)?.scrollIntoView({ block: 'start' })
  }

  return <Ctx.Provider value={{ scrollTo, lenis: () => lenisRef.current }}>{children}</Ctx.Provider>
}
