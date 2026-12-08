import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1950.js'
import { THUMB } from '../scenes/e1950-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: mint tile, pink quilting, red vinyl, chrome and brass. After hours: the diner in
// deep teal and wine, lit by the jukebox and the neon sign outside.
const made = makeColors({
  label: 'Atomic Jukebox 1950s',
  roles: {
    accent: '#1a9a96', // turquoise
    danger: '#c8323a', // cherry red
    success: '#3f9a4a', // mint green
    warning: '#d0901a', // mustard
    pro: '#d0457f', // flamingo pink
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e8e1cf',
        'surface-1': '#efe9da',
        'surface-2': '#f5f1e5',
        'text-primary': '#1e1a1c',
        'text-secondary': '#3a3235',
        'text-muted': '#4f474b',
      },
    },
    roles: { accent: '#0f7a76', danger: '#a8222b', success: '#2f7a36', warning: '#8a5f08', pro: '#a8336a' },
    git: { added: '#2f7a36', removed: '#a8222b', modified: '#8a5f08' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#132b33',
        'surface-1': '#173039',
        'surface-2': '#1b353f',
        'surface-3': '#1f3a44',
        'text-primary': '#f2ece0',
        'text-secondary': '#d3d9d6',
        'text-muted': '#a8b8b8',
      },
    },
    git: { added: '#6fd08a', removed: '#ff7a8a', modified: '#f0b84a' },
  },
  codeTheme: { light: 'catppuccin-latte', dark: 'catppuccin-macchiato' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fbf6e9',
    'text-user-message': '#231c1e',
    'bg-assistant-message': '#e2efea',
    'text-assistant-message': '#1b1d1e',
  },
  dark: {
    'bg-user-message': '#f1e8d2',
    'text-user-message': '#231c1e',
    'bg-assistant-message': '#17343c',
    'text-assistant-message': '#eef3ef',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ Claude's reply: an enamel panel in a chrome frame
// Two chrome rules, the outer one shaded, the inner one catching the light, each a mid-gray
// that clears 3:1 against the dark words of light mode and the pale words of dark mode.
const CHROME_OUTER: Hex = '#6f7980'
const CHROME_INNER: Hex = '#7f8a90'

const ENAMEL_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#00000030' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 6), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 6, 1.2), color: CHROME_OUTER },
        { d: frame(2.4, 2.4, 59.2, 59.2, 4, 0.7), color: CHROME_INNER },
      ],
    },
  },
}

// ------------------------------------------------------------------ the person's message: a jukebox title strip
// A cream card with a printed band across the top and another across the bottom, as on the
// strips behind the jukebox glass. Each band clears 3:1 against the card's dark words.
const STRIP_EDGE: Hex = '#b9ae94'

const titleStrip = (top: Hex, bottom: Hex): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontWeight: 'medium',
  paddingTop: 22,
  paddingBottom: 20,
  paddingX: 20,
  shadow: { y: 1, blur: 4, color: '#00000030' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [18, 12, 15, 12],
      paths: [
        { d: roundRect(0, 0, 120, 64, 1.2), color: 'bg-user-message' },
        { d: rect(0, 4.5, 120, 4.5), color: top },
        { d: rect(0, 55, 120, 4.5), color: bottom },
        { d: frame(0, 0, 120, 64, 1.2, 0.6), color: STRIP_EDGE },
      ],
    },
  },
})

const STRIP_RED: Hex = '#c8463a'
const STRIP_BLUE: Hex = '#4a86a6'

// ------------------------------------------------------------------ a tool call: an ivory selector key
// The key in its chrome surround, its top lit and its foot in shadow, a small red selection
// lamp on the left with a highlight in the lens.
const IVORY: Hex = '#f4ead2'

