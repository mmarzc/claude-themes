import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, slot, type Hex } from '../kit.js'
import { hm, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/orbit.js'
import { THUMB } from '../scenes/orbit-thumb.js'

// ------------------------------------------------------------------ palette
// Day: the deck's clean white-and-cream modules with an aerospace-orange accent and teal trim.
// Night: the deck dimmed, lit by amber and teal instruments and the deep space outside.
const made = makeColors({
  label: 'Observation Deck',
  roles: {
    accent: '#e0743a', // safety orange
    danger: '#e05a4f', // a red warning lamp
    success: '#54c27e', // a green status lamp
    warning: '#e6a83e', // an amber caution lamp
    pro: '#4fb0c6', // instrument teal
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#eeebe4',
        'surface-1': '#f3f1eb',
        'surface-2': '#f8f7f3',
        'text-primary': '#15191b',
        'text-secondary': '#363c40',
        'text-muted': '#4a5155',
      },
    },
    roles: { accent: '#b0501c', danger: '#b23a30', success: '#2a7346', warning: '#8a5f0c', pro: '#1f6f82' },
    git: { added: '#2a7346', removed: '#b23a30', modified: '#8a5f0c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#12181f',
        'surface-1': '#161d24',
        'surface-2': '#1b2229',
        'surface-3': '#1f272f',
        'text-primary': '#e8edf0',
        'text-secondary': '#bcc5cb',
        'text-muted': '#909ba2',
      },
    },
    git: { added: '#6fd492', removed: '#ee7a70', modified: '#e8bb5c' },
  },
  codeTheme: { light: 'github-light', dark: 'github-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fbfaf7',
    'text-user-message': '#15191b',
    'bg-assistant-message': '#f2f0ea',
    'text-assistant-message': '#1a1f22',
  },
  dark: {
    'bg-user-message': '#252e37',
    'text-user-message': '#eef2f5',
    'bg-assistant-message': '#1a222a',
    'text-assistant-message': '#e2e8ec',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ message styles: station panels and console keys
// Raw colors (orange, teal, steel) are mid-tones that clear 3:1 against the dark words of day and
// the pale words of night alike; screw slots are cut in the panel's own color.
const STRIPE: Hex = '#c6612b'
const TEAL: Hex = '#2f8f8a'
const SCREW: Hex = '#6f797f'
const SEAM: Hex = '#7b858b'

const screws = (pts: readonly (readonly [number, number])[], r: number) => pts.map(([x, y]) => circle(x, y, r)).join('')
const slots = (pts: readonly (readonly [number, number])[], r: number, deg: number) =>
  pts.map(([x, y], i) => slot(x, y, r, deg + i * 37)).join('')
const CORNERS = [
  [7.5, 7.5],
  [56.5, 7.5],
  [7.5, 56.5],
  [56.5, 56.5],
] as const

// The person's message: a white moulded panel with a thin orange stripe and four screws.
const STATION_PANEL: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingX: 22,
  paddingTop: 17,
  paddingBottom: 14,
  shadow: { y: 3, blur: 9, color: '#0000002a' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 8), color: 'bg-user-message' },
        { d: frame(0, 0, 64, 64, 8, 1), color: SEAM },
        { d: rect(15, 3.6, 34, 1.8), color: STRIPE },
        { d: screws(CORNERS, 2.4), color: SCREW },
        { d: slots(CORNERS, 2.4, 20), color: 'bg-user-message' },
      ],
    },
  },
}

// Claude's reply: a recessed panel with an engraved seam inside its edge, a teal trim line down its
// left edge and four screws.
const RECESSED_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingY: 15,
  shadow: { y: 1, blur: 5, color: '#00000022' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 7), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 7, 0.8), color: SEAM },
        { d: frame(13, 3.4, 38, 57.2, 3, 0.7), color: SEAM },
        { d: rect(2.6, 15, 1.6, 34), color: TEAL },
        { d: screws(CORNERS, 2.2), color: SCREW },
        { d: slots(CORNERS, 2.2, 70), color: 'bg-assistant-message' },
      ],
    },
  },
}

// A tool call: a grey console key cap with a lit amber indicator at its left.
const KEY: Hex = '#30363b'
const KEY_LIP: Hex = '#1d2124'
const KEY_SHINE: Hex = '#565e64'
const KEY_LAMP: Hex = '#b8761c'

