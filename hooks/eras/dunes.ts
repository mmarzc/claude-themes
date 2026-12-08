import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hm, layer, pad, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/dunes.js'
import { THUMB } from '../scenes/dunes-thumb.js'

// ------------------------------------------------------------------ palette
// By day: pale sand under a white-hot sky, ember orange as the one accent. By night: indigo
// sky, moonlit silver dunes, ember-dark slip faces.
const made = makeColors({
  label: 'Claude Themes Desert Planet',
  roles: {
    accent: '#c8641e', // ember
    danger: '#c43a2c', // red ochre
    success: '#5a8a3e', // oasis palm
    warning: '#c99424', // brass
    pro: '#6a5cc0', // night indigo
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f5e8d8',
        'surface-1': '#f8eee2',
        'surface-2': '#fbf4ec',
        'text-primary': '#2a1a0e',
        'text-secondary': '#4a3624',
        'text-muted': '#5e4834',
      },
    },
    roles: { accent: '#a24e10', danger: '#ad2e22', success: '#3d6a28', warning: '#8a600c', pro: '#4e40a0' },
    git: { added: '#3d6a28', removed: '#ad2e22', modified: '#8a600c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#14132a',
        'surface-1': '#1a1932',
        'surface-2': '#201e3a',
        'surface-3': '#262441',
        'text-primary': '#efe8de',
        'text-secondary': '#d6cdc0',
        'text-muted': '#aaa196',
      },
    },
    git: { added: '#94c47a', removed: '#f0806e', modified: '#e6b85c' },
  },
  codeTheme: { light: 'gruvbox-light-medium', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#efdcc0',
    'text-user-message': '#2a1a0e',
    'bg-assistant-message': '#fbf4ea',
    'text-assistant-message': '#2a1a0e',
  },
  dark: {
    'bg-user-message': '#dcc3a2',
    'text-user-message': '#2a1a0e',
    'bg-assistant-message': '#1e1c36',
    'text-assistant-message': '#efe8de',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a sandstone tablet
// A dressed sandstone face with a carved groove inset from the edge, its lower lip catching the
// light, and small cut lozenges at the corners. Every color clears 3:1 against the dark ink.
const GROOVE: Hex = '#a87c50'
const LIP: Hex = '#fbf1e2'

const lozenge = (x: number, y: number, r: number) => `M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`

const TABLET: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['serif'],
  paddingTop: 16,
  paddingBottom: 16,
  paddingX: 22,
  shadow: { y: 2, blur: 6, color: '#3a200c33' },
  fill: {
    vector: {
      viewBox: [160, 64],
      slice: [14, 14, 14, 14],
      paths: [
        { d: roundRect(0, 0, 160, 64, 2.5), color: 'bg-user-message' },
        { d: frame(5.4, 5.4, 149.2, 53.2, 1, 0.5), color: LIP },
        { d: frame(4.5, 4.5, 151, 55, 1, 0.9), color: GROOVE },
        { d: lozenge(4.95, 4.95, 2.2) + lozenge(155.05, 4.95, 2.2) + lozenge(4.95, 59.05, 2.2) + lozenge(155.05, 59.05, 2.2), color: GROOVE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a parchment panel bound in brass
// Mid-tone brass and ember, so they clear 3:1 against the dark ink by day and the pale ink by night.
const BRASS: Hex = '#9c7a38'
const EMBER: Hex = '#b85a24'

const PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#1a0c0433' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 2), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 2, 0.8), color: BRASS },
        { d: rect(8, 4, 48, 0.9), color: EMBER },
        {
          d: circle(4.2, 4.2, 1.5) + circle(59.8, 4.2, 1.5) + circle(4.2, 59.8, 1.5) + circle(59.8, 59.8, 1.5),
          color: BRASS,
        },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an engraved brass tag
const TAG_BRASS: Hex = '#c9a35c'
const TAG_EDGE: Hex = '#8a6a30'
const TAG_LIGHT: Hex = '#f0dca8'

const ENGRAVED_TAG: ThemeToolRule = {
  color: '#2a1a0e',
  fontFamily: ['mono'],
  backgroundColor: TAG_BRASS,
  paddingLeft: 26,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#2a140640' },
  fill: {
    vector: {
      viewBox: [56, 28],
      slice: [8, 8, 8, 24],
      paths: [
        { d: 'M3 0H53L56 3V25L53 28H3L0 25V3Z', color: TAG_EDGE },
        { d: 'M3.4 .8H52.6L55.2 3.4V24.6L52.6 27.2H3.4L.8 24.6V3.4Z', color: TAG_BRASS },
        { d: rect(3.4, 1.4, 49.2, 0.6), color: TAG_LIGHT },
        { d: circle(10, 14, 3.6), color: TAG_EDGE },
        { d: circle(10, 14, 1.9), color: TAG_LIGHT },
        { d: rect(17, 4, 0.7, 20), color: TAG_EDGE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 0.8 },
  UserMessage: TABLET,
  AssistantMessage: PANEL,
  ToolUse: ENGRAVED_TAG,
}

// ------------------------------------------------------------------ sound: brass chimes and sand
const CHIME = ['D4', 'E4', 'A4', 'B4', 'D5', 'E5', 'A5', 'B5', 'D6']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E5', 'B5'], step: 0.18, gain: 0.14, release: 0.8 }] },
    error: {
      layers: [{ wave: 'triangle', notes: ['D3'], glide: -2, gain: 0.14, release: 0.45, filter: { type: 'lowpass', hz: 700 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.05, release: 0.6, filter: { type: 'bandpass', hz: 2600, to: 600 } }],
    },
    click: {
      layers: [{ wave: 'triangle', notes: CHIME, gain: 0.14, release: 0.6, filter: { type: 'lowpass', hz: 2400, to: 900 } }],
      reverb: 0.35,
    },
  },
}

// ------------------------------------------------------------------ live layer: the landing pad's readout
// The control post before the landing pad (scratchpad gen_dunes.py, POST and DISPLAY) carries a
// dark display at (1529, 834), 56 by 20; this lights it with the person's time in amber
// seven-segment digits, steady as a real one. It redraws once a minute and never moves.
const f1 = (v: number) => String(Number(v.toFixed(1)))

const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
}

/** One seven-segment digit's lit segments, as path data. */
const segDigit = (x: number, y: number, w: number, h: number, t: number, segs: string): string => {
  const m = h / 2
  const hs = t / 2
  const bars: Record<string, [number, number, number, boolean]> = {
    a: [x + t * 0.6, y, w - t * 1.2, true],
    g: [x + t * 0.6, y + m, w - t * 1.2, true],
    d: [x + t * 0.6, y + h, w - t * 1.2, true],
    f: [x, y + t * 0.6, m - t * 1.2, false],
    b: [x + w, y + t * 0.6, m - t * 1.2, false],
    e: [x, y + m + t * 0.6, m - t * 1.2, false],
    c: [x + w, y + m + t * 0.6, m - t * 1.2, false],
  }
  let d = ''
  for (const key of segs) {
    const [bx, by, ln, across] = bars[key]!
    const run = f1(ln - t)
    d += across
      ? `M${f1(bx)} ${f1(by)}l${f1(hs)} ${f1(-hs)}h${run}l${f1(hs)} ${f1(hs)}l${f1(-hs)} ${f1(hs)}h-${run}z`
      : `M${f1(bx)} ${f1(by)}l${f1(hs)} ${f1(hs)}v${run}l${f1(-hs)} ${f1(hs)}l${f1(-hs)} ${f1(-hs)}v-${run}z`
  }

  return d
}

// Digits 8 by 14, 1.8 thick, 3 apart, centred in the display.
const X0 = 1534.1
const Y0 = 837
const W = 8
const H = 14
const T = 1.8
const GAP = 3

const readout = (s: Live): string => {
  const [h, m] = hm(s.clock)
  const text = `${pad(h, 2)}:${pad(m, 2)}`
  let d = ''
  let x = X0
  for (const ch of text) {
    if (ch === ':') {
      d += `M${f1(x)} ${f1(Y0 + H * 0.28)}h${T}v${T}h-${T}zM${f1(x)} ${f1(Y0 + H * 0.62)}h${T}v${T}h-${T}z`
      x += T + GAP
      continue
    }
    d += segDigit(x, Y0, W, H, T, SEGMENTS[ch] ?? '')
    x += W + GAP
  }

  return `<path fill="#ffb24c" d="${d}"/>`
}

const live = (s: Live): string => layer(`<g class="R"><g class="m">${readout(s)}</g></g>`)

export const ERA: Era = {
  id: 'dunes',
  band: 'cinema',
  label: 'Desert Planet',
  short: 'Dunes',
  name: 'The Sand Sea',
  scene: SCENE,
  alt: 'A sci-fi desert world under one sun at the upper left, or a moon and stars by night: a sandstone escarpment carved into a cliff city with a domed cistern, a lattice mast and long banners on the left; on the right two wind-carved sandstone towers over a desert outpost with a wind tower, a metal dome and a radio mast, a convoy on a far dune, a six-wheeled rover beside a landing pad with a beacon and a control post; far mesas and dune ridges between',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
