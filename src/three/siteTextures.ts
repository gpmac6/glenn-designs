import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Concept } from '../data/concepts'

/**
 * Paints a miniature website UI for a concept onto a canvas so the hero's
 * floating panels show real, on-brand interfaces (no image downloads).
 */
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line)
      line = w
    } else line = t
  }
  if (line) lines.push(line)
  return lines
}

function displayFont(c: Concept, px: number) {
  const it = c.font.italic ? 'italic ' : ''
  return `${it}${c.font.displayWeight} ${px}px ${c.font.display}`
}

function art(ctx: CanvasRenderingContext2D, c: Concept, x: number, y: number, w: number, h: number) {
  const p = c.palette
  ctx.save()
  rr(ctx, x, y, w, h, 14)
  ctx.clip()
  const g = ctx.createLinearGradient(x, y, x + w, y + h)
  g.addColorStop(0, p.surface)
  g.addColorStop(1, p.bg)
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  ctx.strokeStyle = p.accent
  ctx.fillStyle = p.accent
  ctx.lineWidth = 3
  switch (c.id) {
    case 'construction': {
      for (let i = 0; i < 7; i++) {
        ctx.globalAlpha = 0.25 + i * 0.1
        ctx.fillRect(x + 30 + i * ((w - 60) / 7), y + h - 40 - i * 22, (w - 60) / 7 - 8, 40 + i * 22)
      }
      ctx.globalAlpha = 1
      ctx.beginPath()
      ctx.moveTo(x + w * 0.62, y + 30)
      ctx.lineTo(x + w * 0.62, y + h - 20)
      ctx.moveTo(x + w * 0.3, y + 40)
      ctx.lineTo(x + w - 20, y + 40)
      ctx.stroke()
      break
    }
    case 'realestate': {
      ctx.globalAlpha = 0.9
      ctx.beginPath()
      ctx.moveTo(x + w * 0.2, y + h * 0.62)
      ctx.lineTo(x + w * 0.5, y + h * 0.28)
      ctx.lineTo(x + w * 0.8, y + h * 0.62)
      ctx.stroke()
      ctx.strokeRect(x + w * 0.27, y + h * 0.62, w * 0.46, h * 0.3)
      ctx.globalAlpha = 0.3
      ctx.fillRect(x, y + h * 0.92, w, h)
      break
    }
    case 'restaurant': {
      const cx = x + w / 2,
        cy = y + h / 2
      for (let i = 4; i > 0; i--) {
        ctx.globalAlpha = 0.12 * i
        ctx.beginPath()
        ctx.arc(cx, cy, (h / 2.3) * (i / 4), 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }
    case 'fitness': {
      ctx.lineWidth = 14
      for (let i = 0; i < 5; i++) {
        ctx.globalAlpha = 1 - i * 0.18
        ctx.beginPath()
        ctx.moveTo(x - 40 + i * 70, y + h + 20)
        ctx.lineTo(x + 120 + i * 70, y - 20)
        ctx.stroke()
      }
      break
    }
    case 'landscaping': {
      for (let i = 0; i < 3; i++) {
        ctx.globalAlpha = 0.35 + i * 0.25
        ctx.beginPath()
        ctx.moveTo(x, y + h)
        ctx.quadraticCurveTo(x + w * (0.3 + i * 0.2), y + h * (0.2 + i * 0.22), x + w, y + h * (0.6 + i * 0.1))
        ctx.lineTo(x + w, y + h)
        ctx.fill()
      }
      break
    }
    case 'professional': {
      ctx.lineWidth = 2
      ctx.globalAlpha = 0.25
      for (let i = 1; i < 6; i++) {
        ctx.beginPath()
        ctx.moveTo(x, y + (h / 6) * i)
        ctx.lineTo(x + w, y + (h / 6) * i)
        ctx.stroke()
      }
      ctx.globalAlpha = 1
      ctx.lineWidth = 4
      ctx.beginPath()
      ctx.moveTo(x + 20, y + h * 0.8)
      ;[0.7, 0.74, 0.55, 0.5, 0.32, 0.22].forEach((v, i) => ctx.lineTo(x + 20 + (i + 1) * ((w - 40) / 6), y + h * v))
      ctx.stroke()
      break
    }
  }
  ctx.restore()
}

export function makeDesktopTexture(c: Concept) {
  const W = 1024,
    H = 640
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  const p = c.palette

  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)

  // browser chrome
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(0, 0, W, 44)
  ;['#ff5f57', '#febc2e', '#28c840'].forEach((col, i) => {
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.arc(24 + i * 20, 22, 6, 0, Math.PI * 2)
    ctx.fill()
  })
  ctx.fillStyle = 'rgba(255,255,255,0.08)'
  rr(ctx, W / 2 - 170, 11, 340, 22, 11)
  ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.45)'
  ctx.font = `500 13px "Hanken Grotesk Variable", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(c.name.toLowerCase().replace(/[^a-z]+/g, '') + '.com', W / 2, 27)
  ctx.textAlign = 'left'

  // site nav
  ctx.fillStyle = p.ink
  ctx.font = displayFont(c, 22)
  ctx.fillText(c.font.upper ? c.name.toUpperCase() : c.name, 48, 92)
  ctx.font = `500 15px "Hanken Grotesk Variable", sans-serif`
  ctx.fillStyle = p.muted
  let nx = W - 48
  for (const n of [...c.nav].reverse()) {
    const w = ctx.measureText(n).width
    nx -= w
    ctx.fillText(n, nx, 92)
    nx -= 28
  }

  // hero copy
  ctx.fillStyle = p.accent
  ctx.font = `600 15px "Hanken Grotesk Variable", sans-serif`
  ctx.fillText(c.hero.kicker, 48, 170)
  ctx.fillStyle = p.ink
  ctx.font = displayFont(c, 50)
  const title = c.font.upper ? c.hero.title.toUpperCase() : c.hero.title
  wrap(ctx, title, 470).forEach((l, i) => ctx.fillText(l, 46, 228 + i * 56))

  // CTA
  ctx.font = `600 16px "Hanken Grotesk Variable", sans-serif`
  const bw = ctx.measureText(c.hero.cta).width + 44
  ctx.fillStyle = p.accent
  rr(ctx, 48, 400, bw, 48, c.id === 'fitness' || c.id === 'construction' ? 4 : 24)
  ctx.fill()
  ctx.fillStyle = p.accentInk
  ctx.fillText(c.hero.cta, 70, 430)
  ctx.fillStyle = p.muted
  ctx.fillText(c.hero.secondary, 48 + bw + 26, 430)

  art(ctx, c, 560, 130, 416, 330)

  // cards row
  c.sections.items.forEach((it, i) => {
    const x = 48 + i * 316
    ctx.fillStyle = p.surface
    rr(ctx, x, 500, 296, 110, 12)
    ctx.fill()
    ctx.fillStyle = p.ink
    ctx.font = `600 18px "Hanken Grotesk Variable", sans-serif`
    ctx.fillText(it.name, x + 22, 545)
    ctx.fillStyle = p.muted
    ctx.font = `400 15px "Hanken Grotesk Variable", sans-serif`
    ctx.fillText(it.detail, x + 22, 575)
  })

  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function makePhoneTexture(c: Concept) {
  const W = 400,
    H = 820
  const cv = document.createElement('canvas')
  cv.width = W
  cv.height = H
  const ctx = cv.getContext('2d')!
  const p = c.palette
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = p.ink
  ctx.font = displayFont(c, 22)
  ctx.fillText(c.font.upper ? c.name.toUpperCase() : c.name, 28, 72)
  ctx.fillRect(W - 56, 58, 26, 3)
  ctx.fillRect(W - 56, 68, 26, 3)
  art(ctx, c, 20, 104, W - 40, 250)
  ctx.fillStyle = p.accent
  ctx.font = `600 15px "Hanken Grotesk Variable", sans-serif`
  ctx.fillText(c.hero.kicker, 28, 400)
  ctx.fillStyle = p.ink
  ctx.font = displayFont(c, 38)
  const title = c.font.upper ? c.hero.title.toUpperCase() : c.hero.title
  wrap(ctx, title, W - 56).forEach((l, i) => ctx.fillText(l, 26, 450 + i * 44))
  ctx.fillStyle = p.accent
  rr(ctx, 28, 640, W - 56, 56, 28)
  ctx.fill()
  ctx.fillStyle = p.accentInk
  ctx.font = `600 17px "Hanken Grotesk Variable", sans-serif`
  ctx.textAlign = 'center'
  ctx.fillText(c.hero.cta, W / 2, 674)
  ctx.textAlign = 'left'
  ctx.fillStyle = p.surface
  rr(ctx, 28, 720, W - 56, 80, 12)
  ctx.fill()
  const tex = new CanvasTexture(cv)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** Make sure concept fonts are available before painting canvases. */
export async function loadConceptFonts(concepts: Concept[]) {
  if (!document.fonts) return
  const specs = new Set<string>()
  for (const c of concepts) specs.add(displayFont(c, 40))
  specs.add('600 16px "Hanken Grotesk Variable"')
  specs.add('400 16px "Hanken Grotesk Variable"')
  await Promise.allSettled([...specs].map((s) => document.fonts.load(s)))
}
