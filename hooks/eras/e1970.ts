import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, roundRect, slot, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/e1970.js'
import { THUMB } from '../scenes/e1970-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: champagne brushed aluminium. After hours: smoked walnut with amber lamps.
const made = makeColors({
  label: 'Walnut Synth 1970s',
  roles: {
    accent: '#d9661f', // burnt-orange knob pointer
    danger: '#c23a2b', // REC button
    success: '#6b8f3a', // avocado green
    warning: '#d79a1c', // mustard
    pro: '#2f8a8a', // teal
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e0dacf',
        'surface-1': '#e8e3d9',
        'surface-2': '#f0ece4',
        'text-primary': '#1f1812',
        'text-secondary': '#443a2f',
        'text-muted': '#4a3f33',
      },
    },
    roles: { accent: '#bf5314', danger: '#ad2f1e', success: '#4c7126', warning: '#b97f0c', pro: '#246a6f' },
    git: { added: '#3f6b20', removed: '#a3301f', modified: '#8a5c0a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#171310',
        'surface-1': '#1f1a16',
        'surface-2': '#27211c',
        'surface-3': '#2b241f',
        'text-primary': '#f2e6d0',
        'text-secondary': '#d2c3aa',
        'text-muted': '#ab9b82',
      },
    },
    git: { added: '#8fbf5a', removed: '#e2664f', modified: '#e0a83a' },
  },
  codeTheme: { light: 'gruvbox-light-medium', dark: 'gruvbox-dark-medium' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f4ecd8',
    'text-user-message': '#2a1f14',
    'bg-assistant-message': '#ece6da',
    'text-assistant-message': '#211912',
  },
  dark: {
    'bg-user-message': '#e6d8bb',
    'text-user-message': '#2a1f14',
    'bg-assistant-message': '#26201b',
    'text-assistant-message': '#f0e4cf',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ Claude's reply: a rack panel with four screws
// Every decoration is a solid color that clears 3:1 against the row's words in
// light mode and in dark mode alike, or the app draws the row plain.
const STEEL: Hex = '#6f6a63'
const STEEL_SLOT: Hex = '#857e74'
const PANEL_EDGE: Hex = '#7d776f'

const SCREWS: readonly [number, number, number][] = [
  [8.5, 8.5, 20],
  [55.5, 8.5, 115],
  [8.5, 55.5, 70],
  [55.5, 55.5, 160],
]

const RACK_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#00000038' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 5), color: 'bg-assistant-message' },
        { d: roundRect(0, 0, 64, 64, 5) + roundRect(0.9, 0.9, 62.2, 62.2, 4.1), color: PANEL_EDGE },
        ...SCREWS.flatMap(([x, y, angle]) => [
          { d: circle(x, y, 3.4), color: STEEL },
          { d: slot(x, y, 3.4, angle), color: STEEL_SLOT },
        ]),
      ],
    },
  },
}

// ------------------------------------------------------------------ the person's message: a cassette label
const GLYPH_A = 'M8.6 20L11.4 6.4H12.6L15.4 20H13.8L13.2 17H10.8L10.2 20ZM11.1 15.5H12.9L12 10.6Z'
const GLYPH_B =
  'M9 6.5H12.2C14 6.5 14.9 7.5 14.9 9.4C14.9 10.6 14.4 11.4 13.6 11.8C14.7 12.2 15.3 13.1 15.3 14.8' +
  'C15.3 17.9 14.2 19.5 12.3 19.5H9Z' +
  'M10.6 8V11.2H12.1C12.9 11.2 13.3 10.6 13.3 9.6C13.3 8.6 12.9 8 12.1 8Z' +
  'M10.6 12.8V18H12.2C13.1 18 13.7 17 13.7 15.4C13.7 13.8 13.1 12.8 12.2 12.8Z'

const LABEL_BADGE: Hex = '#9c7a52'
const LABEL_RULE: Hex = '#b3a68e'

