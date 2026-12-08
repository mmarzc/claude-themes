import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { frame, rect, roundRect, type Hex } from '../kit.js'
import { type Live, hand, layer } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/departures.js'
import { THUMB } from '../scenes/departures-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a 1962 terminal of white concrete shells, chili-red lounge seating, warm wood and
// sky-blue glass. Night: the same hall lit warm, the apron dark beyond the angled windows.
const made = makeColors({
  label: 'Departures',
  roles: {
    accent: '#c8322b', // lounge chili red
    danger: '#c8402f', // cancelled
    success: '#4d8a3e', // departed on time
    warning: '#d69a1d', // boarding
    pro: '#3a6ea5', // information blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e9e3d8',
        'surface-1': '#efeae1',
        'surface-2': '#f5f2ec',
        'text-primary': '#1c1813',
        'text-secondary': '#382f26',
        'text-muted': '#4a4238',
      },
    },
    roles: { accent: '#b02a22', danger: '#a5301f', success: '#3b6b29', warning: '#9a6a07', pro: '#2d5a8c' },
    git: { added: '#3b6b29', removed: '#ad3222', modified: '#8a5c0a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#17140f',
        'surface-1': '#1f1b16',
        'surface-2': '#27221c',
        'surface-3': '#2b261f',
        'text-primary': '#f3ece0',
        'text-secondary': '#d3c9b8',
        'text-muted': '#ad9f8a',
      },
    },
    git: { added: '#8fbf5a', removed: '#e8664f', modified: '#e5a83a' },
  },
  codeTheme: { light: 'solarized-light', dark: 'gruvbox-dark-medium' },
})

// The person's boarding pass and Claude's information panel read the same in both modes.
const PASS: Hex = '#fbf7ee'
const PASS_INK: Hex = '#1f1a14'
const PANEL: Hex = '#25221e'
const PANEL_INK: Hex = '#f2eee6'

const MESSAGE_INPUTS = {
  'bg-user-message': PASS,
  'text-user-message': PASS_INK,
  'bg-assistant-message': PANEL,
  'text-assistant-message': PANEL_INK,
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS },
  },
}

// ------------------------------------------------------------------ the person's message: a boarding pass
// A cream card with notches at the perforation, an amber band, a tinted stub with a small
// aircraft and a barcode. Tiled, so the perforation stays a dotted line at any height.
// Every color clears 3:1 against the dark ink.
const BAND: Hex = '#d2402f'
const STUB: Hex = '#f1e7d2'
const PERF: Hex = '#a99f8f'
const BARCODE: Hex = '#8f8678'

const CARD =
  'M4 0H89A3 3 0 0 0 95 0H124A4 4 0 0 1 128 4V60A4 4 0 0 1 124 64H91A3 3 0 0 0 85 64H4A4 4 0 0 1 0 60V4A4 4 0 0 1 4 0Z'
const PERFORATION = Array.from({ length: 8 }, (_, i) => roundRect(91, 8 + i * 7, 2, 2, 1)).join('')
const AIRCRAFT =
  'M117 13C117 12.4 116.3 12.2 115 12.2H111L107.5 7H105.7L107.9 12.2H104.4L102.9 10.2H101.8L102.6 12.6V13.4L101.8 15.8H102.9L104.4 13.8H107.9L105.7 19H107.5L111 13.8H115C116.3 13.8 117 13.6 117 13Z'
const BARS = [0, 1.6, 2.6, 4.6, 5.6, 7.2, 9.6, 10.6, 12.4, 14.4, 15.4, 17.6, 19.2, 20.2]
  .map((x, i) => rect(99 + x, 51, i % 3 === 0 ? 1.1 : 0.6, 8))
  .join('')

