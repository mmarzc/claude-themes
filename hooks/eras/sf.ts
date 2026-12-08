import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/sf.js'
import { THUMB } from '../scenes/sf-thumb.js'

// ------------------------------------------------------------------ palette
// Afternoon: a clear bay sky over painted houses. Night: navy dark, the bridge floodlit, warm
// bay windows. One accent: the bridge's international orange.
const made = makeColors({
  label: 'Bay Bright',
  roles: {
    accent: '#c4502c', // international orange
    danger: '#b3262b', // cable car brake red
    success: '#4f8a5b', // park cypress
    warning: '#c58a1d', // sodium lamp
    pro: '#4f7fa8', // bay blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e4e6e8',
        'surface-1': '#eaecee',
        'surface-2': '#f0f1f3',
        'text-primary': '#12161b',
        'text-secondary': '#262c33',
        'text-muted': '#39404a',
      },
    },
    roles: { accent: '#a53d1d', danger: '#a3232a', success: '#3c6f47', warning: '#8f6410', pro: '#3a6488' },
    git: { added: '#3c6f47', removed: '#a3232a', modified: '#8f6410' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#10161e',
        'surface-1': '#151c25',
        'surface-2': '#1b232d',
        'surface-3': '#202934',
        'text-primary': '#eef0f2',
        'text-secondary': '#c9ced4',
        'text-muted': '#9ea6af',
      },
    },
    git: { added: '#86c493', removed: '#ec6f62', modified: '#e7b55a' },
  },
  codeTheme: { light: 'github-light', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#cfe3d6',
    'text-user-message': '#16201b',
    'bg-assistant-message': '#3a424c',
    'text-assistant-message': '#eef0f2',
  },
  dark: {
    'bg-user-message': '#c3d8cb',
    'text-user-message': '#16201b',
    'bg-assistant-message': '#323a43',
    'text-assistant-message': '#eef0f2',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a painted-lady clapboard card
// Mint clapboard under a white trim rule with its shadow line, a white corner board, three
// clapboard courses at the foot. Every color clears 3:1 against the card's dark words.
const TRIM: Hex = '#f8f5ee'
const TRIM_SHADOW: Hex = '#9dbaa9'
const CLAPBOARD: Hex = '#b1cbbb'
const CLAPBOARD_LIT: Hex = '#e2efe7'

const CLAPBOARD_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 16,
  paddingBottom: 18,
  paddingLeft: 24,
  paddingRight: 18,
  shadow: { y: 2, blur: 7, color: '#0000002a' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [14, 14, 16, 20],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        { d: rect(1, 1, 118, 4.2), color: TRIM },
        { d: rect(1, 5.2, 118, 1.1), color: TRIM_SHADOW },
        { d: rect(3, 6.3, 3.4, 56.4), color: TRIM },
        { d: rect(6.4, 6.3, 0.8, 56.4), color: TRIM_SHADOW },
        { d: rect(7.2, 52, 111.8, 0.9) + rect(7.2, 56.4, 111.8, 0.9) + rect(7.2, 60.8, 111.8, 0.9), color: CLAPBOARD },
        { d: rect(7.2, 52.9, 111.8, 0.5) + rect(7.2, 57.3, 111.8, 0.5) + rect(7.2, 61.7, 111.8, 0.5), color: CLAPBOARD_LIT },
        { d: frame(0, 0, 120, 64, 2, 0.6), color: TRIM_SHADOW },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a slate panel with an orange rule
// A panel the slate of the bay at dusk, a fine sheen on its top edge and a rule of the bridge's
// orange down its left side. The orange and the sheen clear 3:1 against the pale words.
const ORANGE: Hex = '#d0582f'
const SLATE_SHEEN: Hex = '#56606b'

const SLATE_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingLeft: 26,
  paddingRight: 22,
  paddingTop: 18,
  paddingBottom: 18,
  shadow: { y: 3, blur: 9, color: '#00000038' },
  fill: {
    vector: {
      viewBox: 64,
      slice: [12, 12, 12, 18],
      paths: [
        { d: roundRect(0, 0, 64, 64, 3), color: 'bg-assistant-message' },
        { d: rect(3, 0.6, 58, 0.8), color: SLATE_SHEEN },
        { d: frame(0, 0, 64, 64, 3, 0.6), color: SLATE_SHEEN },
        { d: rect(5, 7, 2.6, 50), color: ORANGE },
        { d: rect(7.6, 7, 0.6, 50), color: SLATE_SHEEN },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a maroon cable-car chip with a brass bell
const MAROON: Hex = '#7c2329'
const BELL_SHAPE =
  'M8.4 18.6C9.2 17.4 9.7 16.4 9.7 13.7C9.7 10.8 11 9.1 13 9.1C15 9.1 16.3 10.8 16.3 13.7C16.3 16.4 16.8 17.4 17.6 18.6Z'

const BELL_CHIP: ThemeToolRule = {
  color: '#f3e9d2',
  fontFamily: ['mono'],
  backgroundColor: MAROON,
  paddingLeft: 28,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 26],
      paths: [
        { d: roundRect(0, 0, 48, 28, 3), color: MAROON },
        { d: rect(3, 0.8, 42, 1), color: '#a1444a' },
        { d: 'M0 24H48V25A3 3 0 0 1 45 28H3A3 3 0 0 1 0 25Z', color: '#5a171c' },
        { d: frame(2.5, 2.5, 43, 23, 2, 0.6), color: '#a47b33' },
        { d: circle(13, 8.4, 1.1) + BELL_SHAPE, color: '#8f6a26' },
        { d: 'M10.6 17.6C11 16.4 11.1 15.2 11.1 13.6C11.1 11.6 11.8 10.4 12.6 10.1C12.1 11 11.9 12.2 11.9 13.8C11.9 15.4 11.6 16.6 11.3 17.6Z', color: '#9c7631' },
        { d: rect(8.2, 18.4, 9.6, 1), color: '#6e4e18' },
        { d: circle(13, 20.2, 1.2), color: '#6e4e18' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 1 },
  UserMessage: CLAPBOARD_CARD,
  AssistantMessage: SLATE_PANEL,
  ToolUse: BELL_CHIP,
}

// ------------------------------------------------------------------ sound: a cable car's bell, a ship's horn, the cable humming
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['C6', 'C6'], step: 0.17, gain: 0.14, release: 0.8 }], reverb: 0.3 },
    error: {
      layers: [{ wave: 'square', notes: ['A2'], gain: 0.1, attack: 0.04, release: 0.6, filter: { type: 'lowpass', hz: 420 } }],
      reverb: 0.25,
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.12, release: 0.9, filter: { type: 'bandpass', hz: 700, to: 250 } }],
    },
    click: {
      layers: [
        { wave: 'brown', gain: 0.26, attack: 0.002, release: 0.05, filter: { type: 'lowpass', hz: 1400 } },
        { wave: 'bell', notes: ['G5', 'A5', 'C6', 'D6', 'E6'], gain: 0.06, release: 0.35 },
      ],
      reverb: 0.2,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the sidewalk clock
// The scene draws everything else. This sets the hands of the jeweller's sidewalk clock on the
// park's edge to San Francisco's time; it is redrawn each minute.
const CX = 206
const CY = 868.8 // the face as the scene sets the clock down (gen_sf.py CK = .6)
const HOUR_HAND = 'M-1.9 4.5L-1.4 -8C-3.2 -9.6 -3 -12.6 0 -15.5C3 -12.6 3.2 -9.6 1.4 -8L1.9 4.5Z'
const MINUTE_HAND = 'M-1.2 5.5L-.6 -18.5L0 -21.5L.6 -18.5L1.2 5.5Z'
const HOUR_RIDGE = 'M-.25 3.5V-13.5'
const MINUTE_RIDGE = 'M-.2 4.5V-20'

const LIVE_DEFS =
  '<defs>' +
  '<linearGradient id="hb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4a4f57"/><stop offset=".35" stop-color="#2b2f35"/>' +
  '<stop offset=".5" stop-color="#15171b"/><stop offset=".8" stop-color="#22252a"/><stop offset="1" stop-color="#383c43"/></linearGradient>' +
  '<radialGradient id="hc" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff2c8"/><stop offset=".35" stop-color="#d9b46a"/>' +
  '<stop offset=".75" stop-color="#8f6a2c"/><stop offset="1" stop-color="#4f3913"/></radialGradient></defs>'

const hands = (time: string) => {
  const h = hand(time, 'hour').toFixed(1)
  const m = hand(time, 'minute').toFixed(1)
  const pair = `<path transform="rotate(${h})" d="${HOUR_HAND}"/><path transform="rotate(${m})" d="${MINUTE_HAND}"/>`
  const ridges = `<path transform="rotate(${h})" d="${HOUR_RIDGE}"/><path transform="rotate(${m})" d="${MINUTE_RIDGE}"/>`

  return (
    `<g transform="translate(${CX},${CY}) scale(.48)">` +
    `<g fill="#000" opacity=".31" transform="translate(1.2,1.8)">${pair}</g>` +
    `<g fill="url(#hb)">${pair}</g>` +
    `<g fill="none" stroke="#fff" stroke-opacity=".28" stroke-width=".4">${ridges}</g>` +
    `<circle r="2.8" fill="url(#hc)"/><circle cx="-.8" cy="-.9" r=".8" fill="#fff8e0" opacity=".85"/></g>`
  )
}

const live = (s: Live) => layer(LIVE_DEFS + `<g class="L"><g class="m">${hands(s.local)}</g></g>`)

export const ERA: Era = {
  id: 'sf',
  band: 'cities',
  label: 'San Francisco',
  short: 'SF',
  name: 'Bay Bright',
  scene: SCENE,
  thumb: THUMB,
  alt: 'San Francisco on a clear afternoon from a hilltop park: the Golden Gate Bridge tower in International Orange with its cables and deck over the bay, the Marin Headlands and a sailboat; a bed of bougainvillea, a person walking a dog and a green and gold sidewalk clock; across the street a row of painted Victorians in blue, pink, yellow and mint under the Transamerica Pyramid and a tall tapering tower with an open lattice crown, people on the lawn, a palm and a maroon and cream cable car on its rails',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
