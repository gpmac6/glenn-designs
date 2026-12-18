import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { Fingerprint, MessagesSquare, MousePointerClick, Smartphone, Target, Zap, type LucideIcon } from 'lucide-react'
import { useFinePointer } from '../hooks/useMedia'
import { Reveal } from '../components/Reveal'

const POINTS: { line: string; detail: string; icon: LucideIcon }[] = [
  { line: 'Made for you, not a template.', detail: 'Every layout, colour and word is chosen for your business and the people you serve.', icon: Fingerprint },
  { line: 'Built to be explored.', detail: 'Modern, interactive touches that make visitors linger and remember you.', icon: MousePointerClick },
  { line: 'Designed phone-first.', detail: 'We start with the small screen your customers use most, then scale up.', icon: Smartphone },
  { line: 'Fast from the first tap.', detail: 'Lean code, optimised images and careful loading so pages appear quickly.', icon: Zap },
  { line: 'You always know where things stand.', detail: 'Plain-language updates, a clear schedule and one person to talk to.', icon: MessagesSquare },
  { line: 'Every page has a job.', detail: 'Clear calls to action that turn visitors into calls, bookings and enquiries.', icon: Target },
]

/**
 * Editorial split: the heading holds still on the left while six statements
 * pass on the right. Each statement fills with brushed steel as it crosses
 * the middle of the screen; on desktop an emblem follows the cursor.
 */
export function Why() {
  const fine = useFinePointer()
  const root = useRef<HTMLElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 220, damping: 26 })
  const sy = useSpring(y, { stiffness: 220, damping: 26 })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.utils.toArray<HTMLElement>('[data-row]').forEach((row) => {
          const fill = row.querySelector('[data-fill]')
          const detail = row.querySelector('[data-detail]')
          gsap.timeline({ scrollTrigger: { trigger: row, start: 'top 78%', end: 'top 42%', scrub: 0.4 } })
            .fromTo(fill, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'none' })
            .fromTo(detail, { opacity: 0.35, y: 8 }, { opacity: 1, y: 0, ease: 'none' }, 0.3)
        })
      })
    },
    { scope: root },
  )

  const Icon = hover !== null ? POINTS[hover].icon : null

  return (
    <section id="why" ref={root} aria-labelledby="why-title" className="relative py-28 sm:py-36 lg:py-44">
      <div className="container-x grid gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal as="h2" id="why-title" className="t-section">
              Why Glenn Designs
            </Reveal>
            <p className="t-lead mt-6 max-w-sm">A small studio that treats your website as the hardest-working member of your team.</p>
          </div>
        </div>

        <ol
          ref={list}
          className="relative lg:col-span-8"
          onPointerMove={(e) => {
            if (!fine) return
            const r = list.current!.getBoundingClientRect()
            x.set(e.clientX - r.left)
            y.set(e.clientY - r.top)
          }}
          onPointerLeave={() => setHover(null)}
        >
          {POINTS.map((p, i) => (
            <li
              key={p.line}
              data-row
              onPointerEnter={() => fine && setHover(i)}
              className="border-t hairline py-7 last:border-b sm:py-9"
            >
              <p className="relative font-display text-[clamp(1.6rem,3.7vw,3.7rem)] font-semibold leading-[1.04] tracking-[-0.045em]">
                <span aria-hidden className="text-transparent [-webkit-text-stroke:1px_rgb(185_195_211/0.4)]">
                  {p.line}
                </span>
                <span data-fill className="steel-text absolute inset-0">
                  {p.line}
                </span>
              </p>
              <p data-detail className="mt-4 max-w-md text-[1rem] text-steel">
                {p.detail}
              </p>
            </li>
          ))}

          {fine && (
            <motion.div aria-hidden className="pointer-events-none absolute left-0 top-0 z-10" style={{ x: sx, y: sy }}>
              <AnimatePresence>
                {Icon && (
                  <motion.div
                    key={hover}
                    initial={{ scale: 0.4, opacity: 0, rotate: -12 }}
                    animate={{ scale: 1, opacity: 1, rotate: 0 }}
                    exit={{ scale: 0.4, opacity: 0, rotate: 12 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 22 }}
                    className="ml-6 -mt-12 flex h-24 w-24 items-center justify-center rounded-[1.8rem] bg-[linear-gradient(140deg,#3b8cff,#6f7bff)] text-white shadow-[0_20px_60px_-10px_rgb(59_140_255/0.7)]"
                  >
                    <Icon size={36} strokeWidth={1.4} />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </ol>
      </div>
    </section>
  )
}
