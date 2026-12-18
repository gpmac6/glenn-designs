import { useEffect, useRef, useState } from 'react'
import { Monitor, Smartphone, X } from 'lucide-react'
import type { Concept } from '../../data/concepts'
import { ConceptSite } from './ConceptSite'
import { useSmoothScroll } from '../../components/SmoothScroll'
import { cn } from '../../lib/cn'

/** Full live preview of a concept in a native modal dialog. */
export function ProjectDialog({ concept, onClose }: { concept: Concept | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const { lenis } = useSmoothScroll()
  const [device, setDevice] = useState<'desktop' | 'phone'>('desktop')
  const [scale, setScale] = useState(1)
  const [innerH, setInnerH] = useState(0)
  const inner = useRef<HTMLDivElement>(null)
  const W = device === 'desktop' ? 1280 : 390
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    const d = ref.current!
    if (concept) {
      setDevice(window.innerWidth < 768 ? 'phone' : 'desktop')
      if (!d.open) d.showModal()
      lenis()?.stop()
    } else if (d.open) d.close()
    return () => lenis()?.start()
  }, [concept, lenis])

  // scale the 1280px desktop render to the available width
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setScale(Math.min(1, el.clientWidth / W))
      if (inner.current) setInnerH(inner.current.offsetHeight)
    })
    ro.observe(el)
    if (inner.current) ro.observe(inner.current)
    return () => ro.disconnect()
  }, [W, concept])

  useEffect(() => {
    if (!toast) return
    const id = setTimeout(() => setToast(null), 2800)
    return () => clearTimeout(id)
  }, [toast])

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-labelledby="project-title"
      className="m-auto h-[100dvh] max-h-none w-full max-w-none bg-transparent p-0 text-frost backdrop:bg-void/80 backdrop:backdrop-blur-md sm:h-[92dvh] sm:w-[94vw] sm:max-w-[1500px] sm:rounded-[1.5rem] open:animate-[dialogIn_.5s_var(--ease-out-expo)]"
    >
      {concept && (
        <div className="glass flex h-full flex-col overflow-hidden sm:rounded-[1.5rem] lg:flex-row">
          <aside className="flex shrink-0 flex-col gap-5 border-b hairline p-5 sm:p-7 lg:w-[22rem] lg:border-b-0 lg:border-r">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm text-signal-soft">Concept · {concept.industry}</p>
                <h3 id="project-title" className="mt-2 text-[1.6rem] font-medium leading-tight tracking-[-0.03em]">
                  {concept.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-frost/[0.07] hover:bg-frost/[0.14]"
                autoFocus
              >
                <X size={18} aria-hidden />
              </button>
            </div>
            <p className="hidden text-[0.95rem] text-steel sm:block">{concept.brief}</p>
            <ul className="hidden flex-col gap-2 text-[0.92rem] text-steel lg:flex">
              {concept.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <span className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-signal" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="flex gap-2 lg:mt-auto" role="radiogroup" aria-label="Preview device">
              {(
                [
                  ['desktop', Monitor, 'Desktop'],
                  ['phone', Smartphone, 'Mobile'],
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
            <p className="text-xs text-muted">
              A design concept by Glenn Designs. The business is fictional and buttons are demonstrations.
            </p>
          </aside>

          <div className="relative flex min-h-0 min-w-0 flex-1 justify-center bg-[#03050a] p-3 sm:p-6">
            <div
              ref={scroller}
              data-scroller
              data-scale={scale}
              data-lenis-prevent
              className={cn(
                'no-scrollbar relative h-full min-w-0 overflow-y-auto overflow-x-hidden overscroll-contain',
                device === 'desktop' ? 'w-full rounded-lg' : 'w-[390px] max-w-full rounded-[2rem] shadow-[0_0_0_6px_#0b0f19,0_0_0_7px_rgb(185_195_211/0.2)]',
              )}
            >
              <div style={{ width: W * scale, height: innerH * scale || undefined }}>
                <div ref={inner} className="origin-top-left" style={{ transform: `scale(${scale})`, width: W }}>
                  <ConceptSite c={concept} device={device} interactive onDemo={setToast} />
                </div>
              </div>
            </div>
            {toast && (
              <div role="status" className="absolute bottom-8 left-1/2 w-[min(90%,26rem)] -translate-x-1/2 rounded-xl bg-frost px-5 py-4 text-[0.92rem] text-void shadow-2xl">
                {toast}
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  )
}
