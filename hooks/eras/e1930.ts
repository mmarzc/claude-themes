import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { n, roundRect, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1930.js'
import { THUMB } from '../scenes/e1930-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: cream enamel, jade and chrome. After hours: deep maroon Bakelite with jade and amber glow.
const made = makeColors({
  label: 'Streamline Bakelite 1930s',
  roles: {
    accent: '#2a8a74', // jade
    danger: '#b3322b', // signal red
    success: '#5a8f2c', // leaf
    warning: '#cc8a16', // amber dial
    pro: '#4a6fa5', // steel blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ebe3ce',
        'surface-1': '#f0e9d8',
        'surface-2': '#f6f1e5',
        'text-primary': '#22150f',
        'text-secondary': '#4a3428',
        'text-muted': '#62493b',
      },
    },
    roles: { accent: '#1d6e5c', danger: '#a12a23', success: '#46731f', warning: '#94600a', pro: '#3a5a8a' },
    git: { added: '#46731f', removed: '#a12a23', modified: '#94600a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#1c110d',
        'surface-1': '#231610',
        'surface-2': '#2a1b14',
        'surface-3': '#2e1e17',
        'text-primary': '#f4e6d2',
        'text-secondary': '#d8c3a8',
        'text-muted': '#b39c82',
      },
    },
    roles: { accent: '#5fc9a8', danger: '#e86a5c', success: '#8fca5a', warning: '#f2b448', pro: '#8fb0e6' },
    git: { added: '#8fca5a', removed: '#e86a5c', modified: '#f2b448' },
  },
  codeTheme: { light: 'solarized-light', dark: 'gruvbox-dark-medium' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f6efdc',
    'text-user-message': '#24160f',
    'bg-assistant-message': '#f2ebda',
    'text-assistant-message': '#1f1510',
  },
  dark: {
    'bg-user-message': '#efe4cb',
    'text-user-message': '#24160f',
    'bg-assistant-message': '#2a1712',
    'text-assistant-message': '#f3e4cf',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// Every decoration below is a solid color that clears 3:1 against its row's
// words in light mode and in dark mode alike, or the app draws the row plain.

// A streamlined outline: one big swept corner, the rest small.
const swept = (x: number, y: number, w: number, h: number, big: number, small: number) =>
  `M${n(x + big)} ${n(y)}H${n(x + w - small)}A${small} ${small} 0 0 1 ${n(x + w)} ${n(y + small)}` +
  `V${n(y + h - small)}A${small} ${small} 0 0 1 ${n(x + w - small)} ${n(y + h)}` +
  `H${n(x + small)}A${small} ${small} 0 0 1 ${n(x)} ${n(y + h - small)}` +
  `V${n(y + big)}A${big} ${big} 0 0 1 ${n(x + big)} ${n(y)}Z`

// Three speed lines with rounded ends.
const speedLines = (x: number, y: number, w: number, gap: number, h: number) =>
  [0, 1, 2].map(i => roundRect(x, y + i * gap, w, h, h / 2)).join('')

// ------------------------------------------------------------------ the person's message: a cream enamel card with a jade rim and chrome-thin speed lines
const JADE: Hex = '#3f9a80' // 5.1:1 on the card's dark ink
const JADE_DEEP: Hex = '#2f8a72' // 4.2:1

const CW = 120
const CH = 64

const ENAMEL_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 22,
  paddingBottom: 16,
  paddingX: 20,
  shadow: { y: 1, blur: 5, color: '#2a10082e' },
  fill: {
    vector: {
      viewBox: [CW, CH],
      slice: [20, 20, 12, 20],
      paths: [
        { d: swept(0, 0, CW, CH, 12, 3), color: 'bg-user-message' },
        { d: swept(0, 0, CW, CH, 12, 3) + swept(0.8, 0.8, CW - 1.6, CH - 1.6, 11.2, 2.2), color: JADE_DEEP },
        { d: speedLines(20, 6, CW - 28, 2.8, 0.9), color: JADE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a cream or Bakelite panel with chrome speed-line trim
const CHROME: Hex = '#737a83' // 4.1:1 on cream ink, 3.5:1 on Bakelite cream text

const STREAM_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 20,
  paddingBottom: 16,
  shadow: { y: 1, blur: 4, color: '#00000029' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: swept(0, 0, 64, 64, 12, 3), color: 'bg-assistant-message' },
        { d: swept(0, 0, 64, 64, 12, 3) + swept(0.8, 0.8, 62.4, 62.4, 11.2, 2.2), color: CHROME },
        { d: speedLines(18, 5, 40, 2.8, 0.9), color: CHROME },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a maroon Bakelite key in a chrome bezel
const BUTTON: Hex = '#6a1c18'
const BUTTON_LIT: Hex = '#8a2c24'
const BUTTON_SHADE: Hex = '#4a110e'
const BUTTON_RING: Hex = '#5e646c' // 5.0:1 against the cream lettering

const PUSH_BUTTON: ThemeToolRule = {
  color: '#f6e9d0',
  fontFamily: ['mono'],
  backgroundColor: BUTTON,
  paddingX: 16,
  paddingY: 5,
  shadow: { y: 2, blur: 3, color: '#00000052' },
  fill: {
    vector: {
      viewBox: [48, 24],
      slice: 12,
      paths: [
        { d: roundRect(0, 0, 48, 24, 4), color: BUTTON_RING },
        { d: roundRect(1.4, 1.4, 45.2, 21.2, 3), color: BUTTON_SHADE },
        { d: roundRect(1.4, 1.4, 45.2, 19.2, 3), color: BUTTON },
        { d: roundRect(4, 2.8, 40, 1.6, 0.8), color: BUTTON_LIT },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 1.4 },
  UserMessage: ENAMEL_CARD,
  AssistantMessage: STREAM_PANEL,
  ToolUse: PUSH_BUTTON,
}

// ------------------------------------------------------------------ sound: the interaction cues, soft organ notes and a valve thunk
const ORGAN = ['F3', 'G3', 'A3', 'C4', 'D4', 'F4', 'G4', 'A4', 'C5', 'D5']

const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'sine', notes: ['C5', 'G4'], step: 0.18, gain: 0.2, release: 0.5, filter: { type: 'lowpass', hz: 2000 } }],
      reverb: 0.3,
    },
    error: {
      layers: [
        { wave: 'sine', notes: ['A2'], glide: -5, gain: 0.2, release: 0.5, filter: { type: 'lowpass', hz: 500 } },
        { wave: 'brown', gain: 0.2, attack: 0.002, release: 0.15, filter: { type: 'lowpass', hz: 600 } },
      ],
    },
    compact: {
      layers: [
        { wave: 'sine', notes: ['E5'], glide: -12, gain: 0.07, attack: 0.05, release: 0.8, filter: { type: 'lowpass', hz: 2000 } },
        { wave: 'pink', gain: 0.14, attack: 0.08, release: 0.6, filter: { type: 'bandpass', hz: 400, to: 2500 } },
      ],
    },
    click: {
      layers: [{ wave: 'triangle', notes: ORGAN, gain: 0.15, release: 0.8, filter: { type: 'lowpass', hz: 1500 } }],
      reverb: 0.35,
    },
  },
}

export const ERA: Era = {
  id: 'e1930',
  label: '1930s',
  short: '30s',
  name: 'Streamline Bakelite',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A Streamline Moderne room by day or by night: a tall chrome-framed window with a Venetian blind half lowered onto a harbour city of rounded towers, where a streamlined train crosses a viaduct and office lights come and go, over a blonde sideboard with books in its rounded open end, carrying a streamlined chrome cocktail shaker with an oxblood Bakelite cap and two coupes on a round chrome tray beside a black rotary telephone; across the room an ocean liner poster hangs on its cord in slanting bands of light from a blind, above a chrome desk fan turning on a bracketed shelf, and a chrome torchiere stands behind an oxblood leather club chair on a jade rug, a brandy balloon on its arm; pinstriped paper over walnut panelling with chrome speed lines and a parquet floor, between Bakelite columns',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
}
