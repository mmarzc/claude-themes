import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/hotel.js'
import { THUMB } from '../scenes/hotel-thumb.js'

// ------------------------------------------------------------------ palette
// By day: celadon silk, cream marble and mouldings, mahogany and brass. By lamplight: deep green walls.
const made = makeColors({
  label: 'Claude Themes Grand Hotel',
  roles: {
    accent: '#2f8a64', // green velvet
    danger: '#c0302f', // claret
    success: '#6a9a2a', // fan palm
    warning: '#c08a1e', // brass
    pro: '#4a78b0', // alpine lake
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e4eadf',
        'surface-1': '#ecf0e7',
        'surface-2': '#f4f6f0',
        'text-primary': '#16211b',
        'text-secondary': '#32413a',
        'text-muted': '#425149',
      },
    },
    roles: { accent: '#1e6447', danger: '#ad2a2a', success: '#4a6e14', warning: '#94650c', pro: '#335c8e' },
    git: { added: '#4a6e14', removed: '#ad2a2a', modified: '#94650c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#121d17',
        'surface-1': '#17241d',
        'surface-2': '#1c2b23',
        'surface-3': '#203028',
        'text-primary': '#e8f0e6',
        'text-secondary': '#c8d4c5',
        'text-muted': '#a1b09f',
      },
    },
    git: { added: '#9ccc6a', removed: '#ee7a72', modified: '#e5b55a' },
  },
  codeTheme: { light: 'everforest-light', dark: 'everforest-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fdf6ee',
    'text-user-message': '#1c2620',
    'bg-assistant-message': '#fbf3ea',
    'text-assistant-message': '#18221c',
  },
  dark: {
    'bg-user-message': '#eddccb',
    'text-user-message': '#1c2620',
    'bg-assistant-message': '#1c2a23',
    'text-assistant-message': '#eaf0e6',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a note on hotel stationery
// A green letterhead band with a brass hairline and lozenge, on cream paper. Every color here
// clears 3:1 against the note's dark ink, so the app keeps drawing it.
const GREEN: Hex = '#4f8a6a'
const GREEN_PALE: Hex = '#b3cdb9'
const BRASS_MID: Hex = '#a8853f'

const STATIONERY: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['serif'],
  paddingTop: 24,
  paddingBottom: 14,
  paddingX: 20,
  shadow: { y: 2, blur: 6, color: '#14261c33' },
  fill: {
    vector: {
      viewBox: [160, 64],
      slice: [16, 16, 14, 28],
      paths: [
        { d: roundRect(0, 0, 160, 64, 2), color: 'bg-user-message' },
        { d: rect(0, 0, 160, 3.2), color: GREEN },
        { d: rect(0, 5.4, 160, 0.6), color: BRASS_MID },
        { d: 'M14 2.2L17.6 5.7L14 9.2L10.4 5.7Z', color: BRASS_MID },
        { d: 'M14 4L15.7 5.7L14 7.4L12.3 5.7Z', color: GREEN_PALE },
        { d: frame(0, 0, 160, 64, 2, 0.7), color: GREEN_PALE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a typed house letter
// A brass hairline frame with small brass corner brackets; mid-tone colors so they clear 3:1
// against both the dark ink by day and the pale ink by lamplight.
const LETTER_BRASS: Hex = '#9c7a3e'
const LETTER_EDGE: Hex = '#4a8064'

const bracket = (x: number, y: number, sx: number, sy: number) =>
  `M${x} ${y}h${7 * sx}v${1.1 * sy}h${-5.9 * sx}v${5.9 * sy}h${-1.1 * sx}Z`

const HOUSE_LETTER: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['mono'],
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#0c1a1233' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 2), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 2, 0.7), color: LETTER_EDGE },
        { d: frame(4, 4, 56, 56, 0.5, 0.6), color: LETTER_BRASS },
        {
          d: bracket(6.5, 6.5, 1, 1) + bracket(57.5, 6.5, -1, 1) + bracket(6.5, 57.5, 1, -1) + bracket(57.5, 57.5, -1, -1),
          color: LETTER_BRASS,
        },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an ivory key tag with a brass grommet
const TAG_IVORY: Hex = '#f3e9d6'
const TAG_EDGE: Hex = '#cdb994'

const KEY_TAG: ThemeToolRule = {
  color: '#3a2418',
  fontFamily: ['mono'],
  backgroundColor: TAG_IVORY,
  paddingLeft: 30,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#0c1a1240' },
  fill: {
    vector: {
      viewBox: [56, 28],
      slice: [8, 8, 8, 26],
      paths: [
        { d: 'M9 0H54A2 2 0 0 1 56 2V26A2 2 0 0 1 54 28H9L0 19V9Z', color: TAG_EDGE },
        { d: 'M9.4 .8H54A1.2 1.2 0 0 1 55.2 2V26A1.2 1.2 0 0 1 54 27.2H9.4L.8 18.7V9.3Z', color: TAG_IVORY },
        { d: circle(10, 14, 4.4), color: BRASS_MID },
        { d: circle(10, 14, 2.4), color: '#dcc089' },
        { d: rect(19, 3.5, 0.6, 21), color: GREEN_PALE },
        { d: rect(20.8, 3.5, 0.6, 21), color: GREEN_PALE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 0.6 },
  UserMessage: STATIONERY,
  AssistantMessage: HOUSE_LETTER,
  ToolUse: KEY_TAG,
}

// ------------------------------------------------------------------ sound: the interaction cues, a desk bell and a harp
const HARP = ['D4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['A5', 'F#5'], step: 0.16, gain: 0.16, release: 0.6 }] },
    error: {
      layers: [{ wave: 'triangle', notes: ['D3'], glide: -2, gain: 0.14, release: 0.4, filter: { type: 'lowpass', hz: 800 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.04, release: 0.5, filter: { type: 'bandpass', hz: 1800, to: 700 } }],
    },
    click: {
      layers: [{ wave: 'triangle', notes: HARP, gain: 0.16, release: 0.7, filter: { type: 'lowpass', hz: 2600, to: 900 } }],
      reverb: 0.3,
    },
  },
}

// ------------------------------------------------------------------ live layer: the lobby clock keeps the person's time
// The clock sits in the key cabinet's head (scratchpad gen_hotel.py, CLOCK); the scene draws its
// face and sweeping second hand, and this draws the hour and minute hands, their shadow, the brass
// cap and the glass's highlight over them. Redrawn once a minute.
const CX = 186
const CY = 207
const R = 30
// The desk and cabinet stand at 70% about their foot (gen_hotel.py LMAT); the hands follow.
const CABINET = 'matrix(.7 0 0 .7 1.8 288.6)'

const LIVE_DEFS =
  '<defs>' +
  '<linearGradient id="hlN" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3c3a4e"/><stop offset=".5" stop-color="#14121c"/>' +
  '<stop offset="1" stop-color="#26232f"/></linearGradient>' +
  '<radialGradient id="hlK" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#fff6d8"/><stop offset=".3" stop-color="#e8c77e"/>' +
  '<stop offset=".7" stop-color="#9a6e2c"/><stop offset="1" stop-color="#4f330f"/></radialGradient></defs>'

// A slim spade hand pointing up from the centre, `len` long.
const spade = (len: number, w: number) =>
  `M${-w / 2} 4L${-w * 0.35} ${-len * 0.62}L${-w * 1.1} ${-len * 0.72}L0 ${-len}L${w * 1.1} ${-len * 0.72}L${w * 0.35} ${-len * 0.62}L${w / 2} 4Z`

const live = (s: Live): string => {
  const hands = [
    { d: spade(R * 0.56, 1.9), at: hand(s.clock, 'hour') },
    { d: spade(R * 0.84, 1.4), at: hand(s.clock, 'minute') },
  ]
  let o = ''
  for (const { d, at } of hands) {
    o += `<path d="${d}" fill="#000" opacity=".3" transform="translate(${CX + 1.4} ${CY + 2}) rotate(${at})"/>`
  }
  for (const { d, at } of hands) {
    o += `<path d="${d}" fill="url(#hlN)" transform="translate(${CX} ${CY}) rotate(${at})"/>`
  }
  o += `<circle cx="${CX}" cy="${CY}" r="2.6" fill="url(#hlK)"/>`
  // the glass: a soft crescent of reflected light from the upper left
  o += `<path d="M${CX - R + 3} ${CY}A${R - 3} ${R - 3} 0 0 1 ${CX + 6} ${CY - R + 3.6}A${R} ${R} 0 0 0 ${CX - R + 9} ${CY + 4}Z" fill="#fff" opacity=".16"/>`
  return layer(`${LIVE_DEFS}<g class="L"><g class="m"><g transform="${CABINET}">${o}</g></g></g>`)
}

export const ERA: Era = {
  id: 'hotel',
  band: 'cinema',
  label: 'Grand Hotel',
  short: 'Hotel',
  name: 'The Grand Lobby',
  scene: SCENE,
  alt: 'A grand hotel lobby in deep green, brass and cream marble: a mahogany key cabinet with a clock, letters and room keys behind a marble-topped front desk with a green-shaded lamp, a bell and a steaming teacup, and a brass cage lift set deep in a brass-cased opening, with a floor dial, beside a luggage cart',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
