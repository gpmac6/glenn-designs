/**
 * Shared, mutable scroll values read inside animation loops (R3F useFrame,
 * rAF) without triggering React renders.
 */
export const scrollState = {
  /** 0 at the top of the hero, 1 once the hero has scrolled out. */
  hero: 0,
  /** Smoothed scroll velocity from Lenis (px/frame). */
  velocity: 0,
}

/** Normalised pointer, -1..1, updated once globally. */
export const pointer = { x: 0, y: 0 }

if (typeof window !== 'undefined') {
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = -((e.clientY / window.innerHeight) * 2 - 1)
    },
    { passive: true },
  )
}
