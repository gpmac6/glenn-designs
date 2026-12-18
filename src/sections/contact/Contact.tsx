import { useRef } from 'react'
import { Reveal } from '../../components/Reveal'
import { InquiryForm } from './InquiryForm'
import { useSpotlight } from '../../hooks/useSpotlight'
import { SITE } from '../../config'

const NEXT = [
  'We read your inquiry and reply personally.',
  'A short call to understand your goals and customers.',
  'A clear proposal with scope, timeline and price.',
]

export function Contact() {
  const card = useRef<HTMLDivElement>(null)
  useSpotlight(card)
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden py-28 sm:py-36 lg:py-44">
      {/* arrival: the hero's blue light returns as a low horizon behind the form */}
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(60%_55%_at_65%_100%,rgb(59_140_255/0.16),transparent_70%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-signal/50 to-transparent" />
      <div className="container-x relative grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <Reveal as="h2" id="contact-title" className="t-section">
            Let’s Build Something Extraordinary.
          </Reveal>
          <Reveal delay={0.1}>
            <p className="t-lead mt-6 max-w-md">
              Tell us about your business and what you need. It takes about three minutes, and there is no obligation.
            </p>
          </Reveal>

          <div className="mt-12">
            <p className="text-sm text-muted">What happens next</p>
            <ol className="mt-4 flex flex-col">
              {NEXT.map((t, i) => (
                <li key={t} className="flex gap-5 border-t hairline py-4 last:border-b">
                  <span className="text-sm tabular-nums text-signal-soft">{i + 1}</span>
                  <span className="text-steel">{t}</span>
                </li>
              ))}
            </ol>
          </div>

          <p className="mt-10 text-steel">
            Prefer email?{' '}
            <a href={`mailto:${SITE.email}`} className="link-u text-frost">
              {SITE.email}
            </a>
          </p>
        </div>

        <div className="lg:col-span-7">
          <div ref={card} className="spotlight glass relative overflow-hidden rounded-[1.6rem]">
            <InquiryForm />
          </div>
        </div>
      </div>
    </section>
  )
}
