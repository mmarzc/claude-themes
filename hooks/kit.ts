// Shared path helpers for the eras' message styles. Every path is in the
// fill's own viewBox units.

export type Hex = `#${string}`

export const n = (v: number) => Number(v.toFixed(2))

export const rect = (x: number, y: number, w: number, h: number) =>
  `M${n(x)} ${n(y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`

export const roundRect = (x: number, y: number, w: number, h: number, r: number) =>
  `M${n(x + r)} ${n(y)}H${n(x + w - r)}A${r} ${r} 0 0 1 ${n(x + w)} ${n(y + r)}` +
  `V${n(y + h - r)}A${r} ${r} 0 0 1 ${n(x + w - r)} ${n(y + h)}` +
  `H${n(x + r)}A${r} ${r} 0 0 1 ${n(x)} ${n(y + h - r)}` +
  `V${n(y + r)}A${r} ${r} 0 0 1 ${n(x + r)} ${n(y)}Z`

export const circle = (cx: number, cy: number, r: number) =>
  `M${n(cx - r)} ${n(cy)}a${r} ${r} 0 1 0 ${n(2 * r)} 0a${r} ${r} 0 1 0 ${n(-2 * r)} 0Z`

// A frame: an outer round rect with an inner one cut out (even-odd by direction).
export const frame = (x: number, y: number, w: number, h: number, r: number, t: number) =>
  roundRect(x, y, w, h, r) + roundRect(x + t, y + t, w - 2 * t, h - 2 * t, Math.max(0, r - t))

// A screw slot: a thin bar through a head at an angle.
export const slot = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180
  const [ux, uy] = [Math.cos(a), Math.sin(a)]
  const [vx, vy] = [-uy, ux]
  const [l, w] = [r * 0.78, r * 0.22]
  const p = (s: number, t: number) => `${n(cx + ux * s + vx * t)} ${n(cy + uy * s + vy * t)}`

  return `M${p(-l, -w)}L${p(l, -w)}L${p(l, w)}L${p(-l, w)}Z`
}

// A closed polygon through the given points.
export const poly = (points: readonly (readonly [number, number])[]) =>
  points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${n(x)} ${n(y)}`).join('') + 'Z'

// A sunburst/fan of `count` thin wedges from (cx, cy), between two angles (degrees).
export const fan = (cx: number, cy: number, r: number, from: number, to: number, count: number, width = 0.5) => {
  let d = ''
  for (let i = 0; i < count; i++) {
    const mid = from + ((to - from) * (i + 0.5)) / count
    const half = (((to - from) / count) * width) / 2
    const a1 = ((mid - half) * Math.PI) / 180
    const a2 = ((mid + half) * Math.PI) / 180
    d += poly([
      [cx, cy],
      [cx + r * Math.cos(a1), cy + r * Math.sin(a1)],
      [cx + r * Math.cos(a2), cy + r * Math.sin(a2)],
    ])
  }

  return d
}