const BOARDING_PASS: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingTop: 24,
  paddingBottom: 16,
  paddingLeft: 18,
  paddingRight: 46,
  shadow: { y: 2, blur: 6, color: '#00000033' },
  fill: {
    vector: {
      viewBox: [128, 64],
      slice: [20, 40, 16, 40],
      repeat: true,
      paths: [
        { d: CARD, color: 'bg-user-message' },
        { d: 'M95 0H124A4 4 0 0 1 128 4V60A4 4 0 0 1 124 64H95Z', color: STUB },
        { d: 'M4 0H89A3 3 0 0 0 95 0H124A4 4 0 0 1 128 4V7H0V4A4 4 0 0 1 4 0Z', color: BAND },
        { d: PERFORATION, color: PERF },
        { d: AIRCRAFT, color: BAND },
        { d: BARS, color: BARCODE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a dark information panel
// Charcoal with an aluminium edge and an amber header rule, like the hall's signs.
const PANEL_EDGE: Hex = '#57524b'
const PANEL_RULE: Hex = '#c8382b'

const INFO_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 22,
  paddingTop: 20,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#00000038' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 14,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 4, 1.2), color: PANEL_EDGE },
        { d: 'M4 0H60A4 4 0 0 1 64 4V4.5H0V4A4 4 0 0 1 4 0Z', color: PANEL_RULE },
        { d: rect(6, 9, 6, 1.6), color: PANEL_RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: one split flap
const FLAP_TOP: Hex = '#2e2c29'
const FLAP_BOTTOM: Hex = '#242220'

const FLAP_TILE: ThemeToolRule = {
  color: PANEL_INK,
  fontFamily: ['mono'],
  backgroundColor: FLAP_TOP,
  paddingX: 12,
  paddingY: 4,
  shadow: { y: 1, blur: 3, color: '#00000047' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [13, 10, 13, 10],
      paths: [
        { d: roundRect(0, 0, 48, 28, 3), color: FLAP_TOP },
        { d: 'M0 14H48V25A3 3 0 0 1 45 28H3A3 3 0 0 1 0 25Z', color: FLAP_BOTTOM },
        { d: rect(3, 0.8, 42, 0.8), color: '#45413c' },
        { d: rect(0, 13.5, 48, 1), color: '#0c0b0a' },
        { d: rect(0.8, 12.2, 2, 3.6) + rect(45.2, 12.2, 2, 3.6), color: '#5a554e' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.6 },
  UserMessage: BOARDING_PASS,
  AssistantMessage: INFO_PANEL,
  ToolUse: FLAP_TILE,
}

// ------------------------------------------------------------------ sound: soft terminal cues
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['A5', 'F5'], step: 0.2, gain: 0.16, release: 0.7 }], reverb: 0.3 },
    error: {
      layers: [{ wave: 'triangle', notes: ['D3'], gain: 0.14, release: 0.4, filter: { type: 'lowpass', hz: 600 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.03, release: 0.5, filter: { type: 'bandpass', hz: 1800, to: 900 } }],
    },
    click: {
      layers: [
        { wave: 'white', gain: 0.2, attack: 0.002, release: 0.03, filter: { type: 'highpass', hz: 1800 } },
        { wave: 'sine', notes: [1900], gain: 0.06, attack: 0.002, release: 0.04 },
      ],
    },
  },
}

// ------------------------------------------------------------------ the live layer: the terminal clock's hands
// The clock in the board's white housing (gen_departures.py: CLOCK); its second hand sweeps in the
// scene. The airport is not a real place, so it keeps the person's own time.
const CLOCK = { x: 1403, y: 232 }

const pointer = (angle: number, path: string) =>
  `<g transform="translate(${CLOCK.x},${CLOCK.y}) rotate(${angle})"><path d="${path}" fill="#16181a"/></g>`

const live = (s: Live): string => {
  const hands =
    pointer(hand(s.clock, 'hour'), 'M-2.4 7L-1.8 -22H1.8L2.4 7Z') +
    pointer(hand(s.clock, 'minute'), 'M-1.7 9L-1.2 -33H1.2L1.7 9Z') +
    `<circle cx="${CLOCK.x}" cy="${CLOCK.y}" r="3.6" fill="#16181a"/><circle cx="${CLOCK.x}" cy="${CLOCK.y}" r="1.5" fill="#d23a2c"/>`

  return layer(`<g class="R">${hands}</g>`)
}

export const ERA: Era = {
  id: 'departures',
  band: 'studio',
  label: 'Airport',
  short: 'Gate',
  name: 'Departures',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A 1960s jet-age terminal of sweeping white concrete shells: a huge angled window onto a parked twin-engine jetliner with jets taxiing and climbing, a sunken lounge with a chili-red banquette and tulip chairs; across the hall a white housing with a clock and a split-flap departures board over travel posters and a check-in counter with a luggage scale and cases, on a penny-tile floor',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
