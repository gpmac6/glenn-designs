import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { Check, Search } from 'lucide-react'
import { useReducedMotionPref } from '../../hooks/useMedia'

/** Flips a boolean on an interval (paused under reduced motion). */
function useToggle(ms: number) {
  const reduced = useReducedMotionPref()
  const [on, setOn] = useState(true)
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setOn((v) => !v), ms)
    return () => clearInterval(id)
  }, [ms, reduced])
  return on
}

const spring = { type: 'spring', stiffness: 120, damping: 20 } as const

/* 1 — Custom design: scattered pieces snap into a composed layout */
export function DesignVisual() {
  const set = useToggle(2600)
  const blocks = [
    { x: 8, y: 8, w: 84, h: 6, c: 'bg-frost/20', s: [-30, -40, -14] },
    { x: 8, y: 24, w: 52, h: 9, c: 'bg-frost/85', s: [40, 30, 10] },
    { x: 8, y: 36, w: 40, h: 9, c: 'bg-frost/85', s: [-20, 60, -8] },
    { x: 8, y: 51, w: 22, h: 6, c: 'bg-signal', s: [60, -30, 18] },
    { x: 64, y: 22, w: 28, h: 36, c: 'bg-gradient-to-br from-signal/70 to-ion/50', s: [-50, 20, 24] },
    { x: 8, y: 68, w: 26, h: 24, c: 'bg-frost/10', s: [30, 50, -20] },
    { x: 37, y: 68, w: 26, h: 24, c: 'bg-frost/10', s: [-40, -60, 12] },
    { x: 66, y: 68, w: 26, h: 24, c: 'bg-frost/10', s: [20, -20, -30] },
  ]
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 grid grid-cols-12 gap-[3%] px-[8%] opacity-40">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="h-full border-x border-signal/10" />
        ))}
      </div>
      {blocks.map((b, i) => (
        <motion.div
          key={i}
          className={`absolute rounded-[3px] ${b.c}`}
          style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%` }}
          animate={
            set
              ? { x: 0, y: 0, rotate: 0, opacity: 1 }
              : { x: b.s[0], y: b.s[1], rotate: b.s[2], opacity: 0.55 }
          }
          transition={{ ...spring, delay: set ? i * 0.05 : 0 }}
        />
      ))}
    </div>
  )
}

/* 2 — Redesign: the same content, before and after */
export function RedesignVisual() {
  const after = useToggle(2400)
  return (
    <div className="relative h-full w-full p-[7%]">
      <motion.div
        layout
        className={
          after
            ? 'flex h-full flex-col gap-4 rounded-xl bg-[#0d1424] p-[8%] shadow-[0_0_0_1px_rgb(125_179_255/0.2)]'
            : 'flex h-full flex-col gap-1.5 bg-[#d8d4c8] p-[3%]'
        }
        transition={spring}
      >
        <motion.div
          layout
          className={after ? 'h-2 w-1/3 rounded-full bg-frost/30' : 'h-5 w-full bg-[#2f4fa0]'}
          transition={spring}
        />
        <motion.p
          layout
          className={
            after
              ? 'mt-auto font-display text-[clamp(1.1rem,2vw,1.6rem)] font-medium leading-tight tracking-tight text-frost'
              : 'font-serif text-[0.95rem] font-bold text-[#b00] underline'
          }
          transition={spring}
        >
          {after ? 'Repairs you can count on.' : 'Welcome to our Website!!!'}
        </motion.p>
        <motion.div
          layout
          className={after ? 'h-2 w-2/3 rounded-full bg-frost/15' : 'h-16 w-full bg-[#9c9a90]'}
          transition={spring}
        />
        <motion.div
          layout
          className={
            after
              ? 'mt-2 h-9 w-32 rounded-full bg-signal'
              : 'h-6 w-24 border-2 border-t-white border-l-white border-b-[#555] border-r-[#555] bg-[#c0c0c0]'
          }
          transition={spring}
        />
      </motion.div>
      <span className="absolute right-[9%] top-[9%] rounded-full bg-void/70 px-3 py-1 text-xs text-steel backdrop-blur">
        {after ? 'After' : 'Before'}
      </span>
    </div>
  )
}

/* 3 — Interactive & 3D: layered panels in real perspective, follow the pointer */
export function DepthVisual() {
  const ref = useRef<HTMLDivElement>(null)
  const [r, setR] = useState({ x: -14, y: 24 })
  return (
    <div
      ref={ref}
      className="flex h-full w-full items-center justify-center [perspective:900px]"
      onPointerMove={(e) => {
        const b = ref.current!.getBoundingClientRect()
        setR({ x: -((e.clientY - b.top) / b.height - 0.5) * 30, y: ((e.clientX - b.left) / b.width - 0.5) * 50 })
      }}
      onPointerLeave={() => setR({ x: -14, y: 24 })}
    >
      <motion.div
        className="relative h-[52%] w-[62%] [transform-style:preserve-3d]"
        animate={{ rotateX: r.x, rotateY: r.y }}
        transition={{ type: 'spring', stiffness: 80, damping: 14 }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="absolute inset-0 rounded-xl border border-signal-soft/30"
            style={{
              transform: `translateZ(${i * 42 - 60}px)`,
              background:
                i === 3
                  ? 'linear-gradient(135deg, rgb(59 140 255 / .55), rgb(138 107 255 / .35))'
                  : `rgb(13 21 38 / ${0.35 + i * 0.12})`,
              boxShadow: i === 3 ? '0 0 60px rgb(59 140 255 / .35)' : undefined,
            }}
          >
            {i === 3 && (
              <div className="flex h-full flex-col justify-end gap-2 p-[10%]">
                <div className="h-2 w-1/2 rounded-full bg-white/80" />
                <div className="h-2 w-1/3 rounded-full bg-white/40" />
              </div>
            )}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/* 4 — Mobile: the same page reflows from desktop to phone */
export function MobileVisual() {
  const phone = useToggle(2200)
  return (
    <div className="flex h-full w-full items-center justify-center p-[7%]">
      <motion.div
        className="flex h-full flex-col gap-2 overflow-hidden border border-frost/15 bg-[#0d1424] p-3"
        animate={{ width: phone ? '42%' : '100%', borderRadius: phone ? 26 : 10 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
      >
        <div className="flex items-center justify-between">
          <div className="h-2 w-10 rounded-full bg-frost/40" />
          <div className="h-2 w-5 rounded-full bg-frost/20" />
        </div>
        <motion.div layout className="mt-2 h-[24%] rounded-md bg-gradient-to-br from-signal/60 to-ion/40" />
        <motion.div layout className="h-2 w-3/4 rounded-full bg-frost/70" />
        <motion.div layout className="h-2 w-1/2 rounded-full bg-frost/30" />
        <div className="mt-1 flex flex-1 flex-wrap content-start gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              layout
              key={i}
              className="h-[42%] min-w-0 flex-1 basis-[28%] rounded-md bg-frost/[0.08]"
              style={{ flexBasis: phone ? '100%' : '28%' }}
              transition={{ type: 'spring', stiffness: 90, damping: 18 }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

/* 5 — SEO: your listing rises to the top of a search */
export function SearchVisual() {
  const top = useToggle(2600)
  const base = ['a', 'b', 'you', 'c', 'd']
  const order = top ? ['you', 'a', 'b', 'c', 'd'] : base
  return (
    <div className="flex h-full w-full flex-col gap-3 p-[8%]">
      <div className="flex items-center gap-3 rounded-full bg-frost/[0.06] px-4 py-3 text-sm text-steel shadow-[inset_0_0_0_1px_rgb(185_195_211/0.14)]">
        <Search size={16} aria-hidden />
        <span>kitchen remodel near me</span>
      </div>
      <ul className="flex flex-1 flex-col gap-2.5 pt-2">
        {order.map((k) => (
          <motion.li
            layout
            key={k}
            transition={spring}
            className={
              k === 'you'
                ? 'rounded-lg bg-signal/15 p-3 shadow-[inset_0_0_0_1px_rgb(59_140_255/0.6)]'
                : 'rounded-lg bg-frost/[0.04] p-3'
            }
          >
            <div className={k === 'you' ? 'text-[0.8rem] font-semibold text-signal-soft' : 'h-2 w-1/3 rounded-full bg-frost/25'}>
              {k === 'you' ? 'Your business' : null}
            </div>
            <div className="mt-2 h-1.5 w-4/5 rounded-full bg-frost/15" />
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

/* 6 — Maintenance: a steady pulse and a checklist that keeps itself done */
export function CareVisual() {
  const reduced = useReducedMotionPref()
  const items = ['Framework and plugins updated', 'Nightly backup saved', 'Security scan clear', 'Content edits published']
  const [n, setN] = useState(reduced ? items.length : 0)
  useEffect(() => {
    if (reduced) return
    const id = setInterval(() => setN((v) => (v >= items.length + 1 ? 0 : v + 1)), 700)
    return () => clearInterval(id)
  }, [reduced, items.length])
  return (
    <div className="flex h-full w-full flex-col justify-between p-[8%]">
      <svg viewBox="0 0 300 80" className="w-full" aria-hidden>
        <path d="M0 40 H300" stroke="rgb(185 195 211 / .12)" />
        <motion.path
          d="M0 40 H90 L105 40 L115 12 L128 68 L140 28 L150 40 H300"
          fill="none"
          stroke="#3b8cff"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 1 }}
          animate={reduced ? { pathLength: 1 } : { pathLength: [0, 1, 1], opacity: [1, 1, 0] }}
          transition={{ duration: 2.2, repeat: reduced ? 0 : Infinity, ease: 'easeInOut' }}
        />
      </svg>
      <ul className="flex flex-col gap-3">
        {items.map((t, i) => (
          <li key={t} className="flex items-center gap-3 text-[0.92rem]">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full transition-colors duration-300 ${
                i < n ? 'bg-signal text-white' : 'bg-frost/[0.06] text-transparent'
              }`}
            >
              <AnimatePresence>
                {i < n && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
                    <Check size={14} strokeWidth={3} aria-hidden />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className={i < n ? 'text-frost' : 'text-muted'}>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
