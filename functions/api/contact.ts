/**
 * Cloudflare Pages Function: POST /api/contact
 *
 * Validates a project inquiry and emails it to you via Resend (https://resend.com).
 *
 * Required environment variables (Pages → Settings → Variables and Secrets):
 *   RESEND_API_KEY      Secret. API key from Resend.
 *   CONTACT_TO_EMAIL    Where inquiries are delivered, e.g. you@glenndesigns.com
 *   CONTACT_FROM_EMAIL  A sender on a domain verified in Resend, e.g. "Glenn Designs <inquiries@glenndesigns.com>"
 * Optional:
 *   ALLOWED_ORIGIN      e.g. https://www.glenndesigns.com — rejects posts from other sites.
 */

interface Env {
  RESEND_API_KEY?: string
  CONTACT_TO_EMAIL?: string
  CONTACT_FROM_EMAIL?: string
  ALLOWED_ORIGIN?: string
}

type Inquiry = {
  name: string
  email: string
  business: string
  website?: string
  type: string
  budget: string
  description: string
  company_url?: string // honeypot
  elapsed?: number
}

const TYPES = ['New website', 'Website redesign', 'Landing page', 'Online store', 'Interactive or 3D experience', 'Not sure yet']
const BUDGETS = ['Under $2,500', '$2,500 – $5,000', '$5,000 – $10,000', '$10,000+', 'Not sure yet']

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } })

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')

function validate(raw: Record<string, unknown>): { data?: Inquiry; error?: string } {
  const d: Inquiry = {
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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) return { error: 'Enter a valid email address.' }
  if (d.business.length < 2) return { error: 'Enter your business name.' }
  if (!TYPES.includes(d.type)) return { error: 'Choose the type of website you need.' }
  if (!BUDGETS.includes(d.budget)) return { error: 'Choose an estimated budget.' }
  if (d.description.length < 20) return { error: 'Add a short project description (20+ characters).' }
  return { data: d }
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
  if (data.company_url || (data.elapsed !== undefined && data.elapsed < 3000)) return json(200, { ok: true })

  if (!env.RESEND_API_KEY || !env.CONTACT_TO_EMAIL || !env.CONTACT_FROM_EMAIL) {
    return json(500, { error: 'The inquiry form is not configured yet.' })
  }

  const rows: [string, string][] = [
    ['Name', data.name],
    ['Email', data.email],
    ['Business', data.business],
    ['Current website', data.website || '—'],
    ['Type of website', data.type],
    ['Estimated budget', data.budget],
  ]
  const html = `
    <h2 style="font-family:system-ui,sans-serif">New project inquiry</h2>
    <table style="font-family:system-ui,sans-serif;border-collapse:collapse">
      ${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#666">${k}</td><td style="padding:4px 0"><b>${esc(v)}</b></td></tr>`).join('')}
    </table>
    <h3 style="font-family:system-ui,sans-serif">Project description</h3>
    <p style="font-family:system-ui,sans-serif;white-space:pre-wrap">${esc(data.description)}</p>`
  const text = rows.map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${data.description}`

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.CONTACT_FROM_EMAIL,
      to: [env.CONTACT_TO_EMAIL],
      reply_to: data.email,
      subject: `New inquiry: ${data.business} (${data.type})`,
      html,
      text,
    }),
  })

  if (!res.ok) {
    console.error('Resend error', res.status, await res.text())
    return json(502, { error: 'The email service did not accept the message.' })
  }
  return json(200, { ok: true })
}

export const onRequest: PagesFunction<Env> = async () => json(405, { error: 'Use POST.' })
