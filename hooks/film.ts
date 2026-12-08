// The film pass, under every theme:
//
// - The reading lane. Behind the chat column (as wide as the prompt box) the scene fades
//   toward its own wall tone, so side art that reaches into the column at narrower windows
//   becomes a faint ghost and never fights the words over it. The tone is the middle of the
//   scene on the same rows, so a wall that darkens toward the floor keeps doing so, and it
//   follows the light and dark modes by itself. A row far brighter or darker than the wall
//   (a dark carpet in a light room, a lit cornice in a dark one) is brought to the wall's
//   tone instead, so no band across the window can sit under the words. Outside the column
//   the scene is untouched.
// - Room for a panel. The scene spans the whole window, but a sidebar (or a pane on the
//   right) covers part of it, and the chat column is centred in what is left. The column's
//   two gutters then differ by the panel's width, so the side art on the covered side slides
//   out from under the panel to the visible edge, and what lay behind the column closes up to
//   make room (it is calmed by the lane anyway). With no panel the gutters match and nothing
//   moves.
// - A fixed fine grain and a soft lens falloff toward the corners, so the vector scene
//   reads like a photograph of real things. The grain never shimmers.
//
// Nothing here moves and nothing follows the chat.
import {
  abs,
  buffer,
  clamp,
  composer,
  dot,
  floor,
  int,
  length,
  max,
  min,
  mix,
  picture,
  scene,
  shader,
  size,
  smoothstep,
  step,
  unsigned,
  values,
  vec2,
  vec3,
  vec4,
} from 'claude-code/shader'
import type { Buffer } from 'claude-code/shader'

const v = values({
  grain: [0, 0.08], // the film grain's strength
  vignette: [0, 0.5], // how much the corners darken
  lane: [0, 1], // how far the scene behind the chat column fades to its wall tone
})

// How far past the prompt box's sides the lane reaches, and how softly it ends, in points.
const PAD = 8
const EDGE = 85
// The lane's tone in light mode is never darker than this, and in dark mode never lighter
// (luma, 0 to 1), so the theme's text and muted text keep their contrast over it.
const LIGHT_FLOOR = 0.74
const DARK_CEILING = 0.2

const luma = (rgb: vec3): number => dot(rgb, vec3(0.2126, 0.7152, 0.0722))

// A fixed grain value for a point, -0.5 to 0.5: an integer hash, so it never bands.
const grain = (x: number, y: number): number => {
  let h = int(x) * 374761393 + int(y) * 668265263
  h = int((h ^ (h >>> 13)) * 1274126177)
  return unsigned(h >>> 16) / 65535 - 0.5
}

// Each row's tone, top to bottom: nine samples from the middle of the window, a little
// above and below, so one thin line of art on a row cannot tint the whole lane.
// (The middle samples sit just right of centre, clear of the mode speck.)
const rows: Buffer = buffer({ size: [1, 160], filter: 'linear' }, p => {
  const y = p.uv.y
  const a = vec3(scene.sample(vec2(0.4, y - 0.04)).rgb + scene.sample(vec2(0.52, y - 0.04)).rgb + scene.sample(vec2(0.6, y - 0.04)).rgb)
  const b = vec3(scene.sample(vec2(0.4, y)).rgb + scene.sample(vec2(0.52, y)).rgb + scene.sample(vec2(0.6, y)).rgb)
  const c = vec3(scene.sample(vec2(0.4, y + 0.04)).rgb + scene.sample(vec2(0.52, y + 0.04)).rgb + scene.sample(vec2(0.6, y + 0.04)).rgb)

  return vec4(vec3((a + b + c) / 9), 1)
})

// The wall: the rows across the middle of the window, where the words mostly sit.
const wall: Buffer = buffer({ size: [1, 1] }, () => {
  const sum = vec3(
    rows.sample(vec2(0.5, 0.3)).rgb +
      rows.sample(vec2(0.5, 0.4)).rgb +
      rows.sample(vec2(0.5, 0.5)).rgb +
      rows.sample(vec2(0.5, 0.6)).rgb +
      rows.sample(vec2(0.5, 0.7)).rgb,
  )

  return vec4(vec3(sum / 5), 1)
})

