import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, roundRect, type Hex } from '../kit.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/wilds.js'
import { THUMB } from '../scenes/wilds-thumb.js'

// ------------------------------------------------------------------ palette
// Day: clear sky blue over fresh jungle green. Night: deep blue with teal, cyan and violet light.
const made = makeColors({
  label: 'Luminous Wilds',
  roles: {
    accent: '#2fc4b4', // bioluminescent teal
    danger: '#e0645c', // a warning bloom
    success: '#5cc77f', // new growth
    warning: '#e0ac48', // pollen gold
    pro: '#9a80ec', // violet fungus light
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dff0e7',
        'surface-1': '#e6f4ec',
        'surface-2': '#edf8f1',
        'text-primary': '#0e2420',
        'text-secondary': '#2b4741',
        'text-muted': '#3d5b54',
      },
    },
    roles: { accent: '#0f766c', danger: '#ab3730', success: '#2b7341', warning: '#8f630a', pro: '#5f45ad' },
    git: { added: '#2b7341', removed: '#ab3730', modified: '#8f630a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0a1719',
        'surface-1': '#0f1f21',
        'surface-2': '#132628',
        'surface-3': '#16292b',
        'text-primary': '#e0f3ed',
        'text-secondary': '#b6d4cc',
        'text-muted': '#8cb0a7',
      },
    },
    git: { added: '#6fd492', removed: '#ee7a70', modified: '#e8bb5c' },
  },
  codeTheme: { light: 'everforest-light', dark: 'everforest-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#cde5d9',
    'text-user-message': '#0b2520',
    'bg-assistant-message': '#e8f1ec',
    'text-assistant-message': '#0e2420',
  },
  dark: {
    'bg-user-message': '#163e3b',
    'text-user-message': '#e2f9f2',
    'bg-assistant-message': '#0f2426',
    'text-assistant-message': '#dbf0e9',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ message styles: a veined leaf, a mossy panel, a glowing seed pod
// Every raw color is a mid-tone that clears 3:1 against the dark words of dawn and the
// pale words of night alike, or the app draws the row plain.
const VEIN: Hex = '#3a9286'
const VEIN_SOFT: Hex = '#4a8f86'
const NODE: Hex = '#8072c6'
const POD_RING: Hex = '#9a6fd0'
const POD_LIGHT: Hex = '#b05aa8'

// A leaf: broad rounded corners top-left and bottom-right, tight ones elsewhere; `i` insets it.
const leafShape = (w: number, h: number, big: number, small: number, i = 0) => {
  const [x0, y0, x1, y1] = [i, i, w - i, h - i]
  const [b, s] = [Math.max(0, big - i), Math.max(0, small - i)]

  return (
    `M${x0 + b} ${y0}H${x1 - s}A${s} ${s} 0 0 1 ${x1} ${y0 + s}V${y1 - b}A${b} ${b} 0 0 1 ${x1 - b} ${y1}` +
    `H${x0 + s}A${s} ${s} 0 0 1 ${x0} ${y1 - s}V${y0 + b}A${b} ${b} 0 0 1 ${x0 + b} ${y0}Z`
  )
}

// The person's message: a leaf with a vein just inside its rim and veined corners.
const LEAF: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingX: 20,
  paddingY: 14,
  shadow: { y: 3, blur: 10, color: '#0000002e' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: leafShape(64, 64, 18, 5), color: 'bg-user-message' },
        { d: leafShape(64, 64, 18, 5) + leafShape(64, 64, 18, 5, 1.2), color: VEIN },
        { d: leafShape(64, 64, 18, 5, 3.4) + leafShape(64, 64, 18, 5, 4.2), color: VEIN_SOFT },
        { d: 'M5.2 5.2Q9 7.4 14 8.2M7.6 6.6L8.6 11.6M10.6 7.6L13.2 4.6', strokeWidth: 0.9, color: VEIN },
        { d: 'M58.8 58.8Q55 56.6 50 55.8M56.4 57.4L55.4 52.4M53.4 56.4L50.8 59.4', strokeWidth: 0.9, color: VEIN },
        { d: circle(14.6, 8.3, 1.3) + circle(49.4, 55.7, 1.3), color: NODE },
      ],
    },
  },
}

// Claude's reply: a mossy panel. Cushions of moss sit in its top-left and bottom-right corners,
// lit from the top left, with a few violet spores; a fine moss-green rim runs round the edge.
const MOSS: Hex = '#5a8f5e'
const MOSS_DEEP: Hex = '#4e8a66'
const SPORE: Hex = '#9a6fd0'