const SELECTOR_KEY: ThemeToolRule = {
  color: '#2a1a14',
  fontFamily: ['sans'],
  backgroundColor: IVORY,
  paddingLeft: 28,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 30],
      slice: [14, 12, 14, 26],
      paths: [
        { d: roundRect(0, 0, 48, 30, 6), color: '#b9c1c7' },
        { d: roundRect(1.4, 1.4, 45.2, 27.2, 5), color: '#9aa4ab' },
        { d: roundRect(2.6, 2.6, 42.8, 24.8, 4), color: IVORY },
        { d: 'M6 3.8H42A3 3 0 0 1 44.6 5.6H3.4A3 3 0 0 1 6 3.8Z', color: '#fffaf0' },
        { d: 'M3.4 22.4H44.6V23.4A4 4 0 0 1 40.6 27.4H7.4A4 4 0 0 1 3.4 23.4Z', color: '#e0d3b4' },
        { d: circle(13, 15, 5.6), color: '#9aa4ab' },
        { d: circle(13, 15, 4.4), color: '#c8463a' },
        { d: circle(11.8, 13.6, 1.5), color: '#ef8f86' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', italic: true, letterSpacing: 0.6 },
  UserMessage: [titleStrip(STRIP_RED, STRIP_BLUE), titleStrip(STRIP_BLUE, STRIP_RED)],
  AssistantMessage: ENAMEL_PANEL,
  ToolUse: SELECTOR_KEY,
}

// ------------------------------------------------------------------ sound: cues only, soft vibraphone and a needle drop
const VIBES = ['F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5']

const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [
        {
          wave: 'sine',
          notes: ['C5', 'A5'],
          step: 0.16,
          gain: 0.2,
          attack: 0.006,
          release: 0.9,
          tremolo: { hz: 5.5, depth: 0.3 },
        },
      ],
      reverb: 0.3,
    },
    error: {
      layers: [
        {
          wave: 'triangle',
          notes: ['D4', 'Ab3'],
          step: 0.18,
          glide: -2,
          gain: 0.18,
          release: 0.6,
          filter: { type: 'lowpass', hz: 1200 },
        },
      ],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.18, attack: 0.08, release: 0.7, filter: { type: 'bandpass', hz: 3000, to: 500 } },
        { wave: 'brown', gain: 0.25, attack: 0.002, release: 0.12, filter: { type: 'lowpass', hz: 300 } },
      ],
      reverb: 0.25,
    },
    click: {
      layers: [
        {
          wave: 'sine',
          notes: VIBES,
          gain: 0.16,
          release: 1.1,
          tremolo: { hz: 5.5, depth: 0.3 },
          filter: { type: 'lowpass', hz: 3000 },
        },
      ],
      reverb: 0.3,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the starburst clock's hands
// The scene draws the clock and its sweep second hand; this draws the hour and minute hands at
// the person's own time: faceted dauphine hands in dark bronze, their soft shadows on the dial,
// a brass hub, and the glass over the dial. Static per redraw. The layer is merged into the
// scene with its classes renamed, so it hides its own hands in the narrowest windows, where
// the scene hides the clock.
const CX = 1440
const CY = 206
const d1 = (v: number) => Number(v.toFixed(1))

// A dauphine hand pointing up from the centre, split down its ridge into a lit and a shaded facet.
const dauphine = (len: number, half: number, tail: number) => ({
  lit: `M0 ${tail}L${-half} ${d1(-len * 0.18)}L0 ${-len}Z`,
  shade: `M0 ${tail}L${half} ${d1(-len * 0.18)}L0 ${-len}Z`,
})
const HOUR = dauphine(32, 3.6, 7)
const MINUTE = dauphine(49, 3, 9)

const hands = (time: string) => {
  const h = d1(hand(time, 'hour'))
  const m = d1(hand(time, 'minute'))
  const at = (deg: number, dx = 0, dy = 0) => `transform="translate(${CX + dx},${CY + dy}) rotate(${deg})"`
  const pair = (deg: number, shape: { lit: string; shade: string }) =>
    `<path ${at(deg)} d="${shape.lit}" fill="#5a4428"/><path ${at(deg)} d="${shape.shade}" fill="#1f160d"/>`

  return (
    `<g opacity=".29"><path ${at(h, 1.6, 2.6)} d="${HOUR.lit}${HOUR.shade}"/><path ${at(m, 2, 3.2)} d="${MINUTE.lit}${MINUTE.shade}"/></g>` +
    pair(h, HOUR) +
    pair(m, MINUTE) +
    `<circle cx="${CX}" cy="${CY}" r="4.4" fill="url(#q5k)"/><circle cx="${CX}" cy="${CY}" r="1.3" fill="#2a1d10"/>` +
    // the glass: a broad soft reflection of the window light, a bright rim at the top left
    `<path d="M${CX - 50} ${CY - 18}A54 54 0 0 1 ${CX + 14} ${CY - 54}A58 58 0 0 0 ${CX - 42} ${CY - 2}Z" fill="#fff" opacity=".18"/>` +
    `<path d="M${CX - 56} ${CY - 10}A57 57 0 0 1 ${CX - 16} ${CY - 55}" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width="1.1" stroke-linecap="round"/>`
  )
}

const LIVE_DEFS =
  '<defs>' +
  '' +
  '<radialGradient id="q5k" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#fbeec0"/><stop offset=".45" stop-color="#c9a55a"/><stop offset="1" stop-color="#6e5122"/></radialGradient>' +
  '</defs>'

const LIVE_CSS = '@media (max-aspect-ratio:85/100){.q5h{display:none}}'

const LIVE = (s: Live): string => layer(LIVE_DEFS + `<g class="R"><g class="q5h">${hands(s.clock)}</g></g>`, LIVE_CSS)

export const ERA: Era = {
  id: 'e1950',
  label: '1950s',
  short: '50s',
  name: 'Atomic Jukebox',
  scene: SCENE,
  alt: 'A 1950s roadside diner in mint tile and quilted pink with a chrome-trimmed checkerboard floor: a big window shows palms, desert mesas, a neon coffee-cup sign and a two-tone finned car in the lot; below it a fluted chrome counter with a napkin dispenser, sugar pourer, a steaming mug and a milkshake, and two red vinyl stools; across the room a brass starburst clock above a walnut-and-chrome jukebox, its record turning under the glass hood',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live: LIVE,
  thumb: THUMB,
}
