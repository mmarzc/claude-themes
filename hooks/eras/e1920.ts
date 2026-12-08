import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { frame, roundRect, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1920.js'
import { THUMB } from '../scenes/e1920-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: ivory and champagne with gold leaf. After hours: black lacquer, gold and amber.
const made = makeColors({
  label: 'Gramophone Deco 1920s',
  roles: {
    accent: '#c9a04a', // gold leaf
    danger: '#b5352b', // lacquer red
    success: '#3f8a5a', // emerald inlay
    warning: '#d49a26', // amber dial
    pro: '#7a4a86', // amethyst
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ede5d3',
        'surface-1': '#f2ebdc',
        'surface-2': '#f7f2e7',
        'text-primary': '#1f1810',
        'text-secondary': '#463a2a',
        'text-muted': '#5e503c',
      },
    },
    roles: { accent: '#8c6216', danger: '#a32d22', success: '#2f6e45', warning: '#9a6a0c', pro: '#653a72' },
    git: { added: '#2f6e45', removed: '#a32d22', modified: '#8c6216' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#13110d',
        'surface-1': '#1a1712',
        'surface-2': '#211d17',
        'surface-3': '#25201a',
        'text-primary': '#f3e8d0',
        'text-secondary': '#d5c5a5',
        'text-muted': '#ad9d7f',
      },
    },
    roles: { accent: '#e0b65e', danger: '#e2675a', success: '#6fbf86', warning: '#f0b545', pro: '#b88ac4' },
    git: { added: '#6fbf86', removed: '#e2675a', modified: '#e0b65e' },
  },
  codeTheme: { light: 'solarized-light', dark: 'monokai' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#faf3e2',
    'text-user-message': '#2a1f12',
    'bg-assistant-message': '#f5efe1',
    'text-assistant-message': '#1f1810',
  },
  dark: {
    'bg-user-message': '#efe3c6',
    'text-user-message': '#2a1f12',
    'bg-assistant-message': '#1d1913',
    'text-assistant-message': '#f1e5cb',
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

// ------------------------------------------------------------------ the person's message: an engraved ivory card with a double gilt rule
const TICKET_GOLD: Hex = '#c49a45' // 6.2:1 on the card's dark ink
const TICKET_RULE: Hex = '#a0782e' // 4.0:1

const TW = 120
const TH = 64

// A small stepped Deco notch cut into each corner of the inner rule.
const notch = (x: number, y: number, sx: number, sy: number) =>
  `M${x} ${y}h${4 * sx}v${0.6 * sy}h${-3.4 * sx}v${3.4 * sy}h${-0.6 * sx}Z`

const CALLING_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['serif'],
  paddingY: 16,
  paddingX: 22,
  shadow: { y: 1, blur: 5, color: '#3a2a102e' },
  fill: {
    vector: {
      viewBox: [TW, TH],
      slice: 14,
      paths: [
        { d: roundRect(0, 0, TW, TH, 2), color: 'bg-user-message' },
        { d: frame(0, 0, TW, TH, 2, 0.8), color: TICKET_GOLD },
        { d: frame(5, 5, TW - 10, TH - 10, 0.5, 0.5), color: TICKET_RULE },
        { d: notch(7, 7, 1, 1) + notch(TW - 7, 7, -1, 1) + notch(TW - 7, TH - 7, -1, -1) + notch(7, TH - 7, 1, -1), color: TICKET_RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: an ivory or lacquer card with a gilt rule
const GILT: Hex = '#9a7633' // 4.2:1 on ivory ink, 3.4:1 on lacquer ivory text

const step = (x: number, y: number, sx: number, sy: number) =>
  `M${x} ${y}h${7 * sx}v${1.1 * sy}h${-5.9 * sx}v${5.9 * sy}h${-1.1 * sx}Z` +
  `M${x + 2.6 * sx} ${y + 2.6 * sy}h${2.4 * sx}v${2.4 * sy}h${-2.4 * sx}Z`

const GILT_CARD: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 1, blur: 4, color: '#00000029' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 2), color: 'bg-assistant-message' },
        { d: frame(4, 4, 56, 56, 0.5, 0.5), color: GILT },
        { d: step(6, 6, 1, 1) + step(58, 6, -1, 1) + step(58, 58, -1, -1) + step(6, 58, 1, -1), color: GILT },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a small gold-on-black deco plaque
const PLAQUE: Hex = '#16120d'
const PLAQUE_EDGE: Hex = '#6e5320' // 4.4:1 against the gold lettering

const DECO_PLAQUE: ThemeToolRule = {
  color: '#e8c870',
  fontFamily: ['mono'],
  backgroundColor: PLAQUE,
  paddingLeft: 20,
  paddingRight: 18,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000047' },
  fill: {
    vector: {
      viewBox: [48, 24],
      slice: [8, 12, 8, 12],
      paths: [
        { d: roundRect(0, 0, 48, 24, 2), color: PLAQUE },
        { d: frame(1.5, 1.5, 45, 21, 1.2, 0.8), color: PLAQUE_EDGE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Text: { fontFamily: ['serif'] },
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 0.6 },
  UserMessage: CALLING_CARD,
  AssistantMessage: GILT_CARD,
  ToolUse: DECO_PLAQUE,
}

// ------------------------------------------------------------------ sound: the interaction cues, a muffled parlour piano and a shellac tick
const PARLOUR = ['C4', 'D4', 'E4', 'G4', 'A4', 'C5', 'D5', 'E5', 'G5', 'A5']

const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'triangle', notes: ['G4', 'C5'], step: 0.16, gain: 0.2, release: 0.5, filter: { type: 'lowpass', hz: 1800 } }],
      reverb: 0.25,
    },
    error: {
      layers: [
        { wave: 'crackle', gain: 0.18, attack: 0.002, release: 0.12, filter: { type: 'bandpass', hz: 1500 } },
        { wave: 'triangle', notes: ['D3'], glide: -4, gain: 0.14, release: 0.45, filter: { type: 'lowpass', hz: 700 } },
      ],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.16, attack: 0.06, release: 0.6, filter: { type: 'bandpass', hz: 600, to: 3000 } },
        { wave: 'crackle', gain: 0.12, attack: 0.01, release: 0.5, filter: { type: 'highpass', hz: 1500 } },
      ],
    },
    click: {
      layers: [{ wave: 'triangle', notes: PARLOUR, gain: 0.16, release: 0.7, filter: { type: 'lowpass', hz: 1600 } }],
      reverb: 0.3,
    },
  },
}

export const ERA: Era = {
  id: 'e1920',
  label: '1920s',
  short: '20s',
  name: 'Gramophone Deco',
  scene: SCENE,
  thumb: THUMB,
  alt: 'An Art Deco salon at dusk, or by night: garnet velvet drapes on gilt rings at a stepped window onto a city of setback towers where searchlights sweep and an airship drifts past, over a mahogany console with a fan-shaded lamp and a black-glazed vase painted with a gilt fan, a cocktail shaker and coupes on a silver tray on its lower shelf; across the room a stepped gilt mirror on fan-patterned paper above a cabinet carrying a gramophone with a brass horn turning a 78 and a beaded evening bag, beside a hat stand with a cloche hat and a string of pearls, between fluted pilasters over sycamore panelling and gilt friezes',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
}
