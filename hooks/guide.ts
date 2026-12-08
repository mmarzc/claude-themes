// The program guide: one small picture per station in the Radio pane. A station's own
// thumbnail where it has one; otherwise a clean card in its colors and type. The station on
// air gets an ON AIR lamp in its corner.

import type { Era } from './era.js'

/** A station's paper, ink and accent in one mode. */
export type Inks = { paper: string; ink: string; accent: string; danger: string }

const FALLBACK = {
  light: { paper: '#f4f1ea', ink: '#1d1b18', accent: '#c6591d', danger: '#c53f2c' },
  dark: { paper: '#1c1a17', ink: '#f2efe8', accent: '#e07a3a', danger: '#e2604c' },
}

/** The station's message colors: what its cards are printed in. */
export const inksOf = (era: Era, mode: 'light' | 'dark'): Inks => {
  const c = era.colors.inputs[mode] ?? era.colors.inputs.light ?? {}
  const base = FALLBACK[mode]

  return {
    paper: c['bg-user-message'] ?? c['bg-assistant-message'] ?? base.paper,
    ink: c['text-user-message'] ?? c['text-assistant-message'] ?? base.ink,
    accent: c['role-accent-fill'] ?? base.accent,
    danger: c['role-danger-fill'] ?? base.danger,
  }
}

const FONTS: Record<string, string> = {
  serif: "Georgia,'Times New Roman',serif",
  sans: "'Helvetica Neue',Arial,sans-serif",
  mono: "Menlo,'SF Mono',monospace",
  code: "Menlo,'SF Mono',monospace",
  cursive: "'Snell Roundhand','Apple Chancery',cursive",
}

/** The CSS font stack of the station's headings. */
export const fontOf = (era: Era): string => {
  const heading = era.style.Heading
  const family = heading !== undefined && !Array.isArray(heading) ? heading.fontFamily?.[0] : undefined

  return FONTS[family ?? 'sans'] ?? FONTS.sans!
}

/** Text safe inside SVG markup. */
export const xml = (text: string): string => text.replace(/&/g, 'and').replace(/</g, '').replace(/>/g, '')

/** The CSS that colors .p (paper), .i (ink), .a (accent) and .r (danger) in both modes. */
export const inkRules = (era: Era): string => {
  const l = inksOf(era, 'light')
  const d = inksOf(era, 'dark')
  const rules = (k: Inks) =>
    `.p{fill:${k.paper}}.i{fill:${k.ink}}.a{fill:${k.accent}}.r{fill:${k.danger}}.sa{stroke:${k.accent}}.si{stroke:${k.ink}}`

  return `${rules(l)}@media (prefers-color-scheme:dark){${rules(d)}}`
}

// A gentle sine along the card's foot: the receiver's signal, in the station's accent.
const signal = (y: number, from: number, to: number): string => {
  let d = ''
  for (let x = from; x <= to; x += 4) {
    const fade = Math.sin(((x - from) / (to - from)) * Math.PI)
    d += `${x === from ? 'M' : 'L'}${x} ${(y + Math.sin(x * 0.09) * 5 * fade).toFixed(1)}`
  }

  return d
}

/** A clean card for a station with no thumbnail of its own. */
export const cardOf = (era: Era, band: string): string => {
  const label = xml(era.label)
  const size = Math.min(34, Math.floor(272 / Math.max(1, label.length * 0.58)))

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">` +
    `<style>${inkRules(era)}text{font-family:${fontOf(era)}}</style>` +
    `<defs><linearGradient id="sheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".12"/><stop offset=".55" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".12"/></linearGradient></defs>` +
    `<rect class="p" width="320" height="200"/><rect width="320" height="200" fill="url(#sheen)"/>` +
    `<rect class="a" width="320" height="3"/>` +
    `<text class="i" x="22" y="36" font-size="9.5" letter-spacing="2.4" opacity=".62">${xml(band.toUpperCase())}</text>` +
    `<text class="i" x="22" y="${112 + size * 0.2}" font-size="${size}" font-weight="700">${label}</text>` +
    `<text class="i" x="22" y="${136 + size * 0.2}" font-size="12.5" opacity=".7">${xml(era.name)}</text>` +
    `<path class="sa" d="${signal(174, 22, 298)}" fill="none" stroke-width="1.4" opacity=".85"/>` +
    `</svg>`
  )
}

const LAMP =
  `<g><rect x="228" y="12" width="80" height="21" rx="10.5" fill="#0b0b0b" fill-opacity=".64"/>` +
  `<circle cx="242" cy="22.5" r="7" fill="#ff5b3a" fill-opacity=".22"/><circle cx="242" cy="22.5" r="4" fill="#ff5b3a"/>` +
  `<circle cx="240.8" cy="21.3" r="1.3" fill="#ffffff" fill-opacity=".7"/>` +
  `<text x="253" y="26.4" font-family="'Helvetica Neue',Arial,sans-serif" font-size="10" font-weight="700" letter-spacing="1.6" fill="#ffffff">ON AIR</text></g>`

/** The station's guide picture, with the ON AIR lamp when it is the one playing. */
export const guideOf = (era: Era, band: string, isOnAir: boolean): string => {
  const picture = era.thumb ?? cardOf(era, band)
  if (!isOnAir) {
    return picture
  }

  const end = picture.lastIndexOf('</svg>')

  return end < 0 ? picture : picture.slice(0, end) + LAMP + picture.slice(end)
}
