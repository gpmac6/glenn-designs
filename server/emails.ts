/**
 * Email templates for project inquiries.
 *
 *  - ownerEmail():    the notification Glenn receives for every new inquiry
 *  - customerEmail(): the thank-you confirmation the customer receives
 *
 * Plain functions that return { subject, html, text } so they can be used from
 * the Cloudflare Pages Function and previewed locally (npm run email:preview).
 * Layout is table-based with inline styles, which is what email clients support.
 */

export type Inquiry = {
  name: string
  email: string
  business: string
  website?: string
  type: string
  budget: string
  description: string
}

export type EmailContext = {
  /** Public site address, used for links and the logo image, e.g. https://www.glenndesigns.com */
  siteUrl: string
  /** Where customers reply to (Glenn's inbox). */
  replyTo: string
  /** Recent client sites to show in the confirmation email. */
  work?: { name: string; industry: string; url: string }[]
  /** When the inquiry arrived. */
  receivedAt?: Date
}

export type RenderedEmail = { subject: string; html: string; text: string }

const BRAND = {
  void: '#04060b',
  navy: '#0b1222',
  blue: '#3b8cff',
  ink: '#111827',
  body: '#3f4757',
  muted: '#6b7383',
  line: '#e6e9ef',
  paper: '#f4f6fa',
}

export const DEFAULT_WORK = [
  { name: 'Selling in RI', industry: 'Real estate', url: 'https://www.sellinginri.com' },
  { name: 'Core Construction', industry: 'Construction', url: 'https://www.coreconstructionri.com' },
]

export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

/** Keep header fields on one line. */
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').trim()

const firstName = (name: string) => oneLine(name).split(/\s+/)[0] || 'there'

