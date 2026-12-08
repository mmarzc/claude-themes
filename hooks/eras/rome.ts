import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { type Live, hand, layer } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/rome.js'
import { THUMB } from '../scenes/rome-thumb.js'

// ------------------------------------------------------------------ palette
// Late afternoon over the rooftops: travertine, ochre stucco, terracotta. Night: the domes and
// the arcades floodlit amber under a deep blue sky.
const made = makeColors({
  label: 'Centro Storico',
  roles: {
    accent: '#b34a2c', // cinnabar, the painted walls
    danger: '#b3242a', // crimson
    success: '#5b7a3a', // laurel
    warning: '#c08a1e', // ochre
    pro: '#7a3f6e', // porphyry
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e9e1d0',
        'surface-1': '#efe8da',
        'surface-2': '#f5f0e5',
        'text-primary': '#231a12',
        'text-secondary': '#4a3d30',
        'text-muted': '#544638',
      },
    },
    roles: { accent: '#9a3a1f', danger: '#a01f24', success: '#46622a', warning: '#8a610b', pro: '#6a3260' },
    git: { added: '#46622a', removed: '#a01f24', modified: '#8a610b' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1e1714',
        'surface-1': '#261e1a',
        'surface-2': '#2e2520',
        'surface-3': '#322822',
        'text-primary': '#f3e6d2',
        'text-secondary': '#d4c3aa',
        'text-muted': '#ae9c84',
      },
    },
    git: { added: '#93b46a', removed: '#e2664f', modified: '#e0a83a' },
  },
  codeTheme: { light: 'gruvbox-light-medium', dark: 'gruvbox-dark-medium' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f4e9cf',
    'text-user-message': '#2b1d12',
    'bg-assistant-message': '#f3eee4',
    'text-assistant-message': '#211912',
  },
  dark: {
    'bg-user-message': '#e6d4ad',
    'text-user-message': '#2b1d12',
    'bg-assistant-message': '#2b221d',
    'text-assistant-message': '#f1e4cf',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a postcard with a stamp
// The card stays cream in both modes, so its ink is dark in both; every trim clears 3:1 against it.
// The stamp and the postmark sit in the fixed right column of the nine-slice, so they never stretch.
const BORDER: Hex = '#b0844a'
const STAMP: Hex = '#b5674a'
const STAMP_FACE: Hex = '#dba57c'
const POSTMARK: Hex = '#857565'

const POSTCARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['sans'],
  paddingTop: 22,
  paddingBottom: 20,
  paddingLeft: 22,
  paddingRight: 40,
  shadow: { y: 2, blur: 6, color: '#2a120838' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [20, 38, 12, 12],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        { d: frame(3, 3, 114, 58, 1, 0.8), color: BORDER },
        // the stamp, its face, and the postmark's wavy cancel lines beside it
        { d: rect(99, 6.5, 14, 11), color: STAMP },
        { d: rect(100.6, 8.1, 10.8, 7.8), color: STAMP_FACE },
        { d: rect(85, 9, 12, 0.7) + rect(85, 11.6, 12, 0.7) + rect(85, 14.2, 12, 0.7), color: POSTMARK },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a marble street plaque fixed with bronze pins
// Mid-tones that clear 3:1 against the dark ink of the light tablet and the pale ink of the dark one.
const STONE_EDGE: Hex = '#8b7b67'
const MOULDING: Hex = '#857463'
const PIN: Hex = '#a07a42'
const PIN_CORE: Hex = '#8a6634'

const PINS: readonly [number, number][] = [
  [10.5, 10.5],
  [53.5, 10.5],
  [10.5, 53.5],
  [53.5, 53.5],
]

const TABLET: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['serif'],
  paddingX: 26,
  paddingTop: 20,
  paddingBottom: 18,
  shadow: { y: 2, blur: 7, color: '#2a120840' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 3), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 3, 1.2), color: STONE_EDGE },
        { d: frame(4.5, 4.5, 55, 55, 1, 0.8), color: MOULDING },
        ...PINS.flatMap(([x, y]) => [
          { d: circle(x, y, 2.6), color: PIN },
          { d: circle(x, y, 1.1), color: PIN_CORE },
        ]),
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a bronze chip with a coin
const BRONZE: Hex = '#bf9a5c'
const COIN_RIM: Hex = '#9c7a42'

const BEADS = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6

  return circle(13.5 + Math.cos(a) * 5.6, 14 + Math.sin(a) * 5.6, 0.7)
}).join('')

