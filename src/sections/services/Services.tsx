import { useEffect, useRef, useState, type ComponentType } from 'react'
import { AnimatePresence, motion, type TargetAndTransition } from 'motion/react'
import { Box, PenTool, RefreshCcw, Search, ShieldCheck, Smartphone, type LucideIcon } from 'lucide-react'
import { CareVisual, DepthVisual, DesignVisual, MobileVisual, RedesignVisual, SearchVisual } from './visuals'
import { useDesktop } from '../../hooks/useMedia'
import { useSpotlight } from '../../hooks/useSpotlight'
import { Reveal } from '../../components/Reveal'
import { cn } from '../../lib/cn'

type Service = {
  id: string
  title: string
  body: string
  icon: LucideIcon
  /** Each icon gets its own small motion when its service is active. */
  iconMotion: TargetAndTransition
  Visual: ComponentType
  tint: string
}

const SERVICES: Service[] = [
  {
    id: 'design',
    title: 'Custom Website Design',
    body: 'A site designed around your business and your customers, so you look like the obvious choice instead of one more template.',
    icon: PenTool,
    iconMotion: { rotate: [0, -18, 0], y: [0, -2, 0] },
    Visual: DesignVisual,
    tint: 'rgb(59 140 255 / .22)',
  },
  {
    id: 'redesign',
    title: 'Website Redesigns',
    body: "Keep what works, fix what doesn't. We turn a tired site into one you're proud to send people to.",
    icon: RefreshCcw,
    iconMotion: { rotate: [0, 360] },
    Visual: RedesignVisual,
    tint: 'rgb(138 107 255 / .2)',
  },
  {
    id: '3d',
    title: 'Interactive & 3D Experiences',
    body: 'Motion, depth and interaction that make people stop scrolling and remember your name.',
    icon: Box,
    iconMotion: { rotateY: [0, 180, 360], scale: [1, 1.15, 1] },
    Visual: DepthVisual,
    tint: 'rgb(90 160 255 / .24)',
  },
  {
    id: 'mobile',
    title: 'Mobile Optimization',
    body: 'Your customers are probably finding you on a phone. Every page is designed for a thumb first, then scaled up.',
    icon: Smartphone,
    iconMotion: { rotate: [0, -12, 12, -6, 0] },
    Visual: MobileVisual,
    tint: 'rgb(59 140 255 / .18)',
  },
  {
    id: 'seo',
    title: 'Search Engine Optimization',
    body: 'Clean structure, fast pages and the right words in the right places, so the people searching for what you do can find you.',
    icon: Search,
    iconMotion: { scale: [1, 1.25, 1], x: [0, 2, 0] },
    Visual: SearchVisual,
    tint: 'rgb(110 140 255 / .2)',
  },
  {
    id: 'care',
    title: 'Website Maintenance',
    body: 'Updates, backups, security checks and small edits handled for you, so your site stays fast and safe without becoming your job.',
    icon: ShieldCheck,
    iconMotion: { scale: [1, 0.85, 1.1, 1] },
    Visual: CareVisual,
    tint: 'rgb(138 107 255 / .18)',
  },
]

function Stage({ s }: { s: Service }) {
  const ref = useRef<HTMLDivElement>(null)
  useSpotlight(ref)
  return (
    <div
      ref={ref}
      className="spotlight relative aspect-[4/3.4] w-full overflow-hidden rounded-[1.4rem] border hairline bg-deeper lg:aspect-[4/4.4]"
    >
      <div
        aria-hidden
        className="absolute inset-0 transition-[background] duration-700"
        style={{ background: `radial-gradient(120% 80% at 80% 0%, ${s.tint}, transparent 60%)` }}
      />
      <AnimatePresence mode="wait">
        <motion.div
          key={s.id}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 0.97, filter: 'blur(6px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(6px)' }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <s.Visual />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export function Services() {
  const desktop = useDesktop()
  const [active, setActive] = useState(0)
  const rows = useRef<(HTMLLIElement | null)[]>([])
  const pointerLock = useRef(0)

  // On desktop, the row crossing the middle of the viewport becomes active
  // (unless the visitor is pointing at a row).
  useEffect(() => {
    if (!desktop) return
    const io = new IntersectionObserver(
      (es) => {
        if (Date.now() - pointerLock.current < 1200) return
        for (const e of es) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i))
      },
      { rootMargin: '-48% 0px -48% 0px' },
    )
    rows.current.forEach((r) => r && io.observe(r))
    return () => io.disconnect()
  }, [desktop])

  const select = (i: number) => {
    pointerLock.current = Date.now()
    setActive(i)
  }

  return (
    <section id="services" aria-labelledby="services-title" className="relative py-28 sm:py-36 lg:py-44">
      <div className="container-x">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <Reveal as="h2" id="services-title" className="t-section lg:col-span-8">
            Everything Your Business Needs to Stand Out Online.
          </Reveal>
          <Reveal delay={0.1} className="t-lead max-w-md lg:col-span-4 lg:pb-3">
            One studio for the whole job, from the first sketch to the updates you need two years from now.
          </Reveal>
        </div>

        <div className="mt-16 grid gap-10 lg:mt-24 lg:grid-cols-12 lg:gap-14">
          <ul className="lg:col-span-7" role="list">
            {SERVICES.map((s, i) => {
              const on = active === i
              const Icon = s.icon
              return (
                <li
                  key={s.id}
                  ref={(el) => {
                    rows.current[i] = el
                  }}
                  data-i={i}
                  className="border-t hairline last:border-b"
                >
                  <button
                    type="button"
                    aria-expanded={on}
                    aria-controls={`svc-${s.id}`}
                    onClick={() => select(i)}
                    onPointerEnter={() => desktop && select(i)}
                    onFocus={() => select(i)}
                    className="group relative flex w-full items-center gap-4 py-6 text-left sm:gap-6 sm:py-7"
                  >
                    <motion.span
                      key={on ? 'on' : 'off'}
                      animate={on ? s.iconMotion : {}}
                      transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                      className={cn('flex w-6 shrink-0 justify-center transition-colors duration-500', on ? 'text-signal' : 'text-muted/60 group-hover:text-steel')}
                    >
                      <Icon size={22} strokeWidth={1.5} aria-hidden />
                    </motion.span>
                    <span
                      className={cn(
                        'font-display text-[clamp(1.35rem,2.6vw,2.5rem)] font-medium leading-[1.08] tracking-[-0.035em] transition-[color,transform] duration-500 ease-[var(--ease-out-expo)]',
                        on ? 'translate-x-1.5 text-frost' : 'text-[#5f6a80] group-hover:text-steel',
                      )}
                    >
                      {s.title}
                    </span>
                    <span
                      aria-hidden
                      className={cn(
                        'absolute -bottom-px left-0 h-px w-full origin-left bg-gradient-to-r from-signal via-signal-soft to-transparent transition-transform duration-700 ease-[var(--ease-out-expo)]',
                        on ? 'scale-x-100' : 'scale-x-0',
                      )}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.div
                        id={`svc-${s.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-[34rem] pb-8 pl-10 text-[1.02rem] text-steel sm:pl-12">{s.body}</p>
                        {!desktop && (
                          <div className="pb-8">
                            <Stage s={s} />
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              )
            })}
          </ul>

          {desktop && (
            <div className="lg:col-span-5">
              <div className="sticky top-28">
                <Stage s={SERVICES[active]} />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