// The mode, read once a frame from the scene's speck at its very middle: 1 in light mode, 0 in dark.
const mode: Buffer = buffer({ size: [1, 1] }, () => {
  const lit = step(0.5, luma(scene.sample(vec2(0.5, 0.5)).rgb))

  return vec4(lit, lit, lit, 1)
})

// Where in the scene a point across the window comes from, 0 to 1. A sidebar shows as the
// left gutter being wider than the right by its width (a right-hand pane, the other way):
// that side's art moves over by the difference, and the stretch behind the column takes up
// the change, so the picture stays whole and joins up at both edges of the column.
const across = (u: number, hasBox: number): number => {
  const left = composer.x
  const right = composer.z
  // A few points of difference is the app's own spacing, not a panel: only a gap past
  // about 6% of the window counts, eased in so nothing jumps.
  const gap = left - (1 - right)
  const shift = hasBox * clamp(gap, 0, 0.45) * smoothstep(0.03, 0.06, gap)
  const back = hasBox * clamp(-gap, 0, 0.45) * smoothstep(0.03, 0.06, -gap)
  const through = clamp((u - left) / max(right - left, 0.05), 0, 1)
  const middle = mix(left - shift, right + back, through)

  return u < left ? u - shift : u > right ? u + back : middle
}

const film = picture(p => {
  const x = p.point.x
  const hasBox = composer.z > composer.x + 0.05 ? 1 : 0
  const left = composer.x * size.x - PAD
  const right = composer.z * size.x + PAD
  const inLane = smoothstep(left - EDGE, left, x) * smoothstep(right + EDGE, right, x) * hasBox

  // The row's own tone, unless it strays far from the wall's.
  const row = rows.sample(vec2(0.5, p.uv.y)).rgb
  const room = wall.at(vec2(0, 0)).rgb
  const tone = vec3(mix(row, room, smoothstep(0.06, 0.2, abs(luma(row) - luma(room)))))

  // Readable whatever the hour: the scene's speck at the very middle says the mode (white in
  // light, black in dark). In light mode the lane is lifted toward white until the words'
  // dark ink stands out on it (a night sky behind light-mode text becomes a pale dusk); in
  // dark mode it is lowered until light words do. A lane already that light or dark is left as it is.
  const isLight = mode.at(vec2(0, 0)).r
  const lum = max(luma(tone), 0.002)
  const lifted = vec3(mix(tone, vec3(1, 1, 1), clamp((LIGHT_FLOOR - lum) / max(1 - lum, 0.01), 0, 1)))
  const lowered = vec3(tone * min(1, DARK_CEILING / lum))
  const safe = vec3(mix(lowered, lifted, isLight))

  // The speck itself is painted over with the lane's tone.
  const k = max(size.x / 1600, size.y / 1000)
  const onMark = step(abs(p.point.x - size.x * 0.5), 5 * k) * step(abs(p.point.y - size.y * 0.5), 5 * k)

  const seen = vec3(mix(scene.sample(vec2(clamp(across(p.uv.x, hasBox), 0, 1), p.uv.y)).rgb, safe, onMark))
  const calm = vec3(mix(seen, safe, v.lane * inLane))

  // The lens: darker toward the corners only, measured in the window's own proportions.
  const off = vec2((p.uv.x - 0.5) * (size.x / size.y), p.uv.y - 0.5)
  const lens = 1 - v.vignette * smoothstep(0.55, 1.15, length(off))
  const grit = grain(floor(p.point.x), floor(p.point.y)) * v.grain

  return vec4(vec3(calm * lens + grit), 1)
})

export default shader({ fps: 30, passes: [rows, wall, mode, film] })
