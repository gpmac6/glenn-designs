import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { Reveal } from '../components/Reveal'
import { useDesktop, useReducedMotionPref } from '../hooks/useMedia'
import { cn } from '../lib/cn'

const STEPS = [
  { n: '01', title: 'Discover', body: 'We learn about your business, customers, and goals.', more: 'A focused conversation and a look at your market, so the site is built around how your customers actually decide.' },
  { n: '02', title: 'Design', body: 'We create a unique visual direction tailored to your brand.', more: 'You see real pages, not mood words. We refine together until it feels unmistakably yours.' },
  { n: '03', title: 'Develop', body: 'We build a fast, responsive, and engaging website.', more: 'Hand-built, tested on real phones and browsers, and set up so you can update the essentials yourself.' },
  { n: '04', title: 'Launch', body: 'We prepare your website for launch and help your business establish its online presence.', more: 'Domain, analytics, search basics and a careful go-live, then we stay on hand as you grow.' },
]

/* ---------- supporting visuals ---------- */
function DiscoverArt() {
  const notes = ['Who are your best customers?', 'What makes you different?', 'What should a visitor do first?']
  return (
    <div className="relative flex h-full items-center justify-center">
      {[1, 0.72, 0.44].map((s) => (
        <div key={s} className="absolute aspect-square rounded-full border border-signal/20" style={{ width: `${s * 78}%` }} />
      ))}
      <div className="absolute aspect-square w-[78%] animate-[sweep_5s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,rgb(59_140_255/0.35),transparent_25%)]" />
      <div className="relative flex flex-col items-start gap-3">
        {notes.map((t, i) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: i % 2 ? 24 : 0 }}
            transition={{ delay: 0.2 + i * 0.25, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="glass rounded-full px-4 py-2 text-[0.9rem] text-frost"
          >
            {t}
          </motion.span>
        ))}
      </div>
    </div>
  )
}

function DesignArt() {
  const sw = ['#0f1b2d', '#3b8cff', '#8a6bff', '#e9edf5', '#f2a93b']
  return (
    <div className="flex h-full flex-col justify-center gap-6 p-[8%]">
      <div className="flex gap-2">
        {sw.map((c, i) => (
          <motion.div
            key={c}
            className="h-20 flex-1 rounded-md shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]"
            style={{ background: c }}
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.07, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        ))}
      </div>
      <div className="flex items-end gap-6">
        <motion.span
          className="font-display text-[5.5rem] font-semibold leading-none tracking-[-0.05em]"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          Aa
        </motion.span>
        <div className="flex flex-1 flex-col gap-2 pb-3">
          <div className="h-2.5 w-full rounded-full bg-frost/70" />
          <div className="h-2.5 w-4/5 rounded-full bg-frost/30" />
          <div className="h-2.5 w-3/5 rounded-full bg-frost/15" />
        </div>
      </div>
    </div>
  )
}

function DevelopArt() {
  const lines = [
    ['<', 'section', ' class=', '"hero"', '>'],
    ['  <', 'h1', '>', 'Built to be found', '</', 'h1', '>'],
    ['  <', 'Button', ' href=', '"/book"', '>'],
    ['    Book a visit'],
    ['  </', 'Button', '>'],
    ['</', 'section', '>'],
  ]
  const colors = ['text-muted', 'text-signal-soft', 'text-[#c7a6ff]', 'text-[#9fe0c9]', 'text-muted', 'text-signal-soft', 'text-muted']
  return (
    <div className="flex h-full items-center p-[7%]">
      <div className="w-full rounded-xl border hairline bg-[#060a14] p-5 font-[ui-monospace,Menlo,monospace] text-[0.82rem] leading-7 sm:text-[0.92rem]">
        {lines.map((l, i) => (
          <motion.div key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.18 }} className="whitespace-pre">
            <span className="mr-4 inline-block w-4 text-right text-frost/20">{i + 1}</span>
            {l.map((t, j) => (
              <span key={j} className={colors[j % colors.length]}>
                {t}
              </span>
            ))}
          </motion.div>
        ))}
        <span className="ml-8 inline-block h-4 w-2 animate-pulse bg-signal align-middle" />
      </div>
    </div>
  )
}

function LaunchArt() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-7 p-[8%]">
      <div className="w-full overflow-hidden rounded-xl border hairline bg-[#060a14]">
        <div className="flex items-center gap-2 border-b hairline px-4 py-3 text-sm text-steel">
          <span className="relative flex h-2.5 w-2.5">
            <span className="absolute inset-0 animate-[pulse-ring_1.8s_ease-out_infinite] rounded-full bg-[#38d39f]" />
            <span className="relative h-2.5 w-2.5 rounded-full bg-[#38d39f]" />
          </span>
          yourbusiness.com
        </div>
        <div className="h-1 bg-frost/5">
          <motion.div className="h-full bg-signal" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }} />
        </div>
        <div className="flex flex-col gap-2 p-5">
          <div className="h-3 w-2/3 rounded-full bg-frost/60" />
          <div className="h-3 w-1/2 rounded-full bg-frost/20" />
        </div>
      </div>
      <motion.span
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.6 }}
        className="rounded-full bg-[#38d39f]/15 px-4 py-1.5 text-sm text-[#7ee8c2]"
      >
        Live
      </motion.span>
    </div>
  )
}

const ARTS = [DiscoverArt, DesignArt, DevelopArt, LaunchArt]

