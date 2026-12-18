import { useId } from 'react'
import { GLOW, INNER, OUTER, VIEW_H, VIEW_W, toSvgPath } from '../lib/logoShape'

export function LogoMark({ className = 'h-7 w-auto' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg
      viewBox={`-2 -2 ${VIEW_W + 4} ${VIEW_H + 4}`}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`m${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f7fb" />
          <stop offset="0.45" stopColor="#c3ccd9" />
          <stop offset="1" stopColor="#7d899d" />
        </linearGradient>
        <filter id={`g${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.2" />
        </filter>
      </defs>
      <path d={toSvgPath(GLOW)} fill="#3b8cff" filter={`url(#g${id})`} />
      <path d={toSvgPath(GLOW)} fill="#7db3ff" />
      <path d={toSvgPath(OUTER)} fill={`url(#m${id})`} />
      <path d={toSvgPath(INNER)} fill={`url(#m${id})`} />
    </svg>
  )
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark className="h-6 w-auto sm:h-7" />
      {!compact && (
        <span className="font-display text-[0.8rem] font-medium tracking-[0.2em] sm:text-[0.86rem]">
          <span className="text-frost">GLENN</span>{' '}
          <span className="text-signal-soft">DESIGNS</span>
        </span>
      )}
    </span>
  )
}
