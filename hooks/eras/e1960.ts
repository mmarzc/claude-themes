import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, rect, roundRect, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1960.js'
import { THUMB } from '../scenes/e1960-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a cream paisley wall, teak and painted wood. After dark: a plum room lit by the lava lamp, the light show and a black light.
const made = makeColors({
  label: 'Light Show Lounge 1960s',
  roles: {
    accent: '#e0661c', // orange plastic
    danger: '#c8402c', // record lamp
    success: '#6f8f2e', // avocado
    warning: '#d8a31c', // mustard
    pro: '#2b8f9a', // turquoise
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#efe4cc',
        'surface-1': '#f3e9d5',
        'surface-2': '#f7f0e1',
        'text-primary': '#21180f',
        'text-secondary': '#42352a',
        'text-muted': '#56483c',
      },
    },
    roles: { accent: '#b9530f', danger: '#ad2f1e', success: '#56701c', warning: '#a8760a', pro: '#1f6f78' },
    git: { added: '#4a6a18', removed: '#a3301f', modified: '#8a5c0a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1e1423',
        'surface-1': '#26192b',
        'surface-2': '#2e2033',
        'surface-3': '#322437',
        'text-primary': '#f4e8dc',
        'text-secondary': '#dac8c6',
        'text-muted': '#b4a0ae',
      },
    },
    git: { added: '#a3c45a', removed: '#e76a4f', modified: '#e3ad3e' },
  },
  codeTheme: { light: 'rose-pine-dawn', dark: 'everforest-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f6ecd2',
    'text-user-message': '#2a1f14',
    'bg-assistant-message': '#ece4d4',
    'text-assistant-message': '#1e1812',
  },
  dark: {
    'bg-user-message': '#eadcc0',
    'text-user-message': '#2a1f14',
    'bg-assistant-message': '#2a1c26',
    'text-assistant-message': '#f3e7d3',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ Claude's reply: a panel between teak cheeks, like the record cabinet
// The teak is a mid-tone that clears 3:1 against the reply's words in both
// modes (dark words on cream by day, cream words on plum by night).
const TEAK: Hex = '#9c6a3e'

const TEAK_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 16,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#00000030' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: 'M4 0V64H3.5A3.5 3.5 0 0 1 0 60.5V3.5A3.5 3.5 0 0 1 3.5 0Z', color: TEAK },
        { d: 'M60 0H60.5A3.5 3.5 0 0 1 64 3.5V60.5A3.5 3.5 0 0 1 60.5 64H60Z', color: TEAK },
      ],
    },
  },
}

// ------------------------------------------------------------------ the person's message: a card under a band of poster stripes
const RULE: Hex = '#b9a888'
// Orange, magenta and violet, the wallpaper's inks; each clears 3:1 against the card's words.
const STRIPES: [Hex, Hex, Hex] = ['#e07a2e', '#c9508f', '#8a62b6']

const STRIPE_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 24,
  paddingBottom: 14,
  paddingX: 18,
  shadow: { y: 2, blur: 5, color: '#00000030' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [20, 12, 12, 20],
      paths: [
        { d: roundRect(0, 0, 120, 64, 3), color: 'bg-user-message' },
        { d: rect(0, 3, 120, 4), color: STRIPES[0] },
        { d: rect(0, 7, 120, 3.5), color: STRIPES[1] },
        { d: rect(0, 10.5, 120, 3.5), color: STRIPES[2] },
        { d: roundRect(0, 0, 120, 64, 3) + roundRect(0.8, 0.8, 118.4, 62.4, 2.2), color: RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an ivory tab with a short strand of beads
// Two beads hang in the top slice and one in the bottom, so a taller row only lengthens the thread.
const BEAD_TAB: ThemeToolRule = {
  color: '#2a2018',
  fontFamily: ['mono'],
  backgroundColor: '#ebe3d1',
  paddingLeft: 18,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [13, 8, 7, 14],
      paths: [
        { d: roundRect(0, 0, 48, 28, 3), color: '#ebe3d1' },
        { d: 'M0 22H48V25A3 3 0 0 1 45 28H3A3 3 0 0 1 0 25Z', color: '#c7bca6' },
        { d: rect(3, 1, 42, 1.2), color: '#faf6ec' },
        { d: rect(6.6, 2, 0.8, 22), color: '#8a6a48' },
        { d: circle(7, 5.5, 2.3), color: '#e07a2e' },
        { d: circle(7, 10.6, 2.3), color: '#c9508f' },
        { d: circle(7, 23.6, 2.3), color: '#2aa6b0' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.8 },
  UserMessage: STRIPE_CARD,
  AssistantMessage: TEAK_PANEL,
  ToolUse: BEAD_TAB,
}

// ------------------------------------------------------------------ sound: a vibraphone, a soft organ, a sweep of noise
const VIBES = ['F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5']

const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [
        { wave: 'sine', notes: ['C5', 'F5'], step: 0.16, gain: 0.22, attack: 0.01, release: 0.9, tremolo: { hz: 5, depth: 0.3 } },
      ],
      reverb: 0.35,
    },
    error: {
      layers: [
        { wave: 'square', notes: ['D3', 'Ab2'], step: 0.18, gain: 0.12, release: 0.5, filter: { type: 'lowpass', hz: 600 } },
      ],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.2, attack: 0.08, release: 0.9, filter: { type: 'bandpass', hz: 400, to: 5000 } },
        { wave: 'triangle', notes: ['C3'], glide: 24, gain: 0.07, attack: 0.05, release: 0.8, filter: { type: 'lowpass', hz: 1500 } },
      ],
    },
    click: {
      layers: [{ wave: 'sine', notes: VIBES, gain: 0.2, release: 1, tremolo: { hz: 5, depth: 0.3 } }],
      reverb: 0.3,
    },
  },
}

export const ERA: Era = {
  id: 'e1960',
  label: '1960s',
  short: '60s',
  name: 'Light Show Lounge',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A late-sixties living room papered in orange and violet paisley: on one side a beaded curtain sways in a doorway beside a window onto a street of pastel bungalows, a fringed lampshade hangs from the ceiling, and a lava lamp plugged into the wall and smouldering incense stand on a low teak table above a tie-dye floor cushion; on the other a liquid light show of slowly drifting oils glows on a pull-down screen beside a black-light peace poster, a tambourine and a cactus sit on a shelf, a record turns on a teak cabinet beside flowers in a green bottle, with two record sleeves and an acoustic folk guitar on its stand',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
}
