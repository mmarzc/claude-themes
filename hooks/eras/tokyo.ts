import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { daylight, hm, layer, mix, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/tokyo.js'
import { THUMB } from '../scenes/tokyo-thumb.js'

// ------------------------------------------------------------------ palette
// Blue hour in Shinjuku: a luminous periwinkle sky, indigo facades, neon magenta and signal blue.
// After dark: a deep navy night lit by the same signs.
const made = makeColors({
  label: 'Night Circuit Tokyo',
  roles: {
    accent: '#f0479a', // neon magenta
    danger: '#e5383b', // lantern red
    success: '#2fb36b', // walk-signal green
    warning: '#f0a020', // sodium amber
    pro: '#3f86ff', // signal blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3e5f8',
        'surface-1': '#eaecfa',
        'surface-2': '#f2f3fc',
        'text-primary': '#11132e',
        'text-secondary': '#262a52',
        'text-muted': '#373c68',
      },
    },
    roles: { accent: '#a81c63', danger: '#b4222a', success: '#1b7541', warning: '#8c5a04', pro: '#2452bd' },
    git: { added: '#1b7541', removed: '#b4222a', modified: '#8c5a04' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0b0e26',
        'surface-1': '#10132d',
        'surface-2': '#151935',
        'surface-3': '#191d3b',
        'text-primary': '#eef0fb',
        'text-secondary': '#c8cce8',
        'text-muted': '#a0a6cf',
      },
    },
    git: { added: '#5fd08a', removed: '#ff6b73', modified: '#f2b54a' },
  },
  codeTheme: { light: 'github-light', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#ffffff',
    'text-user-message': '#141632',
    'bg-assistant-message': '#eef0fb',
    'text-assistant-message': '#121430',
  },
  dark: {
    'bg-user-message': '#eceefa',
    'text-user-message': '#141632',
    'bg-assistant-message': '#141836',
    'text-assistant-message': '#eef0fb',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: an IC transit card
// A pale card in both modes: a colour band along the top, a gold IC chip in the corner with its
// contact lines and a lit upper edge, a shaded lower edge and a hairline rim. Every colour clears
// 3:1 against the card's dark words.
const CARD_EDGE: Hex = '#9aa0c4'
const CARD_SHADE: Hex = '#d3d6ea'
const CHIP: Hex = '#c9a54a'
const CHIP_LIT: Hex = '#e6cd84'
const CHIP_LINE: Hex = '#9c7c2a'

const ticketCard = (band: Hex): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 22,
  paddingBottom: 14,
  paddingX: 18,
  shadow: { y: 2, blur: 6, color: '#0b0e2633' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [18, 26, 12, 14],
      paths: [
        { d: roundRect(0, 0, 120, 64, 5), color: 'bg-user-message' },
        { d: 'M0 5A5 5 0 0 1 5 0H115A5 5 0 0 1 120 5V5.5H0Z', color: band },
        { d: 'M0 58.5H120V59A5 5 0 0 1 115 64H5A5 5 0 0 1 0 59Z', color: CARD_SHADE },
        { d: roundRect(102, 8.5, 12, 8.5, 1.6), color: CHIP },
        { d: rect(103.2, 9.1, 9.6, 0.7), color: CHIP_LIT },
        { d: rect(102, 12.3, 12, 0.8) + rect(107.6, 8.5, 0.8, 8.5) + rect(104.4, 8.5, 0.6, 3.8) + rect(111, 13.1, 0.6, 3.9), color: CHIP_LINE },
        { d: frame(0, 0, 120, 64, 5, 0.8), color: CARD_EDGE },
      ],
    },
  },
})

// ------------------------------------------------------------------ Claude's reply: a station information panel
// Follows the mode: pale periwinkle enamel at blue hour, deep navy at night. A signal-blue bar runs
// down the left edge and two indicator lamps sit in the top corner; each is a mid-tone that clears
// 3:1 against the dark words of the light mode and the pale words of the dark one.
const SIGNAL: Hex = '#5b7fe0'
const LAMP: Hex = '#e0507a'
const PANEL_EDGE: Hex = '#7a80a8'

