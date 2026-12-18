/**
 * The Glenn Designs "G" mark, described once and shared by the SVG logo,
 * the favicon and the extruded 3D mark in the hero.
 *
 * Drawn upright on a 0–88 × 0–80 grid, then sheared by SKEW to get the
 * forward-leaning italic of the original logo.
 */
export const SKEW_DEG = 18
export const SKEW = Math.tan((SKEW_DEG * Math.PI) / 180)

/** Outer "C/L" stroke: top bar, left stem, bottom foot. */
export const OUTER: [number, number][] = [
  [11, 0],
  [86, 0],
  [80, 15],
  [16, 15],
  [16, 65],
  [45, 65],
  [45, 80],
  [0, 80],
  [0, 11],
]

/** Inner "7" stroke: crossbar and right stem. */
export const INNER: [number, number][] = [
  [37, 35],
  [88, 35],
  [88, 80],
  [53, 80],
  [53, 65],
  [72, 65],
  [72, 50],
  [37, 50],
]

/** The lit gap between the two strokes (the blue glow in the logo). */
export const GLOW: [number, number][] = [
  [45, 66],
  [53, 66],
  [53, 80],
  [45, 80],
]

/** Upright point → sheared point (y grows downward, like SVG). */
export function shear([x, y]: [number, number]): [number, number] {
  return [x + (80 - y) * SKEW, y]
}

export function toSvgPath(points: [number, number][]) {
  return (
    points
      .map(shear)
      .map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`)
      .join(' ') + 'Z'
  )
}

export const VIEW_W = 88 + 80 * SKEW // ≈ 114
export const VIEW_H = 80
