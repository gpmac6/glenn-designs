import { useRef, useState, type CSSProperties } from 'react'
import type { Concept } from '../../data/concepts'
import { ConceptArt } from './ConceptArt'

/**
 * A working miniature website for a concept. Rendered at a real device
 * width (1280 or 390 CSS px) and scaled by its frame, so it reads like an
 * actual site. In `interactive` mode the nav, menu and buttons work.
 */
export function ConceptSite({
  c,
  device,
  interactive = false,
  onDemo,
}: {
  c: Concept
  device: 'desktop' | 'phone'
  interactive?: boolean
  onDemo?: (message: string) => void
}) {
  const p = c.palette
  const phone = device === 'phone'
  const root = useRef<HTMLDivElement>(null)
  const [menu, setMenu] = useState(false)

  const vars = {
    '--bg': p.bg,
    '--sf': p.surface,
    '--ink': p.ink,
    '--mt': p.muted,
    '--ac': p.accent,
    '--aci': p.accentInk,
    fontFamily: c.font.body,
    background: p.bg,
    color: p.ink,
    width: phone ? 390 : 1280,
  } as CSSProperties

  const display: CSSProperties = {
    fontFamily: c.font.display,
    fontWeight: c.font.displayWeight,
    fontStyle: c.font.italic ? 'italic' : 'normal',
    textTransform: c.font.upper ? 'uppercase' : 'none',
    letterSpacing: c.font.tracking,
    fontStretch: c.font.stretch,
  }
  const square = c.id === 'construction' || c.id === 'fitness'
  const btnRadius = square ? 4 : 999

  const go = (i: number) => {
    if (!interactive) return
    setMenu(false)
    const target = root.current?.querySelector<HTMLElement>(`[data-sec="${i}"]`)
    const scroller = root.current?.closest('[data-scroller]') as HTMLElement | null
    if (target && scroller) {
      const s = scroller.dataset.scale ? Number(scroller.dataset.scale) : 1
      scroller.scrollTo({ top: target.offsetTop * s - 8, behavior: 'smooth' })
    }
  }
  const demo = (label: string) => {
    if (!interactive) return
    onDemo?.(`"${label}" would open a working form on a live site. This is a design concept.`)
  }

  const tabIndex = interactive ? 0 : -1

  return (
    <div ref={root} style={vars} className="relative select-none" inert={!interactive} aria-hidden={interactive ? undefined : true}>
      {/* nav */}
      <header
        className="sticky top-0 z-10 flex items-center justify-between backdrop-blur"
        style={{ padding: phone ? '18px 22px' : '26px 64px', background: `color-mix(in srgb, ${p.bg} 82%, transparent)` }}
      >
        <span style={{ ...display, fontSize: phone ? 18 : 22, letterSpacing: c.font.upper ? '0.04em' : display.letterSpacing }}>
          {c.name}
        </span>
        {phone ? (
          <button
            type="button"
            tabIndex={tabIndex}
            aria-label="Open menu"
            onClick={() => interactive && setMenu((m) => !m)}
            className="flex flex-col gap-[5px]"
          >
            <span className="block h-[2px] w-6" style={{ background: p.ink }} />
            <span className="block h-[2px] w-6" style={{ background: p.ink }} />
          </button>
        ) : (
          <nav className="flex items-center gap-9 text-[15px]" style={{ color: p.muted }}>
            {c.nav.slice(0, 3).map((n, i) => (
              <button key={n} type="button" tabIndex={tabIndex} onClick={() => go(i)} className="hover:opacity-70">
                {n}
              </button>
            ))}
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => demo(c.nav[3])}
              className="px-5 py-2.5 font-semibold"
              style={{ background: p.accent, color: p.accentInk, borderRadius: btnRadius }}
            >
              {c.nav[3]}
            </button>
          </nav>
        )}
      </header>

      {menu && (
        <div className="absolute inset-x-0 top-[62px] z-20 flex flex-col gap-1 px-6 py-6" style={{ background: p.surface }}>
          {c.nav.map((n, i) => (
            <button key={n} type="button" onClick={() => (i < 3 ? go(i) : demo(n))} className="py-2 text-left text-[20px]" style={display}>
              {n}
            </button>
          ))}
        </div>
      )}

      {/* hero */}
      <section
        className={phone ? 'flex flex-col gap-6' : 'grid grid-cols-12 items-center gap-10'}
        style={{ padding: phone ? '8px 22px 40px' : '40px 64px 96px', minHeight: phone ? undefined : 640 }}
      >
        <div className={phone ? 'order-2' : c.id === 'landscaping' ? 'order-2 col-span-6' : 'col-span-6'}>
          <p className="font-semibold" style={{ color: p.accent, fontSize: phone ? 13 : 15 }}>
            {c.hero.kicker}
          </p>
          <h3 style={{ ...display, fontSize: phone ? (c.id === 'fitness' ? 32 : 40) : c.id === 'fitness' ? 58 : 70, lineHeight: 1.02, marginTop: 16 }}>
            {c.hero.title}
          </h3>
          <p style={{ color: p.muted, fontSize: phone ? 16 : 19, marginTop: 22, maxWidth: 440, lineHeight: 1.5 }}>{c.tagline}</p>
          <div className="flex flex-wrap items-center gap-5" style={{ marginTop: 32 }}>
            <button
              type="button"
              tabIndex={tabIndex}
              onClick={() => demo(c.hero.cta)}
              className="font-semibold"
              style={{ background: p.accent, color: p.accentInk, borderRadius: btnRadius, padding: phone ? '14px 22px' : '16px 28px', fontSize: phone ? 15 : 16 }}
            >
              {c.hero.cta}
            </button>
            <button type="button" tabIndex={tabIndex} onClick={() => go(0)} className="font-medium underline-offset-4 hover:underline" style={{ fontSize: phone ? 15 : 16 }}>
              {c.hero.secondary}
            </button>
          </div>
        </div>
        <div className={phone ? 'order-1' : c.id === 'landscaping' ? 'order-1 col-span-6' : 'col-span-6'}>
          <ConceptArt c={c} className="w-full" />
        </div>
      </section>

      {/* items */}
      <section data-sec="0" style={{ padding: phone ? '40px 22px' : '96px 64px', background: p.surface }}>
        <h4 style={{ ...display, fontSize: phone ? 28 : 44 }}>{c.sections.title}</h4>
        <div className={phone ? 'mt-6 flex flex-col gap-3' : 'mt-12 grid grid-cols-3 gap-6'}>
          {c.sections.items.map((it, i) => (
            <div key={it.name} style={{ background: p.bg, borderRadius: square ? 4 : 18, padding: phone ? 20 : 30 }}>
              <div className="overflow-hidden" style={{ borderRadius: square ? 2 : 12, height: phone ? 120 : 170 }}>
                <ConceptArt c={{ ...c, palette: { ...p, surface: i % 2 ? p.surface : p.bg } }} className="h-full w-full" />
              </div>
              <p className="font-semibold" style={{ marginTop: 18, fontSize: phone ? 17 : 20 }}>
                {it.name}
              </p>
              <p style={{ color: p.muted, fontSize: 15, marginTop: 4 }}>{it.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* features */}
      <section data-sec="1" style={{ padding: phone ? '40px 22px' : '96px 64px' }}>
        <div className={phone ? 'flex flex-col gap-5' : 'grid grid-cols-3 gap-10'}>
          {c.features.map((f) => (
            <div key={f} style={{ borderTop: `1px solid color-mix(in srgb, ${p.ink} 18%, transparent)`, paddingTop: 20 }}>
              <p style={{ ...display, fontSize: phone ? 20 : 26, textTransform: 'none', fontStyle: 'normal' }}>{f}</p>
            </div>
          ))}
        </div>
      </section>

      {/* closing */}
      <section data-sec="2" className="text-center" style={{ padding: phone ? '56px 22px' : '120px 64px', background: p.accent, color: p.accentInk }}>
        <p style={{ ...display, fontSize: phone ? 30 : 56, lineHeight: 1.05 }}>{c.closing}</p>
        <button
          type="button"
          tabIndex={tabIndex}
          onClick={() => demo(c.hero.cta)}
          className="font-semibold"
          style={{ marginTop: 28, background: p.accentInk, color: p.accent, borderRadius: btnRadius, padding: '16px 28px' }}
        >
          {c.hero.cta}
        </button>
      </section>
      <footer className="flex justify-between" style={{ padding: phone ? '24px 22px' : '36px 64px', color: p.muted, fontSize: 14 }}>
        <span>{c.name}</span>
        <span>Design concept by Glenn Designs</span>
      </footer>

    </div>
  )
}
