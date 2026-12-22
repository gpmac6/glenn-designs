/**
 * Cloudflare Pages Function: POST /api/contact
 *
 * For every valid project inquiry it sends, through Resend (https://resend.com):
 *   1. A notification to Glenn  → glenndesigns6@gmail.com (or CONTACT_TO_EMAIL)
 *   2. A thank-you confirmation to the customer, with a copy of what they sent,
 *      what happens next and links to recent work
 *
 * Environment variables (Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY      Required, secret. API key from Resend.
 *   CONTACT_FROM_EMAIL  Sender on a domain verified in Resend, e.g. "Glenn Designs <hello@glenndesigns.com>".
 *                       Needed for the customer confirmation. Without it, notifications are
 *                       sent from Resend's test sender, which only delivers to the inbox your
 *                       Resend account was created with, and no confirmation is sent.
 *   CONTACT_TO_EMAIL    Optional. Where notifications go. Default: glenndesigns6@gmail.com
 *   CONTACT_REPLY_TO    Optional. Where customers' replies go. Default: same as CONTACT_TO_EMAIL
 *   SITE_URL            Optional. Public site address for email links. Default: this request's origin
 *   ALLOWED_ORIGIN      Optional. e.g. https://www.glenndesigns.com, rejects posts from other sites.
 */
import { customerEmail, ownerEmail, type Inquiry } from '../../server/emails'

interface Env {
  RESEND_API_KEY?: string
  CONTACT_FROM_EMAIL?: string
  CONTACT_TO_EMAIL?: string
  CONTACT_REPLY_TO?: string
  SITE_URL?: string
  ALLOWED_ORIGIN?: string
}

const DEFAULT_TO = 'glenndesigns6@gmail.com'
const TEST_SENDER = 'Glenn Designs <onboarding@resend.dev>'

const TYPES = ['New website', 'Website redesign', 'Landing page', 'Online store', 'Interactive or 3D experience', 'Not sure yet']
const BUDGETS = ['Under $2,500', '$2,500 – $5,000', '$5,000 – $10,000', '$10,000+', 'Not sure yet']

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/

type Parsed = Inquiry & { company_url: string; elapsed?: number }

function validate(raw: Record<string, unknown>): { data?: Parsed; error?: string } {
  const d: Parsed = {
    name: str(raw.name, 120),
    email: str(raw.email, 200),
    business: str(raw.business, 160),
    website: str(raw.website, 300),
    type: str(raw.type, 60),
    budget: str(raw.budget, 60),
    description: str(raw.description, 3000),
    company_url: str(raw.company_url, 300),
    elapsed: typeof raw.elapsed === 'number' ? raw.elapsed : undefined,
  }
  if (d.name.length < 2) return { error: 'Enter your full name.' }
  if (!EMAIL_RE.test(d.email)) return { error: 'Enter a valid email address.' }
  if (d.business.length < 2) return { error: 'Enter your business name.' }
  if (!TYPES.includes(d.type)) return { error: 'Choose the type of website you need.' }
  if (!BUDGETS.includes(d.budget)) return { error: 'Choose an estimated budget.' }
  if (d.description.length < 20) return { error: 'Add a short project description (20+ characters).' }
  return { data: d }
}

async function send(
  env: Env,
  msg: { from: string; to: string; replyTo: string; subject: string; html: string; text: string },
  idempotencyKey: string,
) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      // a retried submission never sends the same email twice
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from: msg.from, to: [msg.to], reply_to: msg.replyTo, subject: msg.subject, html: msg.html, text: msg.text }),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`)
}

async function hash(s: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
  return [...new Uint8Array(buf)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (env.ALLOWED_ORIGIN && request.headers.get('Origin') !== env.ALLOWED_ORIGIN) {
    return json(403, { error: 'This form only accepts submissions from the Glenn Designs website.' })
  }
  if (!(request.headers.get('Content-Type') || '').includes('application/json')) {
    return json(415, { error: 'Send the form as JSON.' })
  }

  let raw: Record<string, unknown>
  try {
    raw = await request.json()
  } catch {
    return json(400, { error: 'The form data could not be read.' })
  }

  const { data, error } = validate(raw)
  if (!data) return json(400, { error })

  // Bots fill the hidden field or submit instantly. Pretend success so they don't retry.
  if (data.company_url || (data.elapsed !== undefined && data.elapsed < 3000)) return json(200, { ok: true, confirmation: false })

  if (!env.RESEND_API_KEY) return json(500, { error: 'The inquiry form is not configured yet.' })

  const to = env.CONTACT_TO_EMAIL || DEFAULT_TO
  const replyTo = env.CONTACT_REPLY_TO || to
  const siteUrl = (env.SITE_URL || new URL(request.url).origin).replace(/\/$/, '')
  const verifiedSender = env.CONTACT_FROM_EMAIL
  const key = await hash(`${data.email}|${data.business}|${data.description}`)
  const inquiry: Inquiry = data

  // 1. Thank-you confirmation to the customer (needs a verified sending domain).
  let confirmationSent = false
  if (verifiedSender) {
    try {
      const c = customerEmail(inquiry, { siteUrl, replyTo })
      await send(env, { from: verifiedSender, to: data.email, replyTo, ...c }, `confirm-${key}`)
      confirmationSent = true
    } catch (err) {
      // Never lose the inquiry because the confirmation failed; Glenn is told below.
      console.error('Confirmation email failed', err)
    }
  }

  // 2. Notification to Glenn. Replying to it goes straight to the customer.
  try {
    const o = ownerEmail(inquiry, { siteUrl, replyTo, confirmationSent, receivedAt: new Date() })
    await send(env, { from: verifiedSender || TEST_SENDER, to, replyTo: data.email, ...o }, `notify-${key}`)
  } catch (err) {
    console.error('Notification email failed', err)
    return json(502, { error: 'The email service did not accept the message.' })
  }

  return json(200, { ok: true, confirmation: confirmationSent })
}

export const onRequest: PagesFunction<Env> = async () => json(405, { error: 'Use POST.' })
