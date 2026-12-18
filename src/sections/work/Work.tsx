import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Plus } from 'lucide-react'
import { CONCEPTS, type Concept } from '../../data/concepts'
import { ConceptSite } from './ConceptSite'
import { DesktopMockup, PhoneMockup } from './Devices'
import { ProjectDialog } from './ProjectDialog'
import { Reveal } from '../../components/Reveal'
import { Magnetic } from '../../components/Magnetic'
import { useDesktop, useReducedMotionPref } from '../../hooks/useMedia'
import { useInView } from '../../hooks/useInView'
import { finePointer } from '../../lib/device'
import { cn } from '../../lib/cn'

function Slide({ c, index, onOpen, active }: { c: Concept; index: number; onOpen: () => void; active: boolean }) {
  const [open, setOpen] = useState(false)
  const devices = useRef<HTMLDivElement>(null)
  const url = c.name.toLowerCase().replace(/[^a-z]+/g, '') + '.com'

  // pointer tilt on the device group
  const tilt = (e: React.PointerEvent) => {
    if (!finePointer() || !devices.current) return
    const r = devices.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    devices.current.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 6}deg)`
  }
  const untilt = () => devices.current && (devices.current.style.transform = '')

  return (
    <article
      data-slide
      aria-roledescription="slide"
      aria-label={`${index + 1} of ${CONCEPTS.length}: ${c.name}, ${c.industry} concept`}
      className="relative flex w-[86vw] shrink-0 snap-center flex-col gap-8 sm:w-[78vw] lg:w-[min(84vw,1320px)] lg:flex-row lg:items-center lg:gap-14"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-[0.62em] left-0 z-0 select-none whitespace-nowrap font-display text-[clamp(4rem,13vw,13rem)] font-semibold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_color-mix(in_srgb,var(--ink)_16%,transparent)] max-lg:-top-[0.5em]"
      >
        {c.industry}
      </span>
      <div className="relative z-10 [perspective:1600px] lg:w-[62%]" onPointerMove={tilt} onPointerLeave={untilt}>
        <div
          ref={devices}
          data-cursor="View"
          onClick={onOpen}
          className="relative cursor-pointer pb-[9%] pr-[9%] transition-transform duration-700 ease-[var(--ease-out-expo)] [transform-style:preserve-3d]"
        >
          <DesktopMockup url={url} play={active}>
            <ConceptSite c={c} device="desktop" />
          </DesktopMockup>
          <PhoneMockup play={active} className="absolute bottom-0 right-0 w-[24%] [transform:translateZ(60px)]">
            <ConceptSite c={c} device="phone" />
          </PhoneMockup>
        </div>
      </div>

      <div className="relative z-10 lg:w-[38%]">
        <p className="flex items-center gap-3 text-sm text-[var(--muted)]">
          <span className="rounded-full border border-[color-mix(in_srgb,var(--ink)_35%,transparent)] px-2.5 py-0.5 text-[var(--ink)]">Concept</span>
          {c.industry}
        </p>
        <h3 className="mt-4 text-[clamp(1.8rem,3vw,3rem)] font-medium leading-[1.02] tracking-[-0.04em] text-[var(--ink)]">{c.name}</h3>
        <p className="mt-3 text-[1.05rem] text-[var(--muted)]">{c.tagline}</p>

        <button
          type="button"
          aria-expanded={open}
          aria-controls={`details-${c.id}`}
          onClick={() => setOpen((o) => !o)}
          className="mt-6 flex items-center gap-3 text-[0.95rem] text-[var(--ink)]"
        >
          <span className={cn('flex h-8 w-8 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--ink)_9%,transparent)] transition-transform duration-500', open && 'rotate-45')}>
            <Plus size={16} aria-hidden />
          </span>
          <span className="link-u">{open ? 'Hide the brief' : 'Read the brief'}</span>
        </button>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              id={`details-${c.id}`}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <p className="pt-5 text-[0.95rem] text-[var(--muted)]">{c.brief}</p>
              <ul className="mt-4 flex flex-col gap-2 text-[0.92rem] text-[var(--muted)]">
                {c.features.map((f) => (
                  <li key={f} className="flex gap-3">
                    <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-[var(--ink)]" />
                    {f}
                  </li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="mt-8">
          <Magnetic>
            <button
              type="button"
              onClick={onOpen}
              className="group relative inline-flex h-13 items-center gap-3 overflow-hidden rounded-full px-7 text-[0.98rem] font-medium text-[var(--ink)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--ink)_35%,transparent)]"
            >
              <span aria-hidden className="absolute inset-0 translate-y-full rounded-full bg-[var(--ink)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
              <span className="relative transition-colors duration-300 group-hover:text-[var(--bg)]">Open live preview</span>
            </button>
          </Magnetic>
        </div>
      </div>
    </article>
  )
}

export function Work() {
  const reduced = useReducedMotionPref()
  const desktop = useDesktop() && !reduced // pinned horizontal scroll only when motion is welcome
  const section = useRef<HTMLElement>(null)
  const pin = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const inView = useInView(section, '0px')
  const [active, setActive] = useState(0)
  const [openConcept, setOpenConcept] = useState<Concept | null>(null)
  const st = useRef<ScrollTrigger | null>(null)
  const pinTrack = useRef<HTMLDivElement>(null)
  // The sticky stage needs a scroll track as tall as one screen plus the
  // sideways distance the slides travel.
  const [trackH, setTrackH] = useState<number | undefined>(undefined)
  useLayoutEffect(() => {
    if (!desktop) return setTrackH(undefined)
    const measure = () => setTrackH(window.innerHeight + Math.max(0, track.current!.offsetWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current!)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [desktop])
  const stage = CONCEPTS[active].stage

  useGSAP(
    () => {
      if (!desktop) return
      const mm = gsap.matchMedia()
      mm.add('(min-width: 1024px)', () => {
        const slides = gsap.utils.toArray<HTMLElement>('[data-slide]')
        const dist = () => track.current!.offsetWidth - window.innerWidth
        const shapeSlides = () => {
          const vw = window.innerWidth
          let best = 0,
            bestD = Infinity
          slides.forEach((s, i) => {
            const r = s.getBoundingClientRect()
            const d = (r.left + r.width / 2 - vw / 2) / vw // -1..1 around centre
            if (Math.abs(d) < bestD) {
              bestD = Math.abs(d)
              best = i
            }
            const c = gsap.utils.clamp(-1, 1, d)
            gsap.set(s, { rotateY: c * -14, z: -Math.abs(c) * 160, opacity: 1 - Math.abs(c) * 0.55, transformPerspective: 1800 })
          })
          setActive(best)
        }
        let tween: gsap.core.Tween | null = null
        tween = gsap.to(track.current, {
          x: () => -dist(),
          ease: 'none',
          // driven by the smoothed tween (not raw scroll) so tilt and counter stay in sync with what is on screen
          onUpdate: () => {
            bar.current && (bar.current.style.transform = `scaleX(${tween?.progress() ?? 0})`)
            shapeSlides()
          },
          scrollTrigger: {
            trigger: pinTrack.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.8,
            invalidateOnRefresh: true,
            onRefresh: shapeSlides,
          },
        })
        st.current = tween.scrollTrigger ?? null
      })
    },
    { scope: section, dependencies: [desktop] },
  )

  // jump to a chapter from the index
  const jump = (i: number) => {
    const t = st.current
    if (desktop && t) {
      const y = t.start + ((t.end - t.start) * i) / (CONCEPTS.length - 1)
      const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis
      if (l) l.scrollTo(y, { duration: 1.6 })
      else window.scrollTo({ top: y })
      return
    }
    const slide = track.current?.querySelectorAll<HTMLElement>('[data-slide]')[i]
    slide?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', inline: 'center', block: 'nearest' })
  }

  // touch / tablet: native horizontal scroll with snap
  const onNativeScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const slides = Array.from(el.querySelectorAll<HTMLElement>('[data-slide]'))
    const mid = el.scrollLeft + el.clientWidth / 2
    let best = 0
    slides.forEach((s, i) => {
      if (Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid) < Math.abs(slides[best].offsetLeft + slides[best].offsetWidth / 2 - mid)) best = i
    })
    setActive(best)
    if (bar.current) bar.current.style.transform = `scaleX(${el.scrollLeft / (el.scrollWidth - el.clientWidth || 1)})`
  }

  return (
    <section id="work" ref={section} aria-labelledby="work-title" className="relative bg-void">
      <div className="container-x pb-12 pt-28 sm:pt-36 lg:pb-4 lg:pt-44">
        <Reveal as="h2" id="work-title" className="font-display text-[clamp(2.4rem,7.4vw,8.6rem)] font-medium leading-[0.98] tracking-[-0.05em]">
          Designed to Make an Impact.
        </Reveal>
        <div className="mt-8 grid gap-6 lg:mt-10 lg:grid-cols-12">
          <Reveal delay={0.1} className="t-lead max-w-lg lg:col-span-5 lg:col-start-8">
            Six concept sites for six kinds of local business, each designed around how that industry wins customers.
            They are design explorations, not client work. Open any of them and click around.
          </Reveal>
        </div>
      </div>

      <div ref={pinTrack} className="relative" style={{ height: trackH }}>
      <div
        ref={pin}
        className={cn('overflow-hidden transition-colors duration-[900ms] ease-out', desktop ? 'sticky top-0 flex h-[100vh] flex-col justify-center' : 'relative py-14')}
        style={{ background: stage.bg, '--bg': stage.bg, '--ink': stage.ink, '--muted': stage.muted } as React.CSSProperties}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 transition-[background] duration-[900ms]"
          style={{ background: `radial-gradient(60% 70% at 30% 55%, ${stage.glow}, transparent 70%)` }}
        />
        <div
          ref={track}
          onScroll={desktop ? undefined : onNativeScroll}
          className={cn(
            'relative flex gap-6 pt-[clamp(3rem,7vw,7rem)] sm:gap-10 lg:gap-[8vw]',
            desktop
              ? 'w-max pl-[max(1.25rem,calc((100vw-min(84vw,1320px))/2))] pr-[max(1.25rem,calc((100vw-min(84vw,1320px))/2))]'
              : 'no-scrollbar snap-x snap-mandatory overflow-x-auto px-5 pb-4 sm:px-[11vw]',
          )}
        >
          {CONCEPTS.map((c, i) => (
            <Slide key={c.id} c={c} index={i} active={inView && active === i} onOpen={() => setOpenConcept(c)} />
          ))}
        </div>

        <nav
          aria-label="Concept projects"
          className={cn('container-x relative mt-8', desktop && 'absolute bottom-7 left-1/2 mt-0 -translate-x-1/2')}
        >
          <div className="relative mb-3 h-px bg-[color-mix(in_srgb,var(--ink)_14%,transparent)]">
            <div ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-[var(--ink)]" />
          </div>
          <ol className="no-scrollbar flex gap-x-6 overflow-x-auto text-sm sm:justify-between">
            {CONCEPTS.map((c, i) => (
              <li key={c.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => jump(i)}
                  aria-current={active === i ? 'true' : undefined}
                  className={cn('py-1 transition-colors duration-500', active === i ? 'text-[var(--ink)]' : 'text-[color-mix(in_srgb,var(--ink)_45%,transparent)] hover:text-[var(--ink)]')}
                >
                  {c.industry}
                </button>
              </li>
            ))}
          </ol>
        </nav>
      </div>
      </div>

      <ProjectDialog concept={openConcept} onClose={() => setOpenConcept(null)} />
    </section>
  )
}
