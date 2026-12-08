import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, slot, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1940.js'
import { THUMB } from '../scenes/e1940-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: sage wallpaper, cream paint, walnut and oak. After hours: the study
// deep teal, lit by the street lamp, the radio dial and the green desk lamp.
const made = makeColors({
  label: 'Valve Wireless 1940s',
  roles: {
    accent: '#c8641e', // filament orange
    danger: '#b3352a', // signal red
    success: '#5d8a2e', // phosphor green
    warning: '#c08f1a', // dial amber
    pro: '#3f6491', // insignia blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#d8d3bc',
        'surface-1': '#dfdac5',
        'surface-2': '#e7e3d1',
        'text-primary': '#1b1c12',
        'text-secondary': '#323325',
        'text-muted': '#424336',
      },
    },
    roles: { accent: '#974a0e', danger: '#982a20', success: '#3d6219', warning: '#86600a', pro: '#2a4b7a' },
    git: { added: '#3e6a1c', removed: '#a12d22', modified: '#8a5f0a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#131b1b',
        'surface-1': '#192222',
        'surface-2': '#1f2929',
        'surface-3': '#232e2e',
        'text-primary': '#f3eed9',
        'text-secondary': '#d6d0b6',
        'text-muted': '#bbb59b',
      },
    },
    git: { added: '#93c060', removed: '#e2664f', modified: '#e0a83a' },
  },
  codeTheme: { light: 'everforest-light', dark: 'everforest-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f4efe0',
    'text-user-message': '#241c0f',
    'bg-assistant-message': '#cdc9ab',
    'text-assistant-message': '#1a1b10',
  },
  dark: {
    'bg-user-message': '#e6dcc0',
    'text-user-message': '#241c0f',
    'bg-assistant-message': '#1f2c2c',
    'text-assistant-message': '#ece6cb',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ Claude's reply: a wrinkle-finish rack panel
// A thin bevelled rule and four rack screws. Every raw color is a mid-tone that clears 3:1
// against the dark words of light mode and the pale words of dark mode.
const PANEL_EDGE: Hex = '#7a7a55'
const PANEL_BEVEL: Hex = '#83825a'
const SCREW_HEAD: Hex = '#7d7a5a'
const SCREW_SLOT: Hex = '#6e6a4c'

const SCREWS: readonly [number, number][] = [
  [8, 8],
  [56, 8],
  [8, 56],
  [56, 56],
]

const RACK_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['serif'],
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  radius: 3,
  shadow: { y: 2, blur: 6, color: '#0000003a' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 3), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 3, 1), color: PANEL_EDGE },
        { d: frame(2.6, 2.6, 58.8, 58.8, 1.6, 0.6), color: PANEL_BEVEL },
        ...SCREWS.flatMap(([x, y]) => [
          { d: circle(x, y, 2.3), color: SCREW_HEAD },
          { d: slot(x, y, 2.3, 30), color: SCREW_SLOT },
        ]),
      ],
    },
  },
}

// ------------------------------------------------------------------ the person's message: a printed message form
// Two forms in turn: a signal blank ruled in blue-grey like the page printer's paper, and a
// telegraph blank with its buff heading strip. Rules and frames only: no placeholder print.
const PAPER_RULE: Hex = '#b3a68e'
const FORM_BLUE: Hex = '#8fa0ad'
const FORM_RED: Hex = '#c76a5c'
const BUFF: Hex = '#e3cf98'

const paper = (paths: { d: string; color: Hex }[]): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingTop: 24,
  paddingBottom: 14,
  paddingX: 20,
  radius: 2,
  shadow: { y: 2, blur: 5, color: '#00000038' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [22, 14, 12, 14],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        ...paths,
        { d: frame(0, 0, 120, 64, 2, 0.8), color: PAPER_RULE },
      ],
    },
  },
})

const SIGNAL_FORM = paper([
  { d: rect(4, 12, 112, 0.6) + rect(4, 14, 112, 0.6), color: FORM_BLUE },
  { d: rect(9.5, 4, 0.6, 60), color: FORM_RED },
])

const TELEGRAM = paper([
  { d: rect(0.8, 0.8, 118.4, 10.4), color: BUFF },
  { d: rect(0, 11.2, 120, 0.7), color: PAPER_RULE },
  { d: frame(104, 3, 12, 6, 0.6, 0.7), color: FORM_RED },
])

// ------------------------------------------------------------------ a tool call: an engraved Bakelite nameplate
const BAKELITE: Hex = '#2c2721'

