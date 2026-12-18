/** One-time capability checks used to pick rendering quality. */

export const isBrowser = typeof window !== 'undefined'

export function hasWebGL(): boolean {
  if (!isBrowser) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

export const finePointer = () =>
  isBrowser && window.matchMedia('(hover: hover) and (pointer: fine)').matches

export const prefersReducedMotion = () =>
  isBrowser && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type Tier = 'low' | 'mid' | 'high'

/** Rough GPU/CPU budget. Refined at runtime by drei's PerformanceMonitor. */
export function qualityTier(): Tier {
  if (!isBrowser) return 'low'
  const nav = navigator as Navigator & { deviceMemory?: number }
  const cores = nav.hardwareConcurrency ?? 4
  const mem = nav.deviceMemory ?? 4
  const small = window.innerWidth < 768
  const saveData = (nav as unknown as { connection?: { saveData?: boolean } }).connection?.saveData
  if (saveData || cores <= 2 || mem <= 2) return 'low'
  if (small || cores <= 4) return 'mid'
  return 'high'
}