const KEY_CAP: ThemeToolRule = {
  color: '#eef1f3',
  fontFamily: ['mono'],
  backgroundColor: KEY,
  paddingLeft: 26,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 2, blur: 4, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [10, 10, 10, 22],
      paths: [
        { d: roundRect(0, 0, 48, 28, 4.5), color: KEY },
        { d: 'M0 22H48V23.5A4.5 4.5 0 0 1 43.5 28H4.5A4.5 4.5 0 0 1 0 23.5Z', color: KEY_LIP },
        { d: roundRect(3.5, 1.1, 41, 1.5, 0.75), color: KEY_SHINE },
        { d: circle(11.5, 12, 4.2), color: KEY_LIP },
        { d: circle(11.5, 12, 2.8), color: KEY_LAMP },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 1.2 },
  UserMessage: STATION_PANEL,
  AssistantMessage: RECESSED_PANEL,
  ToolUse: KEY_CAP,
}

// ------------------------------------------------------------------ sound: console tones and air
const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'sine', notes: ['A5', 'E6'], step: 0.13, gain: 0.13, attack: 0.006, release: 0.28 }],
      reverb: 0.2,
    },
    error: {
      layers: [
        { wave: 'triangle', notes: ['E3', 'C3'], step: 0.16, gain: 0.14, attack: 0.01, release: 0.3, filter: { type: 'lowpass', hz: 900 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.15, release: 0.7, filter: { type: 'bandpass', hz: 900, to: 2200 } }],
      reverb: 0.25,
    },
    click: {
      layers: [
        {
          wave: 'sine',
          notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6'],
          gain: 0.1,
          attack: 0.004,
          release: 0.16,
          filter: { type: 'lowpass', hz: 3200 },
        },
      ],
      reverb: 0.15,
    },
  },
}

// ------------------------------------------------------------------ the clock layer: the station clock's digit drums
// The same four drum windows as gen_orbit.py (36 x 52 each), in the clock panel above the airlock
// hatch in .R, drawn at the scene's own coordinates so the fitting rules move both alike.
const DRUMS = [
  [1410, 160],
  [1450, 160],
  [1502, 160],
  [1542, 160],
] as const
const DW = 36
const DH = 52

const CLOCK_CSS =
  ".dg{font:700 34px 'DIN Alternate','Helvetica Neue',Helvetica,Arial,sans-serif;fill:#f1efe9}" +
  '@media (prefers-color-scheme:dark){.dg{fill:#ffc98a}}'

const CLOCK_DEFS =
  '<defs><linearGradient id="ds" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0" stop-color="#000" stop-opacity=".9"/><stop offset=".26" stop-color="#000" stop-opacity=".2"/>' +
  '<stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".74" stop-color="#000" stop-opacity=".2"/>' +
  '<stop offset="1" stop-color="#000" stop-opacity=".92"/></linearGradient>' +
  DRUMS.map(([x, y], i) => `<clipPath id="dc${i}"><rect x="${x}" y="${y}" width="${DW}" height="${DH}"/></clipPath>`).join('') +
  '</defs>'

// One drum: its digit, the next one rolling in above and the last one leaving below, then
// the drum's curvature, the split line and a line of light on the window glass.
const drum = (i: number, digit: number, base: number): string => {
  const [x, y] = DRUMS[i]!
  const cx = x + DW / 2
  const line = y + 38
  const glyph = (v: number, dy: number) => `<text class="dg" x="${cx}" y="${line + dy}" text-anchor="middle">${v}</text>`

  return (
    `<g clip-path="url(#dc${i})">${glyph(digit, 0)}${glyph((digit + 1) % base, -40)}${glyph((digit + base - 1) % base, 40)}</g>` +
    `<rect x="${x}" y="${y}" width="${DW}" height="${DH}" fill="url(#ds)"/>` +
    `<path d="M${x} ${y + DH / 2}H${x + DW}" stroke="#000" stroke-width="1" opacity=".45"/>` +
    `<path d="M${x + 2} ${y + 3.5}H${x + DW - 2}" stroke="#fff" stroke-width="1" opacity=".18"/>`
  )
}

// The person's own time on the station clock: a ship in deep space keeps the time of whoever is aboard.
const live = (s: Live): string => {
  const [h, m] = hm(s.clock)
  const drums = drum(0, Math.floor(h / 10), 3) + drum(1, h % 10, 10) + drum(2, Math.floor(m / 10), 6) + drum(3, m % 10, 10)

  return layer(`${CLOCK_DEFS}<g class="R">${drums}</g>`, CLOCK_CSS)
}

export const ERA: Era = {
  id: 'orbit',
  band: 'cinema',
  label: 'Deep Space',
  short: 'Orbit',
  name: 'Observation Deck',
  scene: SCENE,
  alt: 'The observation deck of a deep-space ship: a tall window onto a ringed gas giant and its small moon, a modular orbital station with solar array wings and a blue planet with a rocket climbing from it, a console with a spacesuit helmet, and an airlock hatch with warning stripes under a station clock beside cargo crates and a robotic arm',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