const cassetteLabel = (stripes: readonly [Hex, Hex, Hex, Hex], glyph: string): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingTop: 30,
  paddingBottom: 14,
  paddingX: 18,
  shadow: { y: 2, blur: 5, color: '#0000003d' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [26, 14, 12, 22],
      paths: [
        { d: roundRect(0, 0, 120, 64, 4), color: 'bg-user-message' },
        ...stripes.map((color, i) => ({ d: `M0 ${7 + 3 * i}H120V${10 + 3 * i}H0Z`, color })),
        { d: roundRect(6, 3, 12, 20, 1.5), color: LABEL_BADGE },
        { d: glyph, color: 'bg-user-message' },
        { d: 'M14 55.2H106V56.2H14Z', color: LABEL_RULE },
        { d: roundRect(0, 0, 120, 64, 4) + roundRect(0.8, 0.8, 118.4, 62.4, 3.2), color: LABEL_RULE },
      ],
    },
  },
})

const SUNSET: readonly [Hex, Hex, Hex, Hex] = ['#e2a529', '#df7426', '#cf5a35', '#b8602c']
const OCEAN: readonly [Hex, Hex, Hex, Hex] = ['#3fa7a0', '#3e93b8', '#4f8cc9', '#5b84d0']

// ------------------------------------------------------------------ a tool call: a black transport key with an amber LED
const TRANSPORT_KEY: ThemeToolRule = {
  color: '#f1e2c4',
  fontFamily: ['mono'],
  backgroundColor: '#2a2521',
  paddingLeft: 26,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000047' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [16, 8, 8, 20],
      paths: [
        { d: roundRect(0, 0, 48, 28, 5), color: '#2a2521' },
        { d: 'M0 22H48V23A5 5 0 0 1 43 28H5A5 5 0 0 1 0 23Z', color: '#141110' },
        { d: 'M5 1H43V2.2H5Z', color: '#4a433d' },
        { d: circle(11, 11, 5.6), color: '#5a3a1e' },
        { d: circle(11, 11, 2.9), color: '#a85f1a' },
        { d: circle(10.2, 10.2, 0.9), color: '#b8691c' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.2 },
  UserMessage: [cassetteLabel(SUNSET, GLYPH_A), cassetteLabel(OCEAN, GLYPH_B)],
  AssistantMessage: RACK_PANEL,
  ToolUse: TRANSPORT_KEY,
}

// ------------------------------------------------------------------ sound: the interaction cues, mechanical clunks and a tape swish
const PENTATONIC = ['A2', 'C3', 'D3', 'E3', 'G3', 'A3', 'C4', 'D4', 'E4', 'G4', 'A4', 'C5']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'triangle', notes: ['E5', 'A4'], step: 0.14, gain: 0.22, release: 0.35 }] },
    error: {
      layers: [{ wave: 'square', notes: ['E3'], glide: -5, gain: 0.13, release: 0.45, filter: { type: 'lowpass', hz: 700 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.22, attack: 0.05, release: 0.7, filter: { type: 'bandpass', hz: 500, to: 4000 } }],
    },
    click: {
      layers: [{ wave: 'saw', notes: PENTATONIC, gain: 0.18, release: 0.6, filter: { type: 'lowpass', hz: 1400, to: 500 } }],
      reverb: 0.3,
    },
  },
}

export const ERA: Era = {
  id: 'e1970',
  label: '1970s',
  short: '70s',
  name: 'Walnut Synth',
  scene: SCENE,
  alt: 'A 1970s den at sunset, with walnut panelling, wallpaper of interlocking orange and avocado circles, and a shag rug. On the left, an avocado drape frames a picture window onto a quiet street where clouds drift and now and then a car passes a parked station wagon; a spider plant sways in a macramé hanger, and under the sill a fibre-optic lamp, its fine strands lit at the tips, stands on a walnut hi-fi cabinet beside a blue-lit receiver whose VU needles drift, a cassette deck turning a tape in the bay below. On the right, a brass sunburst mirror hangs above a walnut desk holding an analogue synthesizer with walnut end cheeks, a black panel of knobs, rocker switches and sliders whose LFO lamp pulses, two wheels and a three-octave keyboard, beside a glazed avocado table lamp',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  thumb: THUMB,
}
