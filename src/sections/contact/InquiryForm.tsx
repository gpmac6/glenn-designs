import { useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, Check, Loader2 } from 'lucide-react'
import { Button } from '../../components/Button'
import { CONTACT_ENDPOINT, FORM_DEMO, SITE } from '../../config'
import { cn } from '../../lib/cn'

export const WEBSITE_TYPES = ['New website', 'Website redesign', 'Landing page', 'Online store', 'Interactive or 3D experience', 'Not sure yet'] as const
export const BUDGETS = ['Under $2,500', '$2,500 – $5,000', '$5,000 – $10,000', '$10,000+', 'Not sure yet'] as const

type Data = {
  name: string
  email: string
  business: string
  website: string
  type: string
  budget: string
  description: string
  company_url: string // honeypot, must stay empty
}
type Errors = Partial<Record<keyof Data, string>>

const EMPTY: Data = { name: '', email: '', business: '', website: '', type: '', budget: '', description: '', company_url: '' }
const STEPS = ['About you', 'Your project', 'Details', 'Review'] as const

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())
const urlOk = (v: string) => !v.trim() || /^(https?:\/\/)?([\w-]+\.)+[\w-]{2,}(\/\S*)?$/i.test(v.trim())

function validate(step: number, d: Data): Errors {
  const e: Errors = {}
  if (step === 0) {
    if (d.name.trim().length < 2) e.name = 'Enter your full name.'
    if (!emailOk(d.email)) e.email = 'Enter an email address like name@business.com.'
    if (d.business.trim().length < 2) e.business = 'Enter your business name.'
    if (!urlOk(d.website)) e.website = 'Enter a web address like yourbusiness.com, or leave this blank.'
  }
  if (step === 1) {
    if (!d.type) e.type = 'Choose the type of website you need.'
    if (!d.budget) e.budget = 'Choose an estimated budget.'
  }
  if (step === 2) {
    if (d.description.trim().length < 20) e.description = 'Tell us a little more: at least 20 characters.'
    if (d.description.length > 3000) e.description = 'Keep it under 3,000 characters.'
  }
  return e
}

