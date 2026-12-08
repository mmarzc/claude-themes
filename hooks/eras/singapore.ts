import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { frame, rect, roundRect, type Hex } from '../kit.js'
import { type Live, layer } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/singapore.js'
import { THUMB } from '../scenes/singapore-thumb.js'

// ------------------------------------------------------------------ palette
// Day: Marina Bay on a clear morning, crisp white architecture over blue water and lush greens.
// Night: the same bay lit, the garden trees glowing teal and violet in the reflections.
const made = makeColors({
  label: 'Garden City',
  roles: {
    accent: '#1f9e7a', // garden green
    danger: '#d0453a',
    success: '#3f9a4a',
    warning: '#d39a1f',
    pro: '#8a5cc2', // orchid violet
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#edf2ec',
        'surface-1': '#f3f7f2',
        'surface-2': '#f9fbf8',
        'text-primary': '#142019',
        'text-secondary': '#29372f',
        'text-muted': '#3a4840',
      },
    },
    roles: { accent: '#137a5d', danger: '#b0372d', success: '#2f7a39', warning: '#94650a', pro: '#6e43a3' },
    git: { added: '#2f7a39', removed: '#b0372d', modified: '#8a5f0a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e1512',
        'surface-1': '#141d19',
        'surface-2': '#1a2520',
        'surface-3': '#1d2823',
        'text-primary': '#ebf3ed',
        'text-secondary': '#c5d3ca',
        'text-muted': '#9db0a4',
      },
    },
    git: { added: '#7fcf8a', removed: '#ef7a6c', modified: '#e6b450' },
  },
  codeTheme: { light: 'everforest-light', dark: 'everforest-dark' },
})

// The person's white card and Claude's garden-green panel read the same in both modes.
const CARD: Hex = '#ffffff'
const CARD_INK: Hex = '#17201b'
const PANEL: Hex = '#173d2e'
const PANEL_INK: Hex = '#eef4ee'

const MESSAGE_INPUTS = {
  'bg-user-message': CARD,
  'text-user-message': CARD_INK,
  'bg-assistant-message': PANEL,
  'text-assistant-message': PANEL_INK,
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS },
  },
}

// ------------------------------------------------------------------ the person's message: a crisp white card
// Clean white stock with a fine lavender edge and an orchid-violet spine on the left.
// Every color clears 3:1 against the dark ink.
const ORCHID: Hex = '#8d5fc0'
const ORCHID_EDGE: Hex = '#d8cbe6'

const ORCHID_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['sans'],
  paddingTop: 14,
  paddingBottom: 14,
  paddingLeft: 22,
  paddingRight: 18,
  shadow: { y: 2, blur: 8, color: '#0f2a1d29' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 12,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-user-message' },
        { d: frame(0, 0, 64, 64, 4, 0.8), color: ORCHID_EDGE },
        { d: 'M4 0H7V64H4A4 4 0 0 1 0 60V4A4 4 0 0 1 4 0Z', color: ORCHID },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a deep green panel
// Garden-green enamel, like the park's wayfinding, with a fine gold rule under the top edge.
const PANEL_EDGE: Hex = '#2b5c47'
const GOLD: Hex = '#9a7a2c'

const GARDEN_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 22,
  paddingTop: 20,
  paddingBottom: 16,
  shadow: { y: 2, blur: 8, color: '#00000038' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 14,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 4, 0.8), color: PANEL_EDGE },
        { d: rect(10, 7, 44, 0.8), color: GOLD },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a rounded green chip
const LEAF: Hex = '#2e7d57'
const LEAF_LIGHT: Hex = '#4f9a74'
const LEAF_SHADE: Hex = '#286e4c'

const LEAF_CHIP: ThemeToolRule = {
  color: '#ffffff',
  fontFamily: ['mono'],
  backgroundColor: LEAF,
  paddingX: 12,
  paddingY: 4,
  shadow: { y: 1, blur: 3, color: '#0f2a1d40' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [12, 12, 12, 12],
      paths: [
        { d: roundRect(0, 0, 48, 28, 6), color: LEAF },
        { d: 'M0 20H48V22A6 6 0 0 1 42 28H6A6 6 0 0 1 0 22Z', color: LEAF_SHADE },
        { d: rect(6, 1, 36, 0.8), color: LEAF_LIGHT },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.4 },
  UserMessage: ORCHID_CARD,
  AssistantMessage: GARDEN_PANEL,
  ToolUse: LEAF_CHIP,
}

// ------------------------------------------------------------------ sound: soft garden cues
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E6', 'B5'], step: 0.18, gain: 0.14, release: 0.8 }], reverb: 0.35 },
    error: {
      layers: [{ wave: 'triangle', notes: ['E3'], gain: 0.13, release: 0.4, filter: { type: 'lowpass', hz: 700 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.04, release: 0.5, filter: { type: 'bandpass', hz: 2400, to: 1000 } }],
    },
    click: {
      layers: [
        { wave: 'white', gain: 0.16, attack: 0.002, release: 0.025, filter: { type: 'highpass', hz: 2500 } },
        { wave: 'sine', notes: [1250], gain: 0.06, attack: 0.002, release: 0.05 },
      ],
    },
  },
}

// ------------------------------------------------------------------ the live layer: the city's own clock
// Singapore's time on the LED crown band of the tallest tower (gen_singapore.py: CROWN).
const CLOCK = { x: 1343, y: 162.4 }

const live = (s: Live): string => {
  const time = /^\d{2}:\d{2}$/.test(s.local) ? s.local : '00:00'
  const digits = (cls: string) => `<text class="${cls}" x="${CLOCK.x}" y="${CLOCK.y}">${time}</text>`
  const body = `<g class="R">${digits('d')}</g>`
  const css =
    ".d{font-family:'DIN Alternate','Avenir Next Condensed','Helvetica Neue',Arial,sans-serif;font-weight:600;font-size:12px;letter-spacing:.4px;text-anchor:middle;fill:#d9fbf3}"

  return layer(body, css)
}

export const ERA: Era = {
  id: 'singapore',
  band: 'cities',
  label: 'Singapore',
  short: 'SG',
  name: 'Garden City',
  scene: SCENE,
  thumb: THUMB,
  alt: 'Marina Bay in Singapore from across the water under soft tropical cumulus: a three-tower hotel under a long sky deck, two glass garden domes beyond it and steel-lattice garden trees on the garden quay; across the bay a dense business district of stone, bronze, teal and terracotta towers with the local time on the crown of the tallest, an observation wheel with a double-helix footbridge at its foot, a row of colourful shophouses on a stone quay and the lion-fish statue spouting into the bay, boats crossing, all mirrored in the water',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.1 },
  live,
}
