import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1980.js'
import { THUMB } from '../scenes/e1980-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a lilac Memphis wall, a teal wainscot, hot pink and brushed silver. After dark: a deep indigo room lit by neon tubes, the sign and the mirror ball.
const made = makeColors({
  label: 'Neon Boombox 1980s',
  roles: {
    accent: '#ff4fb0', // hot magenta
    danger: '#ff5a4f', // red LED
    success: '#3ad18a', // mint
    warning: '#ffc23d', // neon yellow
    pro: '#3ee6ff', // cyan
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f0edee',
        'surface-1': '#f5f2f3',
        'surface-2': '#faf8f8',
        'text-primary': '#1c1830',
        'text-secondary': '#383150',
        'text-muted': '#4b4362',
      },
    },
    roles: { accent: '#b0217a', danger: '#c0392b', success: '#1f7f4f', warning: '#a86e00', pro: '#126f96' },
    git: { added: '#1f7f4f', removed: '#c0392b', modified: '#9a6400' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#15112b',
        'surface-1': '#1c1735',
        'surface-2': '#231d3f',
        'surface-3': '#262043',
        'text-primary': '#f2eeff',
        'text-secondary': '#cfc8ec',
        'text-muted': '#a69dcb',
      },
    },
    git: { added: '#4fdc96', removed: '#ff6b6b', modified: '#ffcb52' },
  },
  codeTheme: { light: 'catppuccin-latte', dark: 'synthwave-84' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fff7fb',
    'text-user-message': '#1c1830',
    'bg-assistant-message': '#f7f4fb',
    'text-assistant-message': '#1c1830',
  },
  dark: {
    'bg-user-message': '#ece6f7',
    'text-user-message': '#1c1830',
    'bg-assistant-message': '#1f1a3a',
    'text-assistant-message': '#f2eeff',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a cassette J-card insert
// Printed card in both modes, so its inks only have to clear 3:1 against the dark words:
// a two-colour spine stripe, the fold line beside it and a hairline edge.
const SPINE_RED: Hex = '#e04a3a'
const SPINE_AMBER: Hex = '#f0a030'
const FOLD: Hex = '#c9c2cf'
const EDGE: Hex = '#d8d2dc'

const J_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['sans'],
  paddingTop: 14,
  paddingBottom: 14,
  paddingLeft: 26,
  paddingRight: 18,
  shadow: { y: 2, blur: 6, color: '#00000030' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [12, 12, 12, 18],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        { d: 'M2 0H6V64H2A2 2 0 0 1 0 62V2A2 2 0 0 1 2 0Z', color: SPINE_RED },
        { d: rect(6, 0, 2.2, 64), color: SPINE_AMBER },
        { d: rect(13, 0, 0.8, 64), color: FOLD },
        { d: frame(0, 0, 120, 64, 2, 0.8), color: EDGE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a boombox faceplate
// Silver by day, black plastic by night (the reply's own colours), under a chrome trim strip
// with a magenta pinstripe, held by four screws. The trim and screws are a mid-tone that clears
// 3:1 against dark words on silver and light words on black.
const CHROME: Hex = '#7f7a8e'
const PINSTRIPE: Hex = '#d6339a'
const SCREWS = circle(6, 11, 1.6) + circle(90, 11, 1.6) + circle(6, 42, 1.6) + circle(90, 42, 1.6)

const FACEPLATE: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingTop: 18,
  paddingBottom: 14,
  paddingX: 20,
  shadow: { y: 2, blur: 8, color: '#00000028' },
  fill: {
    vector: {
      viewBox: [96, 48],
      slice: [16, 12, 10, 12],
      paths: [
        { d: roundRect(0, 0, 96, 48, 4), color: 'bg-assistant-message' },
        { d: 'M4 0H92A4 4 0 0 1 96 4V4.2H0V4A4 4 0 0 1 4 0Z', color: CHROME },
        { d: rect(0, 5.6, 96, 0.9), color: PINSTRIPE },
        { d: SCREWS, color: CHROME },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a black rubber transport key with a red LED
const RUBBER: Hex = '#38363f'

const KEYPAD: ThemeToolRule = {
  color: '#f1ecff',
  fontFamily: ['mono'],
  backgroundColor: RUBBER,
  paddingLeft: 24,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 2, blur: 4, color: '#00000048' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [10, 12, 10, 22],
      paths: [
        { d: roundRect(0, 0, 48, 28, 6), color: RUBBER },
        { d: 'M0 20H48V22A6 6 0 0 1 42 28H6A6 6 0 0 1 0 22Z', color: '#2b2a31' },
        { d: roundRect(6, 1.4, 36, 1.6, 0.8), color: '#4a4852' },
        { d: circle(12, 12, 4.4), color: '#1e1d22' },
        { d: circle(12, 12, 2.8), color: '#e8336f' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.4 },
  UserMessage: J_CARD,
  AssistantMessage: FACEPLATE,
  ToolUse: KEYPAD,
}

// ------------------------------------------------------------------ sound: saw blips and a gated pad, for the app's cues
const MINOR_PENTATONIC = ['A2', 'C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4', 'G4', 'A4']

const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'square', notes: ['E5', 'A5'], step: 0.1, gain: 0.12, release: 0.18, filter: { type: 'lowpass', hz: 2400 } }],
    },
    error: {
      layers: [{ wave: 'saw', notes: ['A3'], glide: -12, gain: 0.12, release: 0.5, filter: { type: 'lowpass', hz: 900 } }],
    },
    compact: {
      layers: [
        { wave: 'white', gain: 0.14, attack: 0.05, release: 0.7, filter: { type: 'bandpass', hz: 600, to: 6000 } },
        {
          wave: 'saw',
          notes: ['A4', 'E4', 'C4', 'A3'],
          step: 0.07,
          gain: 0.08,
          release: 0.2,
          filter: { type: 'lowpass', hz: 1500 },
        },
      ],
    },
    click: {
      layers: [
        { wave: 'saw', notes: MINOR_PENTATONIC, gain: 0.15, release: 0.35, filter: { type: 'lowpass', hz: 1200, to: 400 } },
      ],
      reverb: 0.3,
    },
  },
}

export const ERA: Era = {
  id: 'e1980',
  label: '1980s',
  short: '80s',
  name: 'Neon Boombox',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A roller-disco bedroom: a lilac Memphis-print wall over a teal wainscot and a checkerboard floor, with a pink and a cyan neon tube along the left wall and a violet zigzag tube on the right. On the left a framed Memphis print, a practice amp, a hot-pink electric guitar on a stand and a pair of white roller skates with teal wheels; on the right a slowly turning mirror ball throwing drifting specks of light, a vertical neon STEREO sign on a black panel, and a silver boombox with turning hubs and a stepping spectrum meter on a white record cabinet',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
}
