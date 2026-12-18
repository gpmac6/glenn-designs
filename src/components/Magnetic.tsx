import { useRef, type ReactNode } from 'react'
import { finePointer } from '../lib/device'

/**
 * Pulls its child toward the cursor on desktop. The inner layer moves
 * further than the outer one for a subtle parallax inside the button.
 */
export function Magnetic({
  children,
  strength = 0.32,
  className = '',
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inner = useRef<HTMLSpanElement>(null)

  const move = (e: React.PointerEvent) => {
    if (!finePointer() || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    const x = e.clientX - (r.left + r.width / 2)
    const y = e.clientY - (r.top + r.height / 2)
    ref.current.style.transform = `translate3d(${x * strength}px, ${y * strength}px, 0)`
    if (inner.current)
      inner.current.style.transform = `translate3d(${x * strength * 0.45}px, ${y * strength * 0.45}px, 0)`
  }
  const leave = () => {
    if (ref.current) ref.current.style.transform = ''
    if (inner.current) inner.current.style.transform = ''
  }

  return (
    <span
      ref={ref}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`inline-flex transition-transform duration-500 ease-[var(--ease-out-expo)] will-change-transform ${className}`}
    >
      <span ref={inner} className="inline-flex transition-transform duration-500 ease-[var(--ease-out-expo)]">
        {children}
      </span>
    </span>
  )
}
