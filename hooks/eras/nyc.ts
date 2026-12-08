import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/nyc.js'
import { THUMB } from '../scenes/nyc-thumb.js'

// ------------------------------------------------------------------ palette
// Golden hour: a blue and amber sky over the harbour, limestone and brass. Night: navy dark,
// warm windows, floodlit crowns, brass and a teal mosaic.
const made = makeColors({
  label: 'Golden Hour',
  roles: {
    accent: '#b8862b', // brass
    danger: '#c0392b', // signal red
    success: '#3f7d4e', // park green
    warning: '#c08a1a', // taxi amber
    pro: '#2a8a86', // mosaic teal
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dde6ed',
        'surface-1': '#e5ecf1',
        'surface-2': '#edf2f5',
        'text-primary': '#101822',
        'text-secondary': '#2f3b48',
        'text-muted': '#3e4956',
      },
    },
    roles: { accent: '#875f12', danger: '#a8302a', success: '#336b40', warning: '#95670b', pro: '#1d6c69' },
    git: { added: '#336b40', removed: '#a8302a', modified: '#875f12' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e1620',
        'surface-1': '#141d28',
        'surface-2': '#1a2430',
        'surface-3': '#1d2833',
        'text-primary': '#f0ebdf',
        'text-secondary': '#cfc7b6',
        'text-muted': '#a49d8e',
      },
    },
    git: { added: '#7fbf8a', removed: '#e2665a', modified: '#e0b050' },
  },
  codeTheme: { light: 'github-light', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#ece4d3',
    'text-user-message': '#1d1a14',
    'bg-assistant-message': '#1b1f27',
    'text-assistant-message': '#efe7d4',
  },
  dark: {
    'bg-user-message': '#e3d9c5',
    'text-user-message': '#1d1a14',
    'bg-assistant-message': '#171b22',
    'text-assistant-message': '#efe7d4',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the stepped Deco corner, shared by both messages
// Two nested steps and a keystone, as on a Deco lobby's brass trim; mirrored per corner.
const stepCorner = (x: number, y: number, sx: 1 | -1, sy: 1 | -1, s = 1) => {
  const r = (a: number, b: number, w: number, h: number) =>
    rect(sx > 0 ? x + a * s : x - (a + w) * s, sy > 0 ? y + b * s : y - (b + h) * s, w * s, h * s)

  return r(0, 0, 18, 1.4) + r(0, 0, 1.4, 18) + r(4.5, 4.5, 10, 1) + r(4.5, 4.5, 1, 10) + r(9, 9, 2.6, 2.6)
}

// ------------------------------------------------------------------ the person's message: a limestone card with a brass corner
// Every color clears 3:1 against the card's dark words in both modes.
const BRASS_RULE: Hex = '#b8995a'
const BRASS_DEEP: Hex = '#a5843f'
const STONE_LIGHT: Hex = '#f6f1e6'
const STONE_EDGE: Hex = '#cbbfa6'

const LIMESTONE_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 16,
  paddingBottom: 14,
  paddingLeft: 28,
  paddingRight: 20,
  shadow: { y: 2, blur: 7, color: '#0000002e' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [24, 14, 14, 24],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        { d: rect(1.5, 0.6, 117, 0.8), color: STONE_LIGHT },
        { d: rect(1.5, 62.2, 117, 1.2), color: STONE_EDGE },
        { d: frame(0, 0, 120, 64, 2, 0.6), color: STONE_EDGE },
        { d: stepCorner(5, 5, 1, 1), color: BRASS_DEEP },
        { d: rect(108, 58.6, 7.4, 1) + rect(114.4, 51.4, 1, 8.2), color: BRASS_RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a dark lacquer panel with gold Deco rules
// The gold is deep enough to clear 3:1 against the pale words in both modes.
const GOLD: Hex = '#94742f'
const GOLD_FINE: Hex = '#7d6128'
const LACQUER_SHEEN: Hex = '#2b303a'

const LACQUER_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 26,
  paddingTop: 20,
  paddingBottom: 18,
  shadow: { y: 3, blur: 9, color: '#00000040' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 20,
      paths: [
        { d: roundRect(0, 0, 64, 64, 3), color: 'bg-assistant-message' },
        { d: rect(3, 0.6, 58, 0.8), color: LACQUER_SHEEN },
        { d: frame(3, 3, 58, 58, 1.5, 0.8), color: GOLD },
        { d: frame(5.6, 5.6, 52.8, 52.8, 0.5, 0.4), color: GOLD_FINE },
        {
          d:
            stepCorner(8.5, 8.5, 1, 1, 0.5) +
            stepCorner(55.5, 8.5, -1, 1, 0.5) +
            stepCorner(8.5, 55.5, 1, -1, 0.5) +
            stepCorner(55.5, 55.5, -1, -1, 0.5),
          color: GOLD,
        },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a brass elevator plate with a lit call button
const ELEVATOR_BUTTON: ThemeToolRule = {
  color: '#21180a',
  fontFamily: ['mono'],
  backgroundColor: '#cfae68',
  paddingLeft: 28,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 26],
      paths: [
        { d: roundRect(0, 0, 48, 28, 3), color: '#cfae68' },
        { d: rect(3, 0.8, 42, 1), color: '#ead39a' },
        { d: 'M0 24H48V25A3 3 0 0 1 45 28H3A3 3 0 0 1 0 25Z', color: '#ad8e4e' },
        { d: circle(13, 14.4, 7.6), color: '#a38343' },
        { d: circle(13, 14, 7.4), color: '#c09c56' },
        { d: circle(13, 14, 6.4), color: '#e9b44c' },
        { d: circle(13, 14, 5.2), color: '#efe5cc' },
        { d: circle(11.9, 12.7, 1.5), color: '#fbf7ec' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 1 },
  UserMessage: LIMESTONE_CARD,
  AssistantMessage: LACQUER_PANEL,
  ToolUse: ELEVATOR_BUTTON,
}

// ------------------------------------------------------------------ sound: an elevator's chime, a brass button, a door sliding
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E5', 'C5'], step: 0.32, gain: 0.16, release: 0.9 }], reverb: 0.3 },
    error: {
      layers: [{ wave: 'square', notes: ['D3'], glide: -3, gain: 0.11, release: 0.4, filter: { type: 'lowpass', hz: 650 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.08, release: 0.7, filter: { type: 'bandpass', hz: 900, to: 300 } }],
    },
    click: {
      layers: [
        { wave: 'brown', gain: 0.3, attack: 0.002, release: 0.05, filter: { type: 'lowpass', hz: 1500 } },
        { wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6'], gain: 0.07, release: 0.4 },
      ],
      reverb: 0.2,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the sidewalk clock
// The scene draws everything else. This sets the hands of the cast-iron sidewalk clock on the
// promenade to New York's time; it is redrawn each minute.
const CX = 1556
const CY = 790
const HOUR_HAND = 'M-1.9 4.5L-1.3 -7C-3.7 -8.6 -3.5 -12.2 0 -16.5C3.5 -12.2 3.7 -8.6 1.3 -7L1.9 4.5Z'
const MINUTE_HAND = 'M-1.25 6L-.6 -19.5L0 -23.5L.6 -19.5L1.25 6Z'
// A thin lit ridge down each hand.
const HOUR_RIDGE = 'M-.25 3.5V-14.5'
const MINUTE_RIDGE = 'M-.2 4.5V-22'

const LIVE_DEFS =
  '<defs>' +
  '<linearGradient id="hb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4e4029"/><stop offset=".35" stop-color="#2e2618"/>' +
  '<stop offset=".5" stop-color="#16110a"/><stop offset=".8" stop-color="#231c12"/><stop offset="1" stop-color="#3a2f1f"/></linearGradient>' +
  '<radialGradient id="hc" cx=".38" cy=".32" r=".8"><stop offset="0" stop-color="#fff2c8"/><stop offset=".35" stop-color="#d9b46a"/>' +
  '<stop offset=".75" stop-color="#8f6a2c"/><stop offset="1" stop-color="#4f3913"/></radialGradient></defs>'

const hands = (time: string) => {
  const h = hand(time, 'hour').toFixed(1)
  const m = hand(time, 'minute').toFixed(1)
  const pair = `<path transform="rotate(${h})" d="${HOUR_HAND}"/><path transform="rotate(${m})" d="${MINUTE_HAND}"/>`
  const ridges = `<path transform="rotate(${h})" d="${HOUR_RIDGE}"/><path transform="rotate(${m})" d="${MINUTE_RIDGE}"/>`

  return (
    `<g transform="translate(${CX},${CY}) scale(.8)">` +
    `<g fill="#000" opacity=".32" transform="translate(1.2,1.8)">${pair}</g>` +
    `<g fill="url(#hb)">${pair}</g>` +
    `<g fill="none" stroke="#fff" stroke-opacity=".3" stroke-width=".4">${ridges}</g>` +
    `<circle r="2.9" fill="url(#hc)"/><circle cx="-.8" cy="-.9" r=".8" fill="#fff8e0" opacity=".85"/></g>`
  )
}

const live = (s: Live) => layer(LIVE_DEFS + `<g class="R"><g class="m">${hands(s.local)}</g></g>`)

export const ERA: Era = {
  id: 'nyc',
  band: 'cities',
  label: 'New York',
  short: 'NYC',
  name: 'Golden Hour',
  scene: SCENE,
  thumb: THUMB,
  alt: 'New York at golden hour from the harbour promenade: the stone tower and cables of the Brooklyn Bridge, One World Trade Center and the downtown skyline, the Statue of Liberty far out on the water and a ferry crossing; across the river Midtown with the Chrysler and Empire State buildings and slim supertalls, autumn street trees, a subway entrance, a flag, a traffic light, a sidewalk clock, a steam stack, a hot dog cart, a bench, people walking and a yellow cab',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