const cushion = (pts: readonly (readonly [number, number, number])[], dx = 0) =>
  pts.map(([x, y, r]) => circle(x + dx, y + dx, r)).join('')
const MOSS_TL = [
  [4.6, 4.6, 3.4],
  [9.6, 3.4, 2.6],
  [14, 3, 2],
  [3.4, 9.6, 2.6],
  [3, 14, 2],
] as const
const MOSS_BR = [
  [59.4, 59.4, 3.4],
  [54.4, 60.6, 2.6],
  [50, 61, 2],
  [60.6, 54.4, 2.6],
] as const

const MOSS_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 16,
  paddingBottom: 15,
  shadow: { y: 2, blur: 8, color: '#00000026' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 10), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 10, 1), color: MOSS_DEEP },
        { d: cushion(MOSS_TL, 0.5) + cushion(MOSS_BR, 0.5), color: MOSS_DEEP },
        { d: cushion(MOSS_TL) + cushion(MOSS_BR), color: MOSS },
        { d: circle(9.4, 7.4, 0.9) + circle(6.6, 11.4, 0.8) + circle(54.6, 57, 0.8), color: SPORE },
      ],
    },
  },
}

// A tool call: a small chip with a glowing pod at its left.
const POD_CHIP: ThemeToolRule = {
  color: 'text-assistant-message',
  fontFamily: ['mono'],
  backgroundColor: 'bg-assistant-message',
  paddingLeft: 30,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 4, color: '#00000030' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [12, 12, 12, 26],
      paths: [
        { d: 'M14 0H34A14 14 0 0 1 34 28H14A14 14 0 0 1 14 0Z', color: 'bg-assistant-message' },
        { d: 'M14 .9H34A13.1 13.1 0 0 1 34 27.1H14A13.1 13.1 0 0 1 14 .9Z', strokeWidth: 1, color: VEIN },
        { d: circle(14, 14, 8.6), color: POD_RING },
        { d: 'M14 6.4C19.2 6.4 18.6 15.2 14 21.6C9.4 15.2 8.8 6.4 14 6.4Z', color: VEIN },
        { d: 'M12.6 9.6C11.4 11 11.6 13.6 12.4 15.2', strokeWidth: 1.1, color: POD_LIGHT },
        { d: 'M11 5.4H17', strokeWidth: 1.6, color: POD_RING },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 0.4 },
  UserMessage: LEAF,
  AssistantMessage: MOSS_PANEL,
  ToolUse: POD_CHIP,
}

// ------------------------------------------------------------------ sound: soft bells and a breath of leaves
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E5', 'B4'], step: 0.16, gain: 0.16, attack: 0.01, release: 0.7 }], reverb: 0.35 },
    error: {
      layers: [
        { wave: 'sine', notes: ['D3'], glide: -5, gain: 0.16, attack: 0.01, release: 0.5, filter: { type: 'lowpass', hz: 600 } },
        { wave: 'brown', gain: 0.2, attack: 0.004, release: 0.15, filter: { type: 'lowpass', hz: 500 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.18, attack: 0.12, release: 0.8, filter: { type: 'bandpass', hz: 700, to: 2600 } }],
      reverb: 0.3,
    },
    click: {
      layers: [
        {
          wave: 'bell',
          notes: ['D4', 'F4', 'G4', 'A4', 'C5', 'D5', 'F5', 'G5', 'A5'],
          gain: 0.13,
          attack: 0.008,
          release: 0.7,
          filter: { type: 'lowpass', hz: 2400 },
        },
      ],
      reverb: 0.4,
    },
  },
}

export const ERA: Era = {
  id: 'wilds',
  band: 'cinema',
  label: 'Alien Jungle',
  short: 'Wilds',
  name: 'Luminous Wilds',
  scene: SCENE,
  alt: 'A rainforest on a moon under a clear blue sky: on the left a colossal mossy tree hung with leaves, vines and red pendant blooms beside a sheer-walled tepui whose long waterfall drops onto a forested cliff and on into a pool; on the right a banded gas giant over a stream stepping down a gorge in three falls, a pale buttressed giant tree with shelf fungi and a turquoise jade vine, torch gingers and fan palms at its foot; between them, far flat-topped mesas and forested ridges behind a calm lake, a cumulus cloud and far winged gliders, and by night the jungle glows cyan, violet and magenta under the stars',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  thumb: THUMB,
}