export function Process() {
  const reduced = useReducedMotionPref()
  const pinned = useDesktop() && !reduced
  const root = useRef<HTMLElement>(null)
  const pinEl = useRef<HTMLDivElement>(null)
  const pinTrack = useRef<HTMLDivElement>(null) // tall scroll track; the timeline sticks inside it
  const line = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [step, setStep] = useState(0)

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      if (pinned) {
        mm.add('(min-width: 1024px)', () => {
          ScrollTriggerPin()
        })
      } else if (!reduced) {
        // stacked layout: the connecting line draws as you scroll
        gsap.fromTo(
          line.current,
          { scaleY: 0 },
          { scaleY: 1, ease: 'none', scrollTrigger: { trigger: list.current, start: 'top 70%', end: 'bottom 60%', scrub: true } },
        )
      }
      function ScrollTriggerPin() {
        gsap.fromTo(
          line.current,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: pinTrack.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.5,
              onUpdate: (st) => setStep(Math.min(STEPS.length - 1, Math.floor(st.progress * STEPS.length * 0.999))),
            },
          },
        )
      }
    },
    { scope: root, dependencies: [pinned, reduced] },
  )

  // stacked layout: highlight the step nearest the middle of the screen
  useEffect(() => {
    if (pinned) return
    const items = list.current?.querySelectorAll('[data-step]')
    if (!items) return
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setStep(Number((e.target as HTMLElement).dataset.step))),
      { rootMargin: '-45% 0px -45% 0px' },
    )
    items.forEach((i) => io.observe(i))
    return () => io.disconnect()
  }, [pinned])

  const Art = ARTS[step]

  return (
    <section id="process" ref={root} aria-labelledby="process-title" className="relative bg-deeper">
      <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-signal/40 to-transparent" />

      {pinned ? (
        <div ref={pinTrack} className="relative h-[400svh]">
        <div ref={pinEl} className="sticky top-0 flex h-[100svh] flex-col justify-center overflow-hidden">
          <div className="container-x grid grid-cols-12 items-center gap-10">
            <div className="col-span-5">
              <h2 id="process-title" className="t-section">
                How we work
              </h2>
              <p className="t-lead mt-5 max-w-sm">Four steps from first conversation to a site that is live and working for you.</p>

              <div className="mt-14 flex items-stretch gap-8">
                <div className="relative w-px bg-frost/10">
                  <div ref={line} className="absolute inset-0 origin-top bg-gradient-to-b from-signal to-ion" />
                </div>
                <ol className="flex flex-col gap-6">
                  {STEPS.map((s, i) => (
                    <li key={s.n} className={cn('flex items-baseline gap-5 transition-opacity duration-500', i === step ? 'opacity-100' : 'opacity-35')}>
                      <span className="w-8 text-sm tabular-nums text-signal-soft">{s.n}</span>
                      <span className="font-display text-[1.35rem] font-medium tracking-[-0.02em]">{s.title}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <div className="col-span-7 grid grid-cols-7 items-center gap-8">
              <div className="col-span-3">
                <div className="relative h-[clamp(7rem,13vw,12rem)] overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span
                      key={step}
                      initial={{ y: '100%' }}
                      animate={{ y: 0 }}
                      exit={{ y: '-100%' }}
                      transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
                      className="steel-text absolute font-display text-[clamp(7rem,13vw,12rem)] font-semibold leading-none tracking-[-0.06em]"
                    >
                      {STEPS[step].n}
                    </motion.span>
                  </AnimatePresence>
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={step} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.4 }}>
                    <h3 className="mt-6 text-[2rem] font-medium tracking-[-0.03em]">{STEPS[step].title}</h3>
                    <p className="mt-3 text-[1.1rem] text-frost">{STEPS[step].body}</p>
                    <p className="mt-3 text-steel">{STEPS[step].more}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="col-span-4 aspect-square overflow-hidden rounded-[1.4rem] border hairline bg-void/60">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={step}
                    className="h-full"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.03 }}
                    transition={{ duration: 0.45 }}
                  >
                    <Art />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
        </div>
      ) : (
        <div className="container-x py-28 sm:py-36">
          <Reveal as="h2" id="process-title" className="t-section">
            How we work
          </Reveal>
          <p className="t-lead mt-5 max-w-md">Four steps from first conversation to a site that is live and working for you.</p>
          <ol ref={list} className="relative mt-14 flex flex-col gap-16 pl-10 sm:pl-14">
            <div aria-hidden className="absolute bottom-2 left-[7px] top-2 w-px bg-frost/10 sm:left-[11px]">
              <div ref={line} className="absolute inset-0 origin-top bg-gradient-to-b from-signal to-ion" />
            </div>
            {STEPS.map((s, i) => {
              const A = ARTS[i]
              return (
                <li key={s.n} data-step={i} className="relative">
                  <span
                    className={cn(
                      'absolute -left-10 top-2 h-[15px] w-[15px] rounded-full border-2 transition-colors duration-500 sm:-left-14 sm:h-[23px] sm:w-[23px]',
                      i <= step ? 'border-signal bg-signal' : 'border-frost/20 bg-deeper',
                    )}
                  />
                  <p className="steel-text font-display text-[4.5rem] font-semibold leading-none tracking-[-0.06em]">{s.n}</p>
                  <h3 className="mt-3 text-[1.7rem] font-medium tracking-[-0.03em]">{s.title}</h3>
                  <p className="mt-2 text-frost">{s.body}</p>
                  <p className="mt-2 text-steel">{s.more}</p>
                  <div className="mt-6 aspect-[4/3] max-w-md overflow-hidden rounded-[1.2rem] border hairline bg-void/60">
                    {i <= step + 1 || reduced ? <A /> : null}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>
      )}
    </section>
  )
}
