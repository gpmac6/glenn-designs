import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/cn'

/**
 * Renders children at a fixed virtual width and scales them to the frame.
 * When `play` is on, the page slowly scrolls itself like a screen recording.
 */
function Screen({ width, play, children }: { width: number; play: boolean; children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null)
  const inner = useRef<HTMLDivElement>(null)
  const anim = useRef<Animation | null>(null)
  const [scale, setScale] = useState(0.4)

  useLayoutEffect(() => {
    const el = outer.current!
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width))
    ro.observe(el)
    return () => ro.disconnect()
  }, [width])

  useEffect(() => {
    const o = outer.current!,
      i = inner.current!
    const dist = Math.max(0, i.offsetHeight * scale - o.clientHeight)
    anim.current?.cancel()
    if (!dist || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    anim.current = i.animate(
      [
        { transform: `translateY(0) scale(${scale})`, offset: 0 },
        { transform: `translateY(0) scale(${scale})`, offset: 0.12 },
        { transform: `translateY(${-dist}px) scale(${scale})`, offset: 0.88 },
        { transform: `translateY(${-dist}px) scale(${scale})`, offset: 1 },
      ],
      { duration: Math.max(9000, dist * 22), iterations: Infinity, direction: 'alternate', easing: 'ease-in-out' },
    )
    if (!play) anim.current.pause()
    return () => anim.current?.cancel()
  }, [scale, play])

  return (
    <div ref={outer} className="relative h-full w-full overflow-hidden">
      <div ref={inner} className="origin-top-left" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  )
}

export function DesktopMockup({ url, play, children, className }: { url: string; play: boolean; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-[14px] bg-[#0c1220] shadow-[0_0_0_1px_rgb(185_195_211/0.16),0_50px_100px_-30px_rgb(0_0_0/0.9),0_30px_80px_-40px_rgb(59_140_255/0.35)]',
        className,
      )}
    >
      <div className="flex h-8 items-center gap-1.5 border-b border-white/5 bg-[#111827] px-3.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        <span className="mx-auto max-w-[50%] truncate rounded-md bg-white/[0.06] px-6 py-0.5 text-[11px] text-white/45">{url}</span>
      </div>
      <div className="aspect-[16/10]">
        <Screen width={1280} play={play}>
          {children}
        </Screen>
      </div>
    </div>
  )
}

export function PhoneMockup({ play, children, className }: { play: boolean; children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-[2.1rem] bg-[#0b0f19] p-[6px] shadow-[0_0_0_1px_rgb(185_195_211/0.22),inset_0_0_0_1px_rgb(255_255_255/0.05),0_40px_80px_-20px_rgb(0_0_0/0.9)]',
        className,
      )}
    >
      <div className="relative aspect-[9/19.5] overflow-hidden rounded-[1.75rem]">
        <div className="absolute left-1/2 top-2 z-10 h-[18px] w-[34%] -translate-x-1/2 rounded-full bg-black" />
        <Screen width={390} play={play}>
          {children}
        </Screen>
      </div>
    </div>
  )
}