const normaliseUrl = (u: string) => (/^https?:\/\//i.test(u) ? u : `https://${u}`)

const formatDate = (d: Date) =>
  new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(d)

/* ------------------------------------------------------------------ */
/* Shared pieces                                                        */
/* ------------------------------------------------------------------ */

function shell({ preheader, body, siteUrl }: { preheader: string; body: string; siteUrl: string }) {
  const logo = `${siteUrl.replace(/\/$/, '')}/icon-192.png`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<title>Glenn Designs</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.paper};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.paper};">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid ${BRAND.line};">
      <tr><td style="background:${BRAND.void};padding:28px 36px;">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td style="vertical-align:middle;padding-right:12px;"><img src="${logo}" width="36" height="36" alt="" style="display:block;border:0;border-radius:8px;"></td>
          <td style="vertical-align:middle;font-family:Arial,Helvetica,sans-serif;font-size:14px;letter-spacing:3px;color:#ffffff;font-weight:bold;">GLENN <span style="color:#7db3ff;">DESIGNS</span></td>
        </tr></table>
      </td></tr>
      ${body}
      <tr><td style="padding:24px 36px;border-top:1px solid ${BRAND.line};font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:${BRAND.muted};">
        Glenn Designs &middot; Premium websites for small businesses<br>
        <a href="${esc(siteUrl)}" style="color:${BRAND.muted};">${esc(siteUrl.replace(/^https?:\/\//, ''))}</a>
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`
}

const h = (text: string, size = 24) =>
  `<h1 style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:${size}px;line-height:1.25;color:${BRAND.ink};font-weight:bold;">${text}</h1>`

const p = (html: string, extra = '') =>
  `<p style="margin:0 0 16px;font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:26px;color:${BRAND.body};${extra}">${html}</p>`

function details(i: Inquiry) {
  const rows: [string, string][] = [
    ['Business', i.business],
    ['Type of website', i.type],
    ['Estimated budget', i.budget],
    ['Current website', i.website || 'None given'],
  ]
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid ${BRAND.line};border-radius:12px;">
    ${rows
      .map(
        ([k, v], n) => `<tr>
      <td style="padding:12px 16px;${n ? `border-top:1px solid ${BRAND.line};` : ''}font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${BRAND.muted};width:38%;vertical-align:top;">${k}</td>
      <td style="padding:12px 16px;${n ? `border-top:1px solid ${BRAND.line};` : ''}font-family:Arial,Helvetica,sans-serif;font-size:14px;color:${BRAND.ink};font-weight:bold;vertical-align:top;">${esc(v)}</td>
    </tr>`,
      )
      .join('')}
    <tr><td colspan="2" style="padding:14px 16px;border-top:1px solid ${BRAND.line};font-family:Arial,Helvetica,sans-serif;">
      <div style="font-size:13px;color:${BRAND.muted};margin-bottom:6px;">Project description</div>
      <div style="font-size:14px;line-height:22px;color:${BRAND.ink};white-space:pre-wrap;">${esc(i.description)}</div>
    </td></tr>
  </table>`
}

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:999px;background:${BRAND.blue};">
    <a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;">${label}</a>
  </td></tr></table>`

/* ------------------------------------------------------------------ */
/* Customer confirmation                                                */
/* ------------------------------------------------------------------ */

export function customerEmail(i: Inquiry, ctx: EmailContext): RenderedEmail {
  const first = firstName(i.name)
  const work = ctx.work ?? DEFAULT_WORK
  const subject = `Thanks for reaching out, ${first}. I've got your project details.`

  const steps = [
    ['I read your inquiry', `I'll look over what you've shared about ${esc(oneLine(i.business))} and your goals.`],
    ['A short call', 'We talk through your customers, what your site needs to do, and any questions you have.'],
    ['A clear proposal', 'You get a plan with the scope, timeline and price laid out, with no obligation.'],
  ]

  const body = `
      <tr><td style="padding:36px 36px 8px;">
        ${h(`Thanks, ${esc(first)}. Your inquiry is in.`)}
        ${p(`Thank you for filling out the project form and telling me about <strong style="color:${BRAND.ink};">${esc(oneLine(i.business))}</strong>. I've received everything, and I'll get back to you as soon as possible.`)}
        ${p(`If you think of anything else in the meantime (examples you like, your logo, or details about your customers), just reply to this email. It comes straight to me.`)}
      </td></tr>
      <tr><td style="padding:8px 36px 8px;">
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;color:${BRAND.muted};margin:0 0 10px;">Here's what you sent</div>
        ${details(i)}
      </td></tr>
      <tr><td style="padding:28px 36px 8px;">
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;color:${BRAND.muted};margin:0 0 12px;">What happens next</div>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${steps
            .map(
              ([t, d], n) => `<tr>
            <td style="width:36px;vertical-align:top;padding:0 0 16px;"><div style="width:28px;height:28px;border-radius:999px;background:${BRAND.navy};color:#ffffff;font-family:Arial,Helvetica,sans-serif;font-size:13px;font-weight:bold;line-height:28px;text-align:center;">${n + 1}</div></td>
            <td style="vertical-align:top;padding:2px 0 16px 8px;font-family:Arial,Helvetica,sans-serif;">
              <div style="font-size:15px;font-weight:bold;color:${BRAND.ink};">${t}</div>
              <div style="font-size:14px;line-height:21px;color:${BRAND.body};margin-top:2px;">${d}</div>
            </td>
          </tr>`,
            )
            .join('')}
        </table>
      </td></tr>
      <tr><td style="padding:8px 36px 32px;">
        <div style="background:${BRAND.void};border-radius:14px;padding:24px;">
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:16px;font-weight:bold;color:#ffffff;margin-bottom:6px;">While you wait, see some recent work</div>
          <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:21px;color:#b9c3d3;margin-bottom:14px;">Live sites built for Rhode Island businesses:</div>
          ${work
            .map(
              (w) =>
                `<div style="margin:0 0 8px;font-family:Arial,Helvetica,sans-serif;font-size:14px;"><a href="${esc(w.url)}" style="color:#7db3ff;font-weight:bold;text-decoration:none;">${esc(w.name)} &rarr;</a> <span style="color:#8691a7;">${esc(w.industry)}</span></div>`,
            )
            .join('')}
          <div style="height:10px;line-height:10px;">&nbsp;</div>
          ${button(`${ctx.siteUrl.replace(/\/$/, '')}/#work`, 'View the full portfolio')}
        </div>
      </td></tr>
      <tr><td style="padding:0 36px 32px;">
        ${p(`Talk soon,<br><strong style="color:${BRAND.ink};">Glenn</strong><br><span style="color:${BRAND.muted};">Glenn Designs &middot; <a href="mailto:${esc(ctx.replyTo)}" style="color:${BRAND.muted};">${esc(ctx.replyTo)}</a></span>`, 'margin:0;')}
      </td></tr>`

  const text = [
    `Thanks, ${first}. Your inquiry is in.`,
    '',
    `Thank you for filling out the project form and telling me about ${oneLine(i.business)}. I've received everything, and I'll get back to you as soon as possible.`,
    '',
    'If you think of anything else in the meantime, just reply to this email. It comes straight to me.',
    '',
    "HERE'S WHAT YOU SENT",
    `Business: ${i.business}`,
    `Type of website: ${i.type}`,
    `Estimated budget: ${i.budget}`,
    `Current website: ${i.website || 'None given'}`,
    `Project description: ${i.description}`,
    '',
    'WHAT HAPPENS NEXT',
    ...steps.map(([t, d], n) => `${n + 1}. ${t}: ${d.replace(/&[a-z]+;/g, '')}`),
    '',
    'WHILE YOU WAIT, SEE SOME RECENT WORK',
    ...work.map((w) => `${w.name} (${w.industry}): ${w.url}`),
    `Full portfolio: ${ctx.siteUrl.replace(/\/$/, '')}/#work`,
    '',
    'Talk soon,',
    'Glenn',
    `Glenn Designs, ${ctx.replyTo}`,
  ].join('\n')

  return { subject, html: shell({ preheader: "I've received your project details and will get back to you as soon as possible.", body, siteUrl: ctx.siteUrl }), text }
}

/* ------------------------------------------------------------------ */
/* Owner notification                                                   */
/* ------------------------------------------------------------------ */

export function ownerEmail(i: Inquiry, ctx: EmailContext & { confirmationSent: boolean }): RenderedEmail {
  const when = formatDate(ctx.receivedAt ?? new Date())
  const subject = `New inquiry: ${oneLine(i.business)} (${i.type}, ${i.budget})`
  const replySubject = encodeURIComponent(`Re: your website project for ${oneLine(i.business)}`)

  const body = `
      <tr><td style="padding:36px 36px 8px;">
        ${h('New project inquiry', 22)}
        ${p(`<strong style="color:${BRAND.ink};">${esc(oneLine(i.name))}</strong> from <strong style="color:${BRAND.ink};">${esc(oneLine(i.business))}</strong> filled out the form on your website.`)}
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
          <tr>
            <td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${BRAND.muted};padding:0 0 4px;">Email</td>
          </tr>
          <tr>
            <td style="font-family:Arial,Helvetica,sans-serif;font-size:16px;padding:0 0 12px;"><a href="mailto:${esc(i.email)}" style="color:${BRAND.blue};font-weight:bold;">${esc(i.email)}</a></td>
          </tr>
          ${
            i.website
              ? `<tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:13px;color:${BRAND.muted};padding:0 0 4px;">Current website</td></tr>
          <tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;padding:0 0 12px;"><a href="${esc(normaliseUrl(i.website))}" style="color:${BRAND.blue};">${esc(i.website)}</a></td></tr>`
              : ''
          }
        </table>
        ${button(`mailto:${i.email}?subject=${replySubject}`, `Reply to ${esc(firstName(i.name))}`)}
      </td></tr>
      <tr><td style="padding:24px 36px 8px;">${details(i)}</td></tr>
      <tr><td style="padding:16px 36px 32px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:${BRAND.muted};">
        Received ${esc(when)}.<br>
        ${
          ctx.confirmationSent
            ? `A thank-you confirmation was sent to ${esc(i.email)}.`
            : 'No confirmation was sent to the customer, because a verified sending domain is not set up yet (see README).'
        }
        Replying to this email goes straight to the customer.
      </td></tr>`

  const text = [
    'NEW PROJECT INQUIRY',
    '',
    `Name: ${i.name}`,
    `Email: ${i.email}`,
    `Business: ${i.business}`,
    `Current website: ${i.website || 'None given'}`,
    `Type of website: ${i.type}`,
    `Estimated budget: ${i.budget}`,
    '',
    'Project description:',
    i.description,
    '',
    `Received ${when}.`,
    ctx.confirmationSent ? `A thank-you confirmation was sent to ${i.email}.` : 'No confirmation was sent to the customer (no verified sending domain yet).',
    'Replying to this email goes straight to the customer.',
  ].join('\n')

  return { subject, html: shell({ preheader: `${oneLine(i.name)} from ${oneLine(i.business)}: ${i.type}, ${i.budget}`, body, siteUrl: ctx.siteUrl }), text }
}
