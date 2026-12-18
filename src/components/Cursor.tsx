import { useEffect, useRef, useState } from 'react'
import { useFinePointer, useReducedMotionPref } from '../hooks/useMedia'

/**
 * A soft ring that trails the native cursor (which stays visible for
 * usability). Grows over interactive elements and shows a short label for
 * elements that set data-cursor="Drag" / "View".
 */
export function Cursor() {
  const fine = useFinePointer()
  const reduced = useReducedMotionPref()
  const ring = useRef<HTMLDivElement>(null)
  const [label, setLabel] = useState('')
  const [state, setState] = useState<'idle' | 'hover' | 'label'>('idle')

  useEffect(() => {
    if (!fine || reduced) return
    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      raf = 0,
      visible = false
    let lastLabel = '',
      lastState: 'idle' | 'hover' | 'label' = 'idle'
    const move = (e: PointerEvent) => {
      x = e.clientX
      y = e.clientY
      if (!visible && ring.current) {
        visible = true
        cx = x
        cy = y
        ring.current.style.opacity = '1'
      }
      const t = (e.target as HTMLElement).closest<HTMLElement>(
        '[data-cursor], a, button, [role="slider"], input, textarea, label, select',
      )
      const l = t?.dataset.cursor ?? ''
      const s = l ? 'label' : t ? 'hover' : 'idle'
      if (l !== lastLabel || s !== lastState) {
        lastLabel = l
        lastState = s
        setLabel(l)
        setState(s)
      }
    }
    const leave = () => {
      visible = false
      if (ring.current) ring.current.style.opacity = '0'
    }
    const loop = () => {
      cx += (x - cx) * 0.2
      cy += (y - cy) * 0.2
      if (ring.current) ring.current.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [fine, reduced])

  if (!fine || reduced) return null

  const size = state === 'label' ? 84 : state === 'hover' ? 44 : 26
  return (
    <div
      ref={ring}
      aria-hidden
      className="pointer-events-none absolute left-0 top-0 z-[70] opacity-0 transition-opacity duration-300"
    >
      <div
        className="flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border text-[0.72rem] font-medium tracking-wide text-white transition-all duration-500 ease-[var(--ease-out-expo)]"
        style={{
          width: size,
          height: size,
          borderColor: state === 'idle' ? 'rgb(185 195 211 / 0.35)' : 'rgb(125 179 255 / 0.8)',
          background: state === 'label' ? 'rgb(59 140 255 / 0.9)' : 'transparent',
          backdropFilter: state === 'label' ? 'blur(6px)' : undefined,
        }}
      >
        {state === 'label' ? label : null}
      </div>
    </div>
  )
}