const INFO_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingLeft: 24,
  paddingRight: 22,
  paddingTop: 16,
  paddingBottom: 14,
  shadow: { y: 1, blur: 4, color: '#0b0e262e' },
  fill: {
    vector: {
      viewBox: 64,
      slice: [14, 14, 10, 14],
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 4, 0.8), color: PANEL_EDGE },
        { d: 'M0.8 4.2A3.4 3.4 0 0 1 4.2 0.8H5.2V63.2H4.2A3.4 3.4 0 0 1 0.8 59.8Z', color: SIGNAL },
        { d: circle(51.5, 6.5, 1.5), color: SIGNAL },
        { d: circle(57, 6.5, 1.5), color: LAMP },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an IC-card tap chip
// A dark navy chip with a small blue card and its contact chip, pale words beside it.
const CHIP_BG: Hex = '#1c2240'

const TAP_CHIP: ThemeToolRule = {
  color: '#eef3fa',
  fontFamily: ['mono'],
  backgroundColor: CHIP_BG,
  paddingLeft: 30,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#0b0e2647' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [9, 9, 9, 27],
      paths: [
        { d: roundRect(0, 0, 48, 28, 7), color: CHIP_BG },
        { d: frame(0, 0, 48, 28, 7, 0.8), color: '#3a4268' },
        { d: roundRect(7, 7.5, 16, 13, 2.4), color: '#2f6fd0' },
        { d: roundRect(9.6, 10.6, 5, 4, 1), color: '#9a7826' },
        { d: rect(9.6, 16.6, 10, 1.2), color: '#24529a' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.6, color: 'text-accent' },
  UserMessage: [ticketCard('#2f6fd0'), ticketCard('#d6408f')],
  AssistantMessage: INFO_PANEL,
  ToolUse: TAP_CHIP,
}

// ------------------------------------------------------------------ sound: soft electronic cues
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'sine', notes: ['G5', 'E5'], step: 0.16, gain: 0.16, attack: 0.004, release: 0.5 }] },
    error: {
      layers: [{ wave: 'square', notes: ['D3'], gain: 0.1, attack: 0.004, release: 0.35, filter: { type: 'lowpass', hz: 650 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.25, release: 0.9, filter: { type: 'bandpass', hz: 300, to: 2400 } }],
      reverb: 0.2,
    },
    click: {
      layers: [
        {
          wave: 'sine',
          notes: ['E4', 'G4', 'A4', 'B4', 'D5', 'E5', 'G5', 'A5', 'B5', 'D6'],
          gain: 0.13,
          attack: 0.003,
          release: 0.4,
        },
      ],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ live layer: the LED time strip
// Tokyo's time on the seven-segment strip under the big screen (gen_tokyo.py: CLOCK_DIGITS,
// CLOCK_TOP, seg): the scene draws the unlit segments, this lights the ones the time needs.
const DIGIT_X = [73, 91, 123, 141] as const
const DIGIT_TOP = 242
const SEG_W = 14
const SEG_H = 20
const SEG_T = 2.6
const LIT: Record<string, string> = {
  '0': 'abcdef',
  '1': 'bc',
  '2': 'abged',
  '3': 'abgcd',
  '4': 'fgbc',
  '5': 'afgcd',
  '6': 'afgedc',
  '7': 'abc',
  '8': 'abcdefg',
  '9': 'abcdfg',
}

const r1 = (v: number) => String(Number(v.toFixed(1)))

const segment = (x: number, y: number, which: string): string => {
  const [w, h, t] = [SEG_W, SEG_H, SEG_T]
  const m = h / 2
  const run = w - 3.2 - t * 1.2
  const side = m - 2.6 - t * 0.6
  switch (which) {
    case 'a':
      return `M${r1(x + 1.6)} ${r1(y)}h${r1(w - 3.2)}l${r1(-t * 0.6)} ${r1(t)}h${r1(-run)}z`
    case 'd':
      return `M${r1(x + 1.6)} ${r1(y + h)}h${r1(w - 3.2)}l${r1(-t * 0.6)} ${r1(-t)}h${r1(-run)}z`
    case 'g':
      return `M${r1(x + 1.6)} ${r1(y + m)}l${r1(t * 0.6)} ${r1(-t / 2)}h${r1(run)}l${r1(t * 0.6)} ${r1(t / 2)}l${r1(-t * 0.6)} ${r1(t / 2)}h${r1(-run)}z`
    case 'f':
      return `M${r1(x)} ${r1(y + 1.6)}l${r1(t)} ${r1(t * 0.6)}v${r1(side)}l${r1(-t)} ${r1(t * 0.6)}z`
    case 'e':
      return `M${r1(x)} ${r1(y + m + 1)}l${r1(t)} ${r1(t * 0.6)}v${r1(side)}l${r1(-t)} ${r1(t * 0.6)}z`
    case 'b':
      return `M${r1(x + w)} ${r1(y + 1.6)}l${r1(-t)} ${r1(t * 0.6)}v${r1(side)}l${r1(t)} ${r1(t * 0.6)}z`
    default:
      return `M${r1(x + w)} ${r1(y + m + 1)}l${r1(-t)} ${r1(t * 0.6)}v${r1(side)}l${r1(t)} ${r1(t * 0.6)}z`
  }
}

const live = (s: Live): string => {
  const time = /^\d{2}:\d{2}$/.test(s.local) ? s.local : '00:00'
  const digits = time.replace(':', '').split('')
  const d =
    digits.map((digit, i) => [...(LIT[digit] ?? '')].map(which => segment(DIGIT_X[i] ?? 0, DIGIT_TOP, which)).join('')).join('') +
    'M115 247h2v2.4h-2zM115 255h2v2.4h-2z'
  const body = `<g class="L"><path class="h" d="${d}"/><path class="c" d="${d}"/></g>`
  const css = '.h{fill:#ff8a1e;stroke:#ff8a1e;stroke-width:2.6;stroke-opacity:.35;fill-opacity:.6}.c{fill:#ffc35a}'

  return layer(body, css)
}

// ------------------------------------------------------------------ sky layer: Tokyo's own hour
// The colour of the light follows the hour where the station is: rose and gold at dawn, a clear
// blue day, orange and magenta at sunset, blue hour, then night. The mode sets how bright it is:
// light mode stays a luminous sky, dark mode a deep one with stars at night. Each key: hour, top,
// middle, horizon.
type Key = readonly [number, string, string, string]
const LIGHT_KEYS: readonly Key[] = [
  [0, '#5a64c8', '#949de6', '#cfa8dc'],
  [4.5, '#5d63c4', '#9a98e0', '#dcaed6'],
  [6, '#7480d8', '#b3abe6', '#ffc0b4'],
  [7.5, '#6f9be6', '#bcd0f2', '#ffe2c4'],
  [12.5, '#5c98e6', '#a8ccf2', '#e2eef8'],
  [16.5, '#6a98e0', '#b8c8ee', '#f6dcc4'],
  [18.5, '#6b70d0', '#c09ad6', '#ffaa88'],
  [19.6, '#5d68d0', '#9ca6ec', '#e8b4d4'],
  [24, '#5a64c8', '#949de6', '#cfa8dc'],
]
const DARK_KEYS: readonly Key[] = [
  [0, '#040720', '#0c1040', '#281646'],
  [4.5, '#060824', '#121444', '#2e1846'],
  [6, '#0b0d2e', '#22184a', '#5a2a4e'],
  [7.5, '#0d1736', '#1a2a50', '#3a3550'],
  [12.5, '#0f1a38', '#1a2a4c', '#26324e'],
  [16.5, '#0f1636', '#1e2448', '#3a2c48'],
  [18.5, '#0c0a2c', '#2a1648', '#5e2440'],
  [19.6, '#070a28', '#141446', '#3a1a4a'],
  [24, '#040720', '#0c1040', '#281646'],
]

const at = (keys: readonly Key[], hour: number): string[] => {
  const i = Math.max(0, keys.findIndex((key, k) => hour >= key[0] && hour < (keys[k + 1]?.[0] ?? 25)))
  const a = keys[i]!
  const b = keys[Math.min(i + 1, keys.length - 1)]!
  const t = b[0] === a[0] ? 0 : (hour - a[0]) / (b[0] - a[0])
  const eased = t * t * (3 - 2 * t)

  return [1, 2, 3].map(k => mix(a[k] as string, b[k] as string, eased))
}

// Stars over the two gutters only, never behind the column.
const STARS: readonly (readonly [number, number, number])[] = [
  [24, 30, 1.1], [70, 92, 0.8], [118, 22, 0.9], [162, 70, 1.2], [205, 38, 0.7], [250, 104, 0.9], [300, 24, 1], [340, 66, 0.8],
  [44, 150, 0.7], [132, 128, 0.9], [226, 164, 0.7], [362, 142, 0.9], [96, 210, 0.8], [312, 196, 0.7], [20, 250, 0.9],
  [1236, 34, 0.9], [1282, 88, 0.7], [1330, 26, 1.1], [1380, 118, 0.8], [1424, 50, 0.9], [1540, 30, 0.8], [1584, 84, 1.1],
  [1258, 160, 0.8], [1350, 196, 0.7], [1560, 150, 0.9], [1520, 214, 0.7], [1600, 230, 0.8], [1300, 250, 0.7],
]

const sky = (s: Live): string => {
  const time = /^\d{2}:\d{2}$/.test(s.local) ? s.local : '00:00'
  const [h, m] = hm(time)
  const hour = h + m / 60
  const [lt, lm, lh] = at(LIGHT_KEYS, hour)
  const [dt, dm, dh] = at(DARK_KEYS, hour)
  const stars = Math.max(0, Math.min(0.85, -daylight(time).sun * 2.2))
  const dots = STARS.map(([x, y, r]) => `M${x} ${y}m-${r} 0a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0`).join('')
  const body =
    '<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop class="t" offset="0"/><stop class="m" offset=".5"/><stop class="h" offset=".84"/></linearGradient></defs>' +
    '<rect x="-20" y="-20" width="1640" height="1040" fill="url(#v)"/>' +
    `<path class="s" d="${dots}" fill="#f4f2ff"/>`
  const css =
    `.t{stop-color:${lt}}.m{stop-color:${lm}}.h{stop-color:${lh}}.s{opacity:0}` +
    `@media (prefers-color-scheme:dark){.t{stop-color:${dt}}.m{stop-color:${dm}}.h{stop-color:${dh}}.s{opacity:${stars.toFixed(2)}}}`

  return layer(body, css)
}

export const ERA: Era = {
  id: 'tokyo',
  band: 'cities',
  label: 'Tokyo',
  short: 'Tokyo',
  name: 'Night Circuit',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A dense Shinjuku street at blue hour or night: a corner building hung with stacks of vertical signs in Japanese, horizontal lightboxes and a big video screen changing scenes over an LED strip showing Tokyo time, an izakaya with noren and swaying red lanterns, vending machines and parked bicycles; across the way Tokyo Tower in orange and white, floodlit, with a commuter train crossing an elevated railway before it, a konbini, a pedestrian signal, a passing taxi, utility poles and their wires, and skyscrapers with red aircraft lights under a sky that follows the hour in Tokyo',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  sky,
}