const NAMEPLATE: ThemeToolRule = {
  color: '#efe7cf',
  fontFamily: ['mono'],
  backgroundColor: BAKELITE,
  paddingLeft: 22,
  paddingRight: 12,
  paddingY: 5,
  radius: 3,
  shadow: { y: 1, blur: 3, color: '#00000047' },
  fill: {
    vector: {
      viewBox: [48, 24],
      slice: [8, 8, 8, 18],
      paths: [
        { d: roundRect(0, 0, 48, 24, 3), color: BAKELITE },
        { d: frame(0, 0, 48, 24, 3, 0.8), color: '#5a5548' },
        { d: circle(9, 12, 3), color: '#6f757a' },
        { d: slot(9, 12, 3, 30), color: BAKELITE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.4 },
  UserMessage: [SIGNAL_FORM, TELEGRAM],
  AssistantMessage: RACK_PANEL,
  ToolUse: NAMEPLATE,
}

// ------------------------------------------------------------------ sound: cues only, a telegraph key and a valve thump
const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [
        {
          wave: 'square',
          notes: ['E5', 0, 'E5', 'E5', 'E5'],
          step: 0.07,
          gain: 0.11,
          attack: 0.004,
          release: 0.06,
          filter: { type: 'lowpass', hz: 1600 },
        },
      ],
    },
    error: {
      layers: [
        { wave: 'saw', notes: ['E2'], glide: -4, gain: 0.14, release: 0.5, filter: { type: 'lowpass', hz: 500 } },
        { wave: 'brown', gain: 0.25, attack: 0.002, release: 0.12, filter: { type: 'lowpass', hz: 400 } },
      ],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.2, attack: 0.05, release: 0.8, filter: { type: 'bandpass', hz: 600, to: 3200 } },
        { wave: 'sine', notes: [900], glide: -12, gain: 0.05, attack: 0.05, release: 0.6 },
      ],
      reverb: 0.25,
    },
    click: {
      layers: [
        { wave: 'brown', gain: 0.35, attack: 0.002, release: 0.05, filter: { type: 'lowpass', hz: 1200 } },
        {
          wave: 'sine',
          notes: ['G3', 'A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5'],
          gain: 0.14,
          release: 0.35,
          filter: { type: 'lowpass', hz: 1200 },
        },
      ],
      reverb: 0.2,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the radio-room clock's hands
// The scene draws the clock on the wall above the desk and its sweeping second hand; this
// draws the hour and minute
// hands at the person's own time, their soft shadows on the dial, and the glass over it all.
// Static per redraw. In the dark the hands' luminous inlay glows faintly green.
const CX = 1320
const CY = 232
const d1 = (v: number) => Number(v.toFixed(1))

// A spade hand pointing up from the centre: tail, waist, spade, tip.
const SPADE = 'M-2.2 12L-1.6 -22C-6.4 -25 -6 -33 0 -40C6 -33 6.4 -25 1.6 -22L2.2 12Z'
const SPADE_LUME = 'M-.7 -24C-3.4 -26 -3.2 -31 0 -35C3.2 -31 3.4 -26 .7 -24Z'
// A long tapered lance for the minutes.
const LANCE = 'M-2 13L-1.3 -50L0 -62L1.3 -50L2 13Z'
const LANCE_LUME = 'M-.55 -22H.55V-54H-.55Z'

const hands = (time: string) => {
  const h = d1(hand(time, 'hour'))
  const m = d1(hand(time, 'minute'))
  const at = (deg: number, dx = 0, dy = 0) => `transform="translate(${CX + dx},${CY + dy}) rotate(${deg})"`

  return (
    `<g opacity=".29"><path ${at(h, 1.6, 2.6)} d="${SPADE}"/><path ${at(m, 2, 3.2)} d="${LANCE}"/></g>` +
    `<path ${at(h)} d="${SPADE}" fill="#16130e"/><path ${at(h)} d="${SPADE_LUME}" class="q4l"/>` +
    `<path ${at(m)} d="${LANCE}" fill="#16130e"/><path ${at(m)} d="${LANCE_LUME}" class="q4l"/>` +
    `<circle cx="${CX}" cy="${CY}" r="4.6" fill="url(#q4k)"/>` +
    // the glass: a broad soft reflection of the window light, a bright rim at the top left
    `<path d="M${CX - 62} ${CY - 22}A66 66 0 0 1 ${CX + 18} ${CY - 66}A72 72 0 0 0 ${CX - 52} ${CY - 2}Z" fill="#fff" opacity=".16"/>` +
    `<path d="M${CX - 70} ${CY - 12}A72 72 0 0 1 ${CX - 20} ${CY - 70}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2" stroke-linecap="round"/>`
  )
}

const LIVE_DEFS =
  '<defs>' +
  '' +
  '<radialGradient id="q4k" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#9aa0a5"/><stop offset=".45" stop-color="#3a3d40"/><stop offset="1" stop-color="#101113"/></radialGradient>' +
  '</defs>'

// The layer is merged into the scene with its classes renamed, so it hides its own hands in the
// narrowest windows, where the scene hides the clock.
const LIVE_CSS =
  '.q4l{fill:#e8e2c8}@media (prefers-color-scheme:dark){.q4l{fill:#bfe8a0}}@media (max-aspect-ratio:85/100){.q4h{display:none}}'

const LIVE = (s: Live): string => layer(LIVE_DEFS + `<g class="R"><g class="q4h">${hands(s.clock)}</g></g>`, LIVE_CSS)

export const ERA: Era = {
  id: 'e1940',
  label: '1940s',
  short: '40s',
  name: 'Valve Wireless',
  scene: SCENE,
  alt: 'A 1940s study papered in sage rose-sprig paper above cream panelling: a sash window with a Venetian blind looks onto a brick terrace, a corner shop and a gas lamp as a rounded sedan passes; before it a walnut console radio with a lit dial and a pair of Bakelite headphones on top; across the room a wall clock, a trench coat and fedora on a brass hook, and an oak desk with a black typewriter, a green-shaded lamp, a Morse key and a pen',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live: LIVE,
  thumb: THUMB,
}
