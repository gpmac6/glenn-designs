import { useRef, type ReactNode } from 'react'
import { useReducedMotionPref } from '../hooks/useMedia'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { LogoMark } from '../components/Logo'

/*
  Editorial hinge between the hero and the services. The statement lights up
  word by word as you scroll; three small image chips sit inside the sentence
  and pop in when their words do, like pictures set into a magazine line.
*/

/** A dull, generic website thumbnail. */
function DullSite() {
  return (
    <span className="flex h-full w-full flex-col gap-[8%] bg-[#2a2e36] p-[9%]">
      <span className="h-[14%] w-full rounded-[2px] bg-[#4a505c]" />
      <span className="flex flex-1 gap-[8%]">
        <span className="flex-1 rounded-[2px] bg-[#3a3f49]" />
        <span className="flex flex-1 flex-col gap-[12%]">
          <span className="h-[18%] rounded-[2px] bg-[#4a505c]" />
          <span className="h-[18%] w-2/3 rounded-[2px] bg-[#4a505c]" />
        </span>
      </span>
    </span>
  )
}

/** Your mark, lit. */
function YoursChip() {
  return (
    <span className="flex h-full w-full items-center justify-center bg-[radial-gradient(circle_at_60%_70%,#2a5fd6,#0a1226_70%)]">
      <LogoMark className="h-[58%] w-auto drop-shadow-[0_0_12px_rgba(90,160,255,0.8)]" />
    </span>
  )
}

/** An incoming call. */
function CallChip() {
  return (
    <span className="relative flex h-full w-full items-center justify-center bg-signal">
      <span className="absolute h-[46%] w-[24%] animate-[pulse-ring_1.6s_ease-out_infinite] rounded-full border-2 border-white/70" />
      <svg viewBox="0 0 24 24" className="relative h-[46%] w-auto" fill="white" aria-hidden>
        <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z" />
      </svg>
    </span>
  )
}

const Chip = ({ children, label }: { children: ReactNode; label: string }) => (
  <span
    data-w
    data-chip
    role="img"
    aria-label={label}
    className="mx-[0.12em] inline-block h-[0.78em] w-[1.5em] translate-y-[0.08em] overflow-hidden rounded-[0.2em] align-baseline shadow-[0_0_0_1px_rgb(185_195_211/0.18)]"
  >
    {children}
  </span>
)

type Token = string | { chip: ReactNode; label: string }

const TOKENS: Token[] = [
  ...'Most small-business websites'.split(' '),
  { chip: <DullSite />, label: 'a generic website' },
  ...'look fine and do nothing. Yours'.split(' '),
  { chip: <YoursChip />, label: 'the Glenn Designs mark' },
  ...'should be the reason a customer calls you'.split(' '),
  { chip: <CallChip />, label: 'an incoming phone call' },
  ...'instead of the business down the street.'.split(' '),
]

export function Manifesto() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null) // tall scroll track; the statement sticks inside it
  const reduced = useReducedMotionPref()

  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const ws = gsap.utils.toArray<HTMLElement>('[data-w]')
        gsap.set(ws, { opacity: 0.12 })
        gsap.set('[data-chip]', { scale: 0.3, rotate: -8 })
        gsap.set('[data-close]', { opacity: 0, y: 30 })
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: track.current, start: 'top top', end: 'bottom bottom', scrub: 0.5 },
        })
        tl.to(ws, { opacity: 1, scale: 1, rotate: 0, stagger: 0.08, duration: 0.25 })
          .to('[data-glow]', { opacity: 1, scale: 1, duration: ws.length * 0.08 }, 0)
          .to('[data-close]', { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out' }, '>-0.1')
      })
    },
    { scope: track },
  )

  return (
    <div ref={track} className={reduced ? 'relative bg-void' : 'relative h-[250svh] bg-void'}>
    <section
      id="manifesto"
      ref={root}
      aria-label="Why it matters"
      className={reduced ? 'relative flex min-h-[100svh] items-center overflow-hidden py-24' : 'sticky top-0 flex h-[100svh] items-center overflow-hidden'}
    >
      <div
        data-glow
        aria-hidden
        className="pointer-events-none absolute left-[30%] top-1/2 h-[90vmin] w-[90vmin] -translate-x-1/2 -translate-y-1/2 scale-75 rounded-full bg-[radial-gradient(circle,rgb(59_140_255/0.13),transparent_62%)] opacity-0"
      />
      <div className="container-x relative">
        <p className="max-w-[19em] font-display text-[clamp(1.75rem,4.5vw,4.6rem)] font-medium leading-[1.12] tracking-[-0.035em]">
          {TOKENS.map((t, i) =>
            typeof t === 'string' ? (
              <span key={i} data-w>
                {t}{' '}
              </span>
            ) : (
              <span key={i}>
                <Chip label={t.label}>{t.chip}</Chip>{' '}
              </span>
            ),
          )}
        </p>
        <p
          data-close
          className="steel-text mt-10 text-right font-display text-[clamp(1.5rem,3vw,3rem)] font-medium tracking-[-0.03em] sm:mt-14"
        >
          That’s the website we build.
        </p>
      </div>
    </section>
    </div>
  )
}
