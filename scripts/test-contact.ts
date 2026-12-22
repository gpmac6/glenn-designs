/**
 * Exercises functions/api/contact.ts with Resend mocked, and writes the two
 * emails to ./email-preview/ so they can be opened in a browser.
 *   npm run test:contact
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { onRequestPost } from '../functions/api/contact'

type Sent = { from: string; to: string[]; reply_to: string; subject: string; html: string; text: string }
let sent: Sent[] = []
let failOn: ((m: Sent) => boolean) | null = null

globalThis.fetch = (async (url: string, init: RequestInit) => {
  if (!String(url).includes('api.resend.com')) throw new Error('unexpected fetch ' + url)
  const body = JSON.parse(String(init.body)) as Sent
  if (failOn?.(body)) return new Response('{"message":"boom"}', { status: 500 })
  sent.push(body)
  return new Response('{"id":"test"}', { status: 200 })
}) as typeof fetch

const good = {
  name: 'Dana Fields',
  email: 'dana@fieldsbakery.com',
  business: 'Fields Bakery & Café',
  website: 'fieldsbakery.com',
  type: 'Website redesign',
  budget: '$2,500 – $5,000',
  description: 'We need a new site that shows our cakes <script>alert(1)</script> and lets people order for pickup.',
  company_url: '',
  elapsed: 45000,
}

async function call(env: Record<string, string>, body: unknown) {
  sent = []
  const request = new Request('https://glenndesigns.pages.dev/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Origin: 'https://glenndesigns.pages.dev' },
    body: JSON.stringify(body),
  })
  const res = await (onRequestPost as unknown as (c: { request: Request; env: unknown }) => Promise<Response>)({ request, env })
  return { status: res.status, body: (await res.json()) as Record<string, unknown>, sent: [...sent] }
}

let failures = 0
const check = (label: string, ok: boolean, detail = '') => {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? '  — ' + detail : ''}`)
  if (!ok) failures++
}

const KEY = { RESEND_API_KEY: 're_test' }
const FULL = { ...KEY, CONTACT_FROM_EMAIL: 'Glenn Designs <hello@glenndesigns.com>' }

// 1. not configured
let r = await call({}, good)
check('no API key → 500 with a clear message', r.status === 500 && r.sent.length === 0, String(r.body.error))

// 2. stage one: API key only → notification to Glenn's Gmail from the test sender, no confirmation
r = await call(KEY, good)
check('key only → 200', r.status === 200 && r.body.confirmation === false)
check('key only → exactly one email (notification)', r.sent.length === 1)
check('notification goes to glenndesigns6@gmail.com', r.sent[0]?.to[0] === 'glenndesigns6@gmail.com')
check('notification uses Resend test sender', r.sent[0]?.from === 'Glenn Designs <onboarding@resend.dev>')
check('replying to notification reaches the customer', r.sent[0]?.reply_to === good.email)
check('notification says no confirmation was sent', r.sent[0]?.text.includes('No confirmation was sent'))

// 3. stage two: verified domain → confirmation + notification
r = await call(FULL, good)
check('full setup → 200 with confirmation:true', r.status === 200 && r.body.confirmation === true)
check('full setup → two emails', r.sent.length === 2)
const [toCustomer, toGlenn] = r.sent
check('confirmation goes to the customer', toCustomer?.to[0] === good.email)
check('confirmation is from the verified sender', toCustomer?.from === FULL.CONTACT_FROM_EMAIL)
check('customer replies go to glenndesigns6@gmail.com', toCustomer?.reply_to === 'glenndesigns6@gmail.com')
check('confirmation thanks them and promises a reply', /as soon as possible/.test(toCustomer?.text ?? '') && /Thank you for filling out/.test(toCustomer?.text ?? ''))
check('confirmation includes a copy of their answers', (toCustomer?.text ?? '').includes('Website redesign') && (toCustomer?.text ?? '').includes('$2,500 – $5,000'))
check('confirmation links recent client work', (toCustomer?.html ?? '').includes('https://www.sellinginri.com') && (toCustomer?.html ?? '').includes('https://www.coreconstructionri.com'))
check('notification then goes to Glenn and mentions the confirmation', toGlenn?.to[0] === 'glenndesigns6@gmail.com' && (toGlenn?.text ?? '').includes('confirmation was sent to'))
check('customer input is HTML-escaped', !(toCustomer?.html ?? '').includes('<script>') && (toCustomer?.html ?? '').includes('&lt;script&gt;'))
check('ampersand in business name escaped in HTML', (toGlenn?.html ?? '').includes('Fields Bakery &amp; Café'))
mkdirSync('email-preview', { recursive: true })
writeFileSync('email-preview/customer-confirmation.html', toCustomer.html)
writeFileSync('email-preview/owner-notification.html', toGlenn.html)
writeFileSync('email-preview/customer-confirmation.txt', `Subject: ${toCustomer.subject}\n\n${toCustomer.text}`)
writeFileSync('email-preview/owner-notification.txt', `Subject: ${toGlenn.subject}\n\n${toGlenn.text}`)

// 4. a failed confirmation never loses the inquiry
failOn = (m) => m.to[0] === good.email
r = await call(FULL, good)
check('confirmation fails → still 200, Glenn still notified', r.status === 200 && r.body.confirmation === false && r.sent.length === 1 && r.sent[0].to[0] === 'glenndesigns6@gmail.com')
failOn = (m) => m.to[0] === 'glenndesigns6@gmail.com'
r = await call(FULL, good)
check('notification fails → 502 so the form shows its error and email fallback', r.status === 502)
failOn = null

// 5. validation and bots
r = await call(FULL, { ...good, email: 'not-an-email' })
check('bad email → 400', r.status === 400 && r.sent.length === 0, String(r.body.error))
r = await call(FULL, { ...good, budget: 'a million' })
check('unknown budget → 400', r.status === 400)
r = await call(FULL, { ...good, company_url: 'http://spam.example' })
check('honeypot filled → silent 200, nothing sent', r.status === 200 && r.sent.length === 0)
r = await call(FULL, { ...good, elapsed: 900 })
check('submitted in under 3s → silent 200, nothing sent', r.status === 200 && r.sent.length === 0)
r = await call({ ...FULL, CONTACT_TO_EMAIL: 'other@example.com' }, good)
check('CONTACT_TO_EMAIL overrides the default inbox', r.sent[1]?.to[0] === 'other@example.com')

console.log(failures ? `\n${failures} check(s) failed` : '\nAll checks passed')
process.exit(failures ? 1 : 0)
