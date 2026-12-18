import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Logo } from './Logo'
import { useSmoothScroll } from './SmoothScroll'
import { Magnetic } from './Magnetic'
import { cn } from '../lib/cn'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'services', label: 'Services' },
  { id: 'work', label: 'Our Work' },
  { id: 'process', label: 'Process' },
  { id: 'contact', label: 'Contact' },
] as const

export function Nav() {
  const { scrollTo, lenis } = useSmoothScroll()
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState<string>('home')
  const [hovered, setHovered] = useState<string | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Section the viewport's middle line is inside of → active link.
  // Measured on scroll (sections below the fold load lazily, so an observer set up at mount would miss them).
  useEffect(() => {
    let raf = 0
    const measure = () => {
      raf = 0
      const mid = window.innerHeight / 2
      let current = 'home'
      for (const l of LINKS) {
        const el = document.getElementById(l.id)
        if (el && el.getBoundingClientRect().top <= mid) current = l.id
      }
      setActive(current)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure)
    }
    measure()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(raf)
    }
  }, [])

  // Lock page scroll while the mobile menu is open; close on Escape.
  useEffect(() => {
    const l = lenis()
    if (open) {
      l?.stop()
      document.documentElement.style.overflow = 'hidden'
    } else {
      l?.start()
      document.documentElement.style.overflow = ''
    }
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open, lenis])

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault()
    setOpen(false)
    // wait one frame so the menu's scroll lock is released first
    requestAnimationFrame(() => scrollTo(id === 'home' ? 0 : `#${id}`))
    history.replaceState(null, '', id === 'home' ? ' ' : `#${id}`)
  }

  const indicator = hovered ?? active

  return (
    <>
      <header className="pointer-events-none absolute inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:px-5 sm:pt-4">
        <nav
          aria-label="Primary"
          className={cn(
            'pointer-events-auto flex w-full max-w-[86rem] items-center justify-between rounded-full py-2 pl-5 pr-2 transition-all duration-700 ease-[var(--ease-out-expo)]',
            scrolled ? 'glass max-w-[62rem]' : 'border border-transparent',
          )}
        >
          <a href="#home" onClick={go('home')} aria-label="Glenn Designs, back to top" className="shrink-0">
            <Logo compact={scrolled} />
          </a>

          <ul className="hidden items-center lg:flex" onPointerLeave={() => setHovered(null)}>
            {LINKS.map((l) => (
              <li key={l.id} className="relative">
                <a
                  href={`#${l.id}`}
                  onClick={go(l.id)}
                  onPointerEnter={() => setHovered(l.id)}
                  onFocus={() => setHovered(l.id)}
                  onBlur={() => setHovered(null)}
                  aria-current={active === l.id ? 'location' : undefined}
                  className={cn(
                    'relative z-10 block px-4 py-2 text-[0.92rem] transition-colors duration-300',
                    indicator === l.id ? 'text-frost' : 'text-muted hover:text-frost',
                  )}
                >
                  {l.label}
                </a>
                {indicator === l.id && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-frost/[0.07] shadow-[inset_0_0_0_1px_rgb(185_195_211/0.1)]"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
                {active === l.id && (
                  <motion.span
                    layoutId="nav-dot"
                    className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-signal"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  />
                )}
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden sm:block">
            <Magnetic>
              <a
                href="#contact"
                onClick={go('contact')}
                className="group relative inline-flex h-11 items-center overflow-hidden rounded-full bg-frost px-5 text-[0.9rem] font-semibold text-void"
              >
                <span className="absolute inset-0 translate-y-full rounded-full bg-signal transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:translate-y-0" />
                <span className="relative transition-colors duration-300 group-hover:text-white">
                  Start a Project
                </span>
              </a>
            </Magnetic>
            </span>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
              className="relative flex h-11 w-11 items-center justify-center rounded-full bg-frost/[0.06] shadow-[inset_0_0_0_1px_rgb(185_195_211/0.16)] lg:hidden"
            >
              <span
                className={cn(
                  'absolute h-px w-4.5 bg-frost transition-transform duration-500 ease-[var(--ease-out-expo)]',
                  open ? 'rotate-45' : '-translate-y-[4px]',
                )}
              />
              <span
                className={cn(
                  'absolute h-px w-4.5 bg-frost transition-transform duration-500 ease-[var(--ease-out-expo)]',
                  open ? '-rotate-45' : 'translate-y-[4px]',
                )}
              />
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="pointer-events-auto absolute inset-x-0 top-0 z-40 flex h-[100dvh] flex-col bg-void/96 px-6 pb-8 pt-28 backdrop-blur-xl lg:hidden"
            initial={{ clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }}
            animate={{ clipPath: 'circle(150% at calc(100% - 2.5rem) 2.5rem)' }}
            exit={{ clipPath: 'circle(0% at calc(100% - 2.5rem) 2.5rem)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -right-32 top-1/3 h-96 w-96 rounded-full bg-signal/20 blur-[120px]"
            />
            <ul className="flex flex-col">
              {LINKS.map((l, i) => (
                <li key={l.id} className="overflow-hidden border-b hairline">
                  <motion.a
                    href={`#${l.id}`}
                    onClick={go(l.id)}
                    initial={{ y: '110%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.18 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="flex items-baseline justify-between py-4 font-display text-[2.1rem] font-medium tracking-[-0.03em]"
                  >
                    {l.label}
                    <span
                      className={cn(
                        'h-2 w-2 rounded-full',
                        active === l.id ? 'bg-signal' : 'bg-transparent',
                      )}
                    />
                  </motion.a>
                </li>
              ))}
            </ul>
            <motion.div
              className="mt-auto flex flex-col gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6 }}
            >
              <a
                href="#contact"
                onClick={go('contact')}
                className="flex h-14 items-center justify-center rounded-full bg-signal text-[1.05rem] font-semibold text-white"
              >
                Start a Project
              </a>
              <p className="text-center text-sm text-muted">
                Websites for small businesses that want to be noticed.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
