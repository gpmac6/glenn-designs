import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'motion/react'
import { GripVertical, Monitor, Smartphone } from 'lucide-react'
import { Reveal } from '../components/Reveal'
import { cn } from '../lib/cn'

/* ------------------------------------------------------------------ */
/* The two versions of an example business site (fictional)             */
/* ------------------------------------------------------------------ */

/** A fixed-width, table-era site: it does not adapt to phones at all. */
function OldSite() {
  const link: CSSProperties = { color: '#0000ee', textDecoration: 'underline', fontSize: 13 }
  return (
    <div style={{ width: 1000, fontFamily: '"Times New Roman", Times, serif', background: '#f0f0e8', color: '#222', minHeight: 760 }}>
      <div style={{ background: 'linear-gradient(#3a5da8,#1d3a7a)', padding: '14px 18px', borderBottom: '4px ridge #c9a400' }}>
        <div style={{ fontFamily: 'Georgia, serif', fontSize: 34, color: '#ffde3b', fontWeight: 700, textShadow: '2px 2px 0 #000' }}>
          HOLLIS PLUMBING &amp; HEATING
        </div>
        <div style={{ color: '#fff', fontSize: 13, fontStyle: 'italic' }}>Serving the area since 1987 · Call today!!</div>
      </div>
      <div style={{ background: '#d4d0c8', padding: '4px 10px', display: 'flex', gap: 10, borderBottom: '1px solid #888', flexWrap: 'wrap' }}>
        {['Home', 'About Us', 'Services', 'Plumbing', 'Heating', 'Boilers', 'Drains', 'Coupons', 'Links', 'Guestbook', 'Contact'].map((l) => (
          <span key={l} style={link}>
            {l}
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 14, padding: 14 }}>
        <div style={{ width: 180, background: '#fffbe0', border: '1px solid #c9b458', padding: 10, fontSize: 13 }}>
          <b>QUICK LINKS</b>
          <ul style={{ paddingLeft: 16, margin: '6px 0' }}>
            {['Water heaters', 'Leak repair', 'Emergency', 'Financing', 'FAQ'].map((l) => (
              <li key={l} style={link}>
                {l}
              </li>
            ))}
          </ul>
          <div style={{ marginTop: 14, background: '#000', color: '#0f0', fontFamily: 'monospace', padding: 4, textAlign: 'center' }}>Visitors: 004213</div>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ color: '#c00', fontSize: 28, fontWeight: 700, textAlign: 'center' }}>Welcome to our Website!!!</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 10 }}>
            <div style={{ width: 220, height: 150, background: 'repeating-linear-gradient(45deg,#bbb 0 6px,#ccc 6px 12px)', border: '3px outset #999', display: 'grid', placeItems: 'center', fontSize: 12 }}>
              [photo]
            </div>
            <p style={{ fontSize: 14, lineHeight: 1.3, margin: 0 }}>
              Hollis Plumbing &amp; Heating is a family owned company that has been providing quality plumbing and heating services for many years. We
              do all types of residential and commercial work including repairs, installations, remodeling, drain cleaning, water heaters, boilers and much
              much more. No job is too big or too small! Please call us for a free estimate. We accept Visa, MasterCard and checks. Licensed and insured.
            </p>
          </div>
          <div style={{ marginTop: 14, textAlign: 'center' }}>
            <span style={{ display: 'inline-block', padding: '6px 16px', background: 'linear-gradient(#fefefe,#c8c8c8)', border: '2px outset #aaa', fontSize: 14, fontWeight: 700 }}>
              CLICK HERE FOR A QUOTE
            </span>
          </div>
          <div style={{ marginTop: 14, fontSize: 12, color: '#666', textAlign: 'center' }}>Best viewed in 1024x768 · Last updated 03/14/2011</div>
        </div>
      </div>
    </div>
  )
}

