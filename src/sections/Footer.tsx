import { useRef } from 'react'
import { LogoMark } from '../components/Logo'
import { useSmoothScroll } from '../components/SmoothScroll'
import { useSpotlight } from '../hooks/useSpotlight'
import { SITE } from '../config'

const LINKS = [
  ['Services', '#services'],
  ['Our Work', '#work'],
  ['Process', '#process'],
  ['Contact', '#contact'],
] as const

export function Footer() {
  const { scrollTo } = useSmoothScroll()
  const word = useRef<HTMLDivElement>(null)
  useSpotlight(word)
  return (
    <footer className="relative overflow-hidden border-t hairline pt-20">
      <div className="container-x flex flex-col gap-12 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm">
          <LogoMark className="h-10 w-auto" />
          <p className="mt-6 text-steel">Premium websites for small businesses that want to be noticed.</p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-16 gap-y-3 text-[0.98rem]">
          {LINKS.map(([l, h]) => (
            <a
              key={h}
              href={h}
              onClick={(e) => {
                e.preventDefault()
                scrollTo(h)
              }}
              className="link-u w-fit text-steel hover:text-frost"
            >
              {l}
            </a>
          ))}
          <a href={`mailto:${SITE.email}`} className="link-u col-span-2 mt-3 w-fit text-frost">
            {SITE.email}
          </a>
        </nav>
      </div>

      <div ref={word} className="relative mt-20 select-none [--mx:50%] [--my:50%]" aria-hidden>
        <p className="container-x whitespace-nowrap text-center font-display text-[11vw] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(185_195_211/0.14)]">
          Glenn Designs
        </p>
        <p
          className="pointer-events-none absolute inset-0 container-x whitespace-nowrap text-center font-display text-[11vw] font-semibold leading-[0.8] tracking-[-0.06em] text-transparent [background-image:radial-gradient(460px_circle_at_var(--mx)_var(--my),#9cc6ff,rgb(59_140_255/0.45)_35%,transparent_75%)] [-webkit-background-clip:text] [background-clip:text]"
        >
          Glenn Designs
        </p>
      </div>

      <div className="container-x mt-10 flex flex-col gap-3 border-t hairline py-8 text-sm text-muted sm:flex-row sm:justify-between">
        <p>
          © {new Date().getFullYear()} Glenn Designs. All rights reserved. ·{' '}
          <a href={`${import.meta.env.BASE_URL}privacy/`} className="link-u hover:text-frost">
            Privacy policy
          </a>
        </p>
        <p>Concept projects are designs for fictional businesses.</p>
      </div>
    </footer>
  )
}