const COIN_CHIP: ThemeToolRule = {
  color: '#22170c',
  fontFamily: ['serif'],
  backgroundColor: BRONZE,
  paddingLeft: 30,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#2a120847' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 14, 8, 26],
      paths: [
        { d: roundRect(0, 0, 48, 28, 14), color: BRONZE },
        { d: 'M10 1.6H38A12.6 12.6 0 0 1 44 3.2H4A12.6 12.6 0 0 1 10 1.6Z', color: '#e3c88e' },
        { d: 'M2.2 21H45.8A14 14 0 0 1 34 28H14A14 14 0 0 1 2.2 21Z', color: COIN_RIM },
        { d: circle(13.5, 14, 9.2), color: COIN_RIM },
        { d: circle(13.5, 14, 7.4), color: '#d1ad6c' },
        { d: BEADS, color: '#a8834a' },
        { d: circle(13.5, 14, 2.4), color: '#a8834a' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 1.4 },
  UserMessage: POSTCARD,
  AssistantMessage: TABLET,
  ToolUse: COIN_CHIP,
}

// ------------------------------------------------------------------ sound: a plucked lyre, a stone tap
const DORIAN = ['D3', 'E3', 'F3', 'G3', 'A3', 'C4', 'D4', 'E4', 'F4', 'A4']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'triangle', notes: ['A4', 'D5'], step: 0.13, gain: 0.2, attack: 0.003, release: 0.5 }], reverb: 0.3 },
    error: {
      layers: [
        { wave: 'triangle', notes: ['D3'], glide: -3, gain: 0.16, release: 0.5, filter: { type: 'lowpass', hz: 600 } },
        { wave: 'brown', gain: 0.2, attack: 0.002, release: 0.1, filter: { type: 'lowpass', hz: 500 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.06, release: 0.8, filter: { type: 'bandpass', hz: 700, to: 2600 } }],
      reverb: 0.3,
    },
    click: {
      layers: [
        { wave: 'brown', gain: 0.3, attack: 0.001, release: 0.04, filter: { type: 'bandpass', hz: 1800 } },
        { wave: 'triangle', notes: DORIAN, gain: 0.13, attack: 0.002, release: 0.45, filter: { type: 'lowpass', hz: 1800 } },
      ],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the palazzo clock's hands
// The clock sits in its travertine roundel between the ochre palazzo's top windows (scene coordinates, left
// side art); its hands show the time in Rome.
const CX = 68
const CY = 406

// A tapered iron hand pointing up from the centre, turned to its angle.
const baton = (angle: number, length: number, tail: number, width: number): string =>
  `<path d="M${CX - width} ${CY + tail}L${CX - width * 0.5} ${CY - length}H${CX + width * 0.5}L${CX + width} ${CY + tail}Z" transform="rotate(${angle.toFixed(1)} ${CX} ${CY})"/>`

const hands = (time: string): string => {
  const pair = baton(hand(time, 'hour'), 6.4, 2.4, 1.6) + baton(hand(time, 'minute'), 9.6, 3, 1.1)

  return (
    `<g opacity=".85" class="hs" transform="translate(1 1.4)">${pair}</g><g class="hk">${pair}</g>` +
    `<circle cx="${CX}" cy="${CY}" r="1.7" class="hk"/><circle cx="${CX - 0.5}" cy="${CY - 0.5}" r=".5" fill="#fff" opacity=".6"/>`
  )
}

const LIVE_DEFS = '<defs></defs>'

// Plain rules (no custom properties): the layer is merged into the scene and its CSS scoped to it.
const LIVE_CSS =
  '.hk{fill:#1d1915}.hs{fill:#1e0c04;opacity:.3}' +
  '@media (prefers-color-scheme:dark){.hk{fill:#14110e}.hs{opacity:.35}}' +
  '@media (max-aspect-ratio:85/100){.m{display:none}}'

const live = (s: Live): string => layer(`${LIVE_DEFS}<g class="L"><g class="m">${hands(s.local)}</g></g>`, LIVE_CSS)

export const ERA: Era = {
  id: 'rome',
  band: 'world',
  label: 'Modern Rome',
  short: 'Rome',
  name: 'Centro Storico',
  scene: SCENE,
  thumb: THUMB,
  alt: 'Rome between the Pantheon and the Colosseum: an ochre palazzo with green shutters, a clock between its top windows, a wall shrine, a bust in a niche and geraniums, swifts over its roof terrace; past its corner St Peter\'s dome far off above distant roofs, and the Pantheon on its piazza, eight Corinthian columns under the pediment, the brick drum, stepped rings and low lead dome, the fountain\'s small obelisk in front and a stone pine beside it; across the cobbled piazza the three-storey arcades and windowed attic of the Colosseum ending in its sloping brick buttress, a stone pine, a bronze horseman on an inscribed pedestal, a small red car and scooters',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