/** The redesign: same business, same information, rebuilt properly. */
function NewSite({ phone }: { phone: boolean }) {
  const ink = '#f2f5f7',
    teal = '#38c6b5',
    bg = '#0b1b24',
    sf = '#112733'
  return (
    <div style={{ width: phone ? 390 : 1000, background: bg, color: ink, fontFamily: '"Hanken Grotesk Variable", system-ui, sans-serif', minHeight: phone ? 820 : 760 }}>
      <div className="flex items-center justify-between" style={{ padding: phone ? '20px 22px' : '24px 48px' }}>
        <div className="flex items-center gap-2.5" style={{ fontWeight: 700, fontSize: phone ? 17 : 19, letterSpacing: '-0.01em' }}>
          <span style={{ width: 26, height: 26, borderRadius: 8, background: teal, display: 'inline-block' }} />
          Hollis
        </div>
        {phone ? (
          <div className="flex flex-col gap-[5px]">
            <span className="block h-[2px] w-6" style={{ background: ink }} />
            <span className="block h-[2px] w-6" style={{ background: ink }} />
          </div>
        ) : (
          <div className="flex items-center gap-8" style={{ fontSize: 15, color: '#a8bac4' }}>
            <span>Services</span>
            <span>Pricing</span>
            <span>Reviews</span>
            <span style={{ background: teal, color: bg, padding: '10px 18px', borderRadius: 999, fontWeight: 700 }}>Book a visit</span>
          </div>
        )}
      </div>
      <div style={{ padding: phone ? '20px 22px' : '56px 48px 40px', display: phone ? 'block' : 'grid', gridTemplateColumns: '1.1fr 0.9fr', gap: 40, alignItems: 'center' }}>
        <div>
          <div style={{ color: teal, fontWeight: 600, fontSize: 14 }}>Plumbing &amp; heating · 24/7 emergency line</div>
          <div style={{ fontFamily: '"Unbounded Variable", sans-serif', fontWeight: 500, fontSize: phone ? 34 : 52, lineHeight: 1.04, letterSpacing: '-0.04em', marginTop: 14 }}>
            Hot water back today. Fixed right the first time.
          </div>
          <p style={{ color: '#a8bac4', fontSize: phone ? 16 : 18, marginTop: 18, lineHeight: 1.5, maxWidth: 440 }}>
            Licensed, family-run plumbers for repairs, boilers and water heaters. Upfront prices before we start.
          </p>
          <div className="flex flex-wrap gap-3" style={{ marginTop: 26 }}>
            <span style={{ background: teal, color: bg, padding: '14px 22px', borderRadius: 999, fontWeight: 700 }}>Book a visit</span>
            <span style={{ border: '1px solid #2c4654', padding: '14px 22px', borderRadius: 999, fontWeight: 600 }}>Call now</span>
          </div>
        </div>
        <div
          style={{
            marginTop: phone ? 28 : 0,
            height: phone ? 220 : 320,
            borderRadius: 20,
            background: `radial-gradient(circle at 70% 30%, ${teal}55, transparent 60%), linear-gradient(135deg, ${sf}, #0e2230)`,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <svg viewBox="0 0 200 160" className="absolute inset-0 h-full w-full" aria-hidden>
            <path d="M30 120 H90 V60 H150" stroke={teal} strokeWidth="10" fill="none" strokeLinecap="round" />
            <circle cx="150" cy="60" r="16" fill="none" stroke={ink} strokeWidth="5" />
            <path d="M90 60 V40" stroke={ink} strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>
      </div>
      <div style={{ padding: phone ? '10px 22px 30px' : '20px 48px 48px', display: 'grid', gridTemplateColumns: phone ? '1fr' : 'repeat(3,1fr)', gap: 14 }}>
        {['Leaks & repairs', 'Boilers & heating', 'Water heaters'].map((t) => (
          <div key={t} style={{ background: sf, borderRadius: 16, padding: '20px 22px' }}>
            <div style={{ fontWeight: 650, fontSize: 17 }}>{t}</div>
            <div style={{ color: '#a8bac4', fontSize: 14, marginTop: 4 }}>Same-week appointments</div>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function Scaled({ width, children }: { width: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [s, setS] = useState(0.5)
  useLayoutEffect(() => {
    const el = ref.current!
    const ro = new ResizeObserver(() => setS(el.clientWidth / width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <div className="origin-top-left" style={{ width, transform: `scale(${s})` }}>
        {children}
      </div>
    </div>
  )
}

type Spot = { id: string; label: string; text: string; desk: [number, number, number, number]; phone: [number, number, number, number] }

// highlight rectangles in % of the frame: [left, top, width, height]
const SPOTS: Spot[] = [
  { id: 'type', label: 'Typography', text: 'One confident typeface with a clear hierarchy replaces five competing fonts.', desk: [4, 14, 52, 36], phone: [4, 10, 90, 30] },
  { id: 'brand', label: 'Branding', text: 'A simple mark and one signature colour, used consistently.', desk: [4, 3, 16, 9], phone: [4, 1.5, 34, 6] },
  { id: 'nav', label: 'Navigation', text: 'Eleven links become three, plus the one action that matters.', desk: [60, 3, 37, 9], phone: [80, 1.5, 16, 6] },
  { id: 'visual', label: 'Visual quality', text: 'Purposeful illustration and space instead of clip art and clutter.', desk: [58, 13, 38, 49], phone: [4, 49, 92, 28] },
  { id: 'mobile', label: 'Mobile', text: 'Built to fit a phone, with tap targets sized for thumbs.', desk: [4, 66, 92, 22], phone: [4, 77, 92, 22] },
]

export function BeforeAfter() {
  const [pos, setPos] = useState(50)
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop')
  const [spot, setSpot] = useState<string | null>(null)
  const frame = useRef<HTMLDivElement>(null)
  const dragging = useRef(false)
  const touched = useRef(false) // any user input cancels the intro sweep
  const inView = useInView(frame, { once: true, amount: 0.5 })
  const reduced = useReducedMotion()

  // a short sweep the first time it comes into view, to show it is draggable
  useEffect(() => {
    if (!inView || reduced) return
    const c = animate(50, [50, 72, 30, 50], {
      duration: 2.4,
      ease: 'easeInOut',
      onUpdate: (v) => !touched.current && setPos(v),
    })
    return () => c.stop()
  }, [inView, reduced])

  const fromPointer = (clientX: number) => {
    const r = frame.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  const onKey = (e: React.KeyboardEvent) => {
    touched.current = true
    const step = e.shiftKey ? 10 : 2
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') setPos((p) => Math.max(0, p - step))
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') setPos((p) => Math.min(100, p + step))
    else if (e.key === 'Home') setPos(0)
    else if (e.key === 'End') setPos(100)
    else return
    e.preventDefault()
  }

  const active = SPOTS.find((s) => s.id === spot)
  const rect = active ? (device === 'desktop' ? active.desk : active.phone) : null

  return (
    <section id="transform" aria-labelledby="ba-title" className="relative overflow-hidden py-28 sm:py-36 lg:py-44">
      <div className="container-x relative">
        <div className="grid gap-8 lg:grid-cols-12">
          <Reveal as="h2" id="ba-title" className="t-section lg:col-span-9 lg:col-start-4">
            Your Business Deserves Better Than an Outdated Website.
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-6 lg:col-start-4">
            <p className="t-lead max-w-md">
              Drag across an example redesign for a fictional plumbing company. Same business, same information, a
              completely different first impression.
            </p>
          </Reveal>
        </div>

        <div className="mt-14 grid gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-14">
          <div className="lg:order-2 lg:col-span-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div className="flex gap-2" role="radiogroup" aria-label="Device">
                {(
                  [
                    ['desktop', Monitor, 'Desktop'],
                    ['phone', Smartphone, 'Phone'],
                  ] as const
                ).map(([d, Icon, label]) => (
                  <button
                    key={d}
                    type="button"
                    role="radio"
                    aria-checked={device === d}
                    onClick={() => setDevice(d)}
                    className={cn(
                      'flex h-10 items-center gap-2 rounded-full px-4 text-sm transition-colors',
                      device === d ? 'bg-frost text-void' : 'bg-frost/[0.06] text-steel hover:text-frost',
                    )}
                  >
                    <Icon size={15} aria-hidden /> {label}
                  </button>
                ))}
              </div>
              <span className="text-sm text-muted">Example redesign</span>
            </div>

            <motion.div
              layout
              transition={{ type: 'spring', stiffness: 120, damping: 22 }}
              className={cn(
                'relative mx-auto overflow-hidden bg-[#f0f0e8] shadow-[0_0_0_1px_rgb(185_195_211/0.16),0_50px_100px_-30px_rgb(0_0_0/0.9)]',
                device === 'desktop' ? 'aspect-[16/11] w-full rounded-xl' : 'aspect-[9/18] w-[min(100%,330px)] rounded-[2rem]',
              )}
            >
              <div
                ref={frame}
                className="absolute inset-0 touch-pan-y select-none"
                data-cursor="Drag"
                onPointerDown={(e) => {
                  dragging.current = true
                  touched.current = true
                  ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
                  fromPointer(e.clientX)
                }}
                onPointerMove={(e) => dragging.current && fromPointer(e.clientX)}
                onPointerUp={() => (dragging.current = false)}
                onPointerCancel={() => (dragging.current = false)}
              >
                {/* before: rendered at a fixed 1000px, shrunk to fit — exactly what a phone does to it */}
                <Scaled width={1000}>
                  <OldSite />
                </Scaled>
                <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
                  <Scaled width={device === 'desktop' ? 1000 : 390}>
                    <NewSite phone={device === 'phone'} />
                  </Scaled>
                  {rect && (
                    <motion.div
                      key={`${spot}-${device}`}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="pointer-events-none absolute rounded-lg border-2 border-signal shadow-[0_0_0_9999px_rgb(4_6_11/0.45),0_0_30px_rgb(59_140_255/0.6)]"
                      style={{ left: `${rect[0]}%`, top: `${rect[1]}%`, width: `${rect[2]}%`, height: `${rect[3]}%` }}
                    />
                  )}
                </div>

                <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-black/75 px-3 py-1 text-xs text-white backdrop-blur">Before</span>
                <span className="pointer-events-none absolute bottom-3 right-3 rounded-full bg-signal px-3 py-1 text-xs text-white">After</span>

                <div className="pointer-events-none absolute inset-y-0 w-px bg-white/90 shadow-[0_0_20px_rgb(59_140_255/0.9)]" style={{ left: `${pos}%` }}>
                  <div
                    role="slider"
                    tabIndex={0}
                    aria-label="Compare before and after"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(pos)}
                    aria-valuetext={`${Math.round(100 - pos)}% showing the redesign`}
                    onKeyDown={onKey}
                    className="pointer-events-auto absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full bg-white text-void shadow-[0_8px_30px_rgb(0_0_0/0.5)]"
                  >
                    <GripVertical size={18} aria-hidden />
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          <div className="lg:order-1 lg:col-span-4 lg:pt-14">
            <p className="text-sm text-muted">What changed</p>
            <ul className="mt-4 flex flex-col">
              {SPOTS.map((s) => {
                const on = spot === s.id
                return (
                  <li key={s.id} className="border-t hairline last:border-b">
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        touched.current = true
                        setSpot(on ? null : s.id)
                        if (!on) setPos(0)
                        if (!on && s.id === 'mobile') setDevice('phone')
                      }}
                      className="group w-full py-5 text-left"
                    >
                      <span className="flex items-center justify-between gap-4">
                        <span className={cn('text-[1.15rem] font-medium transition-colors', on ? 'text-frost' : 'text-steel group-hover:text-frost')}>
                          {s.label}
                        </span>
                        <span className={cn('h-2 w-2 rounded-full transition-colors', on ? 'bg-signal' : 'bg-frost/15')} />
                      </span>
                      <span
                        className={cn(
                          'grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)]',
                          on ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                        )}
                      >
                        <span className="overflow-hidden">
                          <span className="block pt-2 text-[0.95rem] text-muted">{s.text}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