function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string
  label: string
  error?: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-[0.9rem] text-steel">
        {label}
        {hint && <span className="text-muted"> {hint}</span>}
      </label>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            id={`${id}-err`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 text-[0.85rem] text-[#ff8a8a]"
          >
            <AlertCircle size={14} aria-hidden /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

const inputCls = (err?: string) =>
  cn(
    'h-13 w-full rounded-xl bg-void/60 px-4 text-[1rem] text-frost placeholder:text-muted/70 outline-none transition-[box-shadow,background-color] duration-300',
    'shadow-[inset_0_0_0_1px_rgb(185_195_211/0.16)] hover:shadow-[inset_0_0_0_1px_rgb(185_195_211/0.3)] focus:bg-void/90 focus:shadow-[inset_0_0_0_1.5px_#3b8cff,0_0_0_4px_rgb(59_140_255/0.15)]',
    err && 'shadow-[inset_0_0_0_1.5px_#ff8a8a]',
  )

function Choices({
  name,
  label,
  options,
  value,
  onChange,
  error,
}: {
  name: string
  label: string
  options: readonly string[]
  value: string
  onChange: (v: string) => void
  error?: string
}) {
  const id = useId()
  return (
    <fieldset aria-describedby={error ? `${id}-err` : undefined} aria-invalid={!!error} className="flex flex-col gap-3">
      <legend className="mb-3 text-[0.9rem] text-steel">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const on = value === o
          return (
            <label
              key={o}
              className={cn(
                'relative cursor-pointer rounded-full px-4 py-2.5 text-[0.93rem] transition-all duration-300 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-signal-soft',
                on ? 'bg-signal text-white shadow-[0_8px_24px_-8px_rgb(59_140_255/0.8)]' : 'bg-frost/[0.05] text-steel shadow-[inset_0_0_0_1px_rgb(185_195_211/0.14)] hover:text-frost hover:shadow-[inset_0_0_0_1px_rgb(185_195_211/0.35)]',
              )}
            >
              <input type="radio" name={name} value={o} checked={on} onChange={() => onChange(o)} className="sr-only" />
              {o}
            </label>
          )
        })}
      </div>
      <AnimatePresence initial={false}>
        {error && (
          <motion.p id={`${id}-err`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-2 text-[0.85rem] text-[#ff8a8a]">
            <AlertCircle size={14} aria-hidden /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </fieldset>
  )
}

export function InquiryForm() {
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [data, setData] = useState<Data>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [serverError, setServerError] = useState('')
  const [confirmation, setConfirmation] = useState(false)
  const startedAt = useRef(Date.now())
  const panel = useRef<HTMLDivElement>(null)

  const set = (k: keyof Data) => (v: string) => {
    setData((d) => ({ ...d, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const focusFirstError = (e: Errors) => {
    requestAnimationFrame(() => {
      const k = Object.keys(e)[0]
      const el = panel.current?.querySelector<HTMLElement>(`[name="${k}"]`)
      el?.focus()
    })
  }

  const goTo = (n: number) => {
    setDir(n > step ? 1 : -1)
    setStep(n)
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('input, textarea, button[data-edit]')?.focus({ preventScroll: true }))
  }

  const next = () => {
    const e = validate(step, data)
    setErrors(e)
    if (Object.keys(e).length) return focusFirstError(e)
    goTo(step + 1)
  }

  const submit = async () => {
    for (let s = 0; s < 3; s++) {
      const e = validate(s, data)
      if (Object.keys(e).length) {
        setErrors(e)
        goTo(s)
        return
      }
    }
    setStatus('sending')
    setServerError('')
    try {
      if (FORM_DEMO) {
        await new Promise((r) => setTimeout(r, 1400))
      } else {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ ...data, elapsed: Date.now() - startedAt.current }),
        })
        const body = (await res.json().catch(() => ({}))) as { error?: string; confirmation?: boolean }
        if (!res.ok) throw new Error(body.error || `The server responded with ${res.status}.`)
        setConfirmation(!!body.confirmation)
      }
      setStatus('sent')
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'The network request failed.')
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <motion.div
        role="status"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex min-h-[30rem] flex-col items-start justify-center gap-6 p-8 sm:p-12"
      >
        <motion.span
          initial={{ scale: 0, rotate: -40 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 16, delay: 0.1 }}
          className="flex h-16 w-16 items-center justify-center rounded-full bg-signal text-white shadow-[0_0_60px_rgb(59_140_255/0.6)]"
        >
          <Check size={30} strokeWidth={2.5} aria-hidden />
        </motion.span>
        <h3 className="text-[2rem] font-medium leading-tight tracking-[-0.03em]">Inquiry sent.</h3>
        <p className="max-w-sm text-steel">
          Thanks, {data.name.split(' ')[0]}. I've received the details about {data.business} and I'll get back to you at{' '}
          <span className="text-frost">{data.email}</span> as soon as possible.
        </p>
        {confirmation && (
          <p className="max-w-sm text-sm text-muted">A confirmation with a copy of your answers is on its way to your inbox.</p>
        )}
        {FORM_DEMO && <p className="text-sm text-muted">Preview mode: nothing was actually sent.</p>}
        <button
          type="button"
          className="link-u text-signal-soft"
          onClick={() => {
            setData(EMPTY)
            setStep(0)
            setStatus('idle')
            startedAt.current = Date.now()
          }}
        >
          Send another inquiry
        </button>
      </motion.div>
    )
  }

  const pct = ((step + 1) / STEPS.length) * 100

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        if (step < 3) next()
        else submit()
      }}
      aria-labelledby="form-title"
      className="flex flex-col p-6 sm:p-10"
    >
      {/* progress */}
      <div className="flex items-center justify-between text-sm">
        <h3 id="form-title" className="font-sans text-[1rem] font-medium text-frost">
          {STEPS[step]}
        </h3>
        <span className="tabular-nums text-muted">
          Step {step + 1} of {STEPS.length}
        </span>
      </div>
      <div
        className="mt-4 grid grid-cols-4 gap-1.5"
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={1}
        aria-valuemax={4}
        aria-valuenow={step + 1}
      >
        {STEPS.map((s, i) => (
          <div key={s} className="h-1 overflow-hidden rounded-full bg-frost/10">
            <motion.div className="h-full bg-signal" initial={false} animate={{ width: i <= step ? '100%' : '0%' }} transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        ))}
      </div>
      <span className="sr-only" aria-live="polite">
        {`Step ${step + 1} of 4: ${STEPS[step]}. ${Math.round(pct)}% complete.`}
      </span>

      {/* honeypot (hidden from people and assistive tech) */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label>
          Company URL
          <input tabIndex={-1} autoComplete="off" name="company_url" value={data.company_url} onChange={(e) => set('company_url')(e.target.value)} />
        </label>
      </div>

      <div ref={panel} className="relative mt-8 min-h-[22rem]">
        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={step}
            custom={dir}
            variants={{
              enter: (d: number) => ({ opacity: 0, x: d * 40, filter: 'blur(4px)' }),
              center: { opacity: 1, x: 0, filter: 'blur(0px)' },
              exit: (d: number) => ({ opacity: 0, x: d * -40, filter: 'blur(4px)' }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col gap-5"
          >
            {step === 0 && (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field id="f-name" label="Full name" error={errors.name}>
                    <input id="f-name" name="name" autoComplete="name" className={inputCls(errors.name)} value={data.name} onChange={(e) => set('name')(e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'f-name-err' : undefined} />
                  </Field>
                  <Field id="f-email" label="Email address" error={errors.email}>
                    <input id="f-email" name="email" type="email" inputMode="email" autoComplete="email" className={inputCls(errors.email)} value={data.email} onChange={(e) => set('email')(e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'f-email-err' : undefined} />
                  </Field>
                </div>
                <Field id="f-business" label="Business name" error={errors.business}>
                  <input id="f-business" name="business" autoComplete="organization" className={inputCls(errors.business)} value={data.business} onChange={(e) => set('business')(e.target.value)} aria-invalid={!!errors.business} aria-describedby={errors.business ? 'f-business-err' : undefined} />
                </Field>
                <Field id="f-website" label="Current website" hint="(optional)" error={errors.website}>
                  <input id="f-website" name="website" type="url" inputMode="url" autoComplete="url" placeholder="yourbusiness.com" className={inputCls(errors.website)} value={data.website} onChange={(e) => set('website')(e.target.value)} aria-invalid={!!errors.website} aria-describedby={errors.website ? 'f-website-err' : undefined} />
                </Field>
              </>
            )}

            {step === 1 && (
              <>
                <Choices name="type" label="Type of website needed" options={WEBSITE_TYPES} value={data.type} onChange={set('type')} error={errors.type} />
                <div className="mt-3">
                  <Choices name="budget" label="Estimated budget" options={BUDGETS} value={data.budget} onChange={set('budget')} error={errors.budget} />
                </div>
              </>
            )}

            {step === 2 && (
              <Field id="f-desc" label="Project description" error={errors.description}>
                <textarea
                  id="f-desc"
                  name="description"
                  rows={8}
                  maxLength={3000}
                  placeholder="What does your business do, who are your customers, and what should the new site help you achieve?"
                  className={cn(inputCls(errors.description), 'h-auto resize-y py-4 leading-relaxed')}
                  value={data.description}
                  onChange={(e) => set('description')(e.target.value)}
                  aria-invalid={!!errors.description}
                  aria-describedby={errors.description ? 'f-desc-err' : 'f-desc-count'}
                />
                <span id="f-desc-count" className="self-end text-xs tabular-nums text-muted">
                  {data.description.length} / 3000
                </span>
              </Field>
            )}

            {step === 3 && (
              <dl className="divide-y divide-frost/10 rounded-xl bg-void/40 px-5 shadow-[inset_0_0_0_1px_rgb(185_195_211/0.1)]">
                {(
                  [
                    ['Name', data.name, 0],
                    ['Email', data.email, 0],
                    ['Business', data.business, 0],
                    ['Current website', data.website || 'None given', 0],
                    ['Type of website', data.type, 1],
                    ['Budget', data.budget, 1],
                    ['Description', data.description, 2],
                  ] as const
                ).map(([k, v, s]) => (
                  <div key={k} className="grid grid-cols-[8rem_1fr_auto] items-start gap-3 py-3 text-[0.93rem] max-sm:grid-cols-[1fr_auto]">
                    <dt className="text-muted max-sm:col-span-2">{k}</dt>
                    <dd className="line-clamp-3 break-words text-frost">{v}</dd>
                    <dd>
                      <button type="button" data-edit onClick={() => goTo(s)} className="link-u text-[0.85rem] text-signal-soft" aria-label={`Edit ${k.toLowerCase()}`}>
                        Edit
                      </button>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
            {step === 3 && (
              <p className="mt-4 text-[0.85rem] leading-relaxed text-muted">
                We only use these details to reply to your inquiry. See our{' '}
                <a href={`${import.meta.env.BASE_URL}privacy/`} className="link-u text-steel hover:text-frost">
                  privacy policy
                </a>
                .
              </p>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {status === 'error' && (
          <motion.div
            role="alert"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-6 flex gap-3 rounded-xl bg-[#ff8a8a]/10 p-4 text-[0.92rem] text-[#ffc2c2] shadow-[inset_0_0_0_1px_rgb(255_138_138/0.35)]"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden />
            <p>
              Your inquiry wasn't sent. {serverError} Try again, or email us at{' '}
              <a className="underline" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
              .
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-8 flex items-center justify-between gap-4">
        {step > 0 ? (
          <button type="button" onClick={() => goTo(step - 1)} className="link-u text-[0.95rem] text-steel hover:text-frost">
            Back
          </button>
        ) : (
          <span />
        )}
        <Button type="submit" disabled={status === 'sending'} magnetic={false} aria-busy={status === 'sending'}>
          {status === 'sending' ? (
            <span className="flex items-center gap-2">
              <Loader2 size={18} className="animate-spin" aria-hidden /> Sending
            </span>
          ) : step < 3 ? (
            'Continue'
          ) : status === 'error' ? (
            'Try again'
          ) : (
            'Send inquiry'
          )}
        </Button>
      </div>
    </form>
  )
}
