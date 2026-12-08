import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { rect, roundRect, type Hex } from '../kit.js'
import { hm, layer, pad, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { THUMB } from '../scenes/e2000-thumb.js'
import { SCENE } from '../scenes/e2000.js'

// ------------------------------------------------------------------ palette
// Daylight: a chrome-and-aqua room rippled with water light. After hours: the same room in
// deep teal, lit by the screens, the lamp and the aqua LED strips.
const made = makeColors({
  label: 'Liquid Chrome Y2K',
  roles: {
    accent: '#13a6c9', // aqua
    danger: '#e0445a', // coral red
    success: '#2fb57a', // sea green
    warning: '#e8a317', // amber
    pro: '#6f7cf0', // periwinkle
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e3edf2',
        'surface-1': '#e9f1f5',
        'surface-2': '#f2f7f9',
        'text-primary': '#0d1d2b',
        'text-secondary': '#2c4153',
        'text-muted': '#3a4c5d',
      },
    },
    roles: { accent: '#08779a', danger: '#bd2f42', success: '#1a7a4f', warning: '#966604', pro: '#4c58cc' },
    git: { added: '#1a7a4f', removed: '#b8303f', modified: '#8a6206' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0c1b28',
        'surface-1': '#10202f',
        'surface-2': '#152637',
        'surface-3': '#1a2c3e',
        'text-primary': '#e6f4fb',
        'text-secondary': '#bfd8e6',
        'text-muted': '#93b2c4',
      },
    },
    git: { added: '#5fd6a0', removed: '#f26f80', modified: '#efc15a' },
  },
  codeTheme: { light: 'one-light', dark: 'material-theme-ocean' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#9fe3f2',
    'text-user-message': '#062638',
    'bg-assistant-message': '#eef3f6',
    'text-assistant-message': '#0d1d2b',
  },
  dark: {
    'bg-user-message': '#7fd8ec',
    'text-user-message': '#04202f',
    'bg-assistant-message': '#0f2133',
    'text-assistant-message': '#e6f4fb',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: an aqua gel button
// Translucent aqua with a soft gloss across the top and a deeper rim along the foot, level,
// with modest corners. Every color clears 3:1 under the dark navy words in both modes.
const GLOSS: Hex = '#dff7fc'
const GEL_RIM: Hex = '#5cc4dd'
const GEL_EDGE: Hex = '#4fb6d2'

const GEL_BUTTON: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingX: 18,
  paddingTop: 15,
  paddingBottom: 14,
  shadow: { y: 2, blur: 6, color: '#0a3a5538' },
  fill: {
    vector: {
      viewBox: [96, 56],
      slice: [16, 18, 16, 18],
      paths: [
        { d: roundRect(0, 0, 96, 56, 12), color: GEL_RIM },
        { d: roundRect(0, 0, 96, 53, 11.5), color: 'bg-user-message' },
        { d: roundRect(6, 2.5, 84, 9, 4.5), color: GLOSS },
        { d: roundRect(0, 0, 96, 56, 12) + roundRect(0.8, 0.8, 94.4, 54.4, 11.2), color: GEL_EDGE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: glossy white polycarbonate in a chrome rim
// White by day, smoked glass by night: a gloss band from the surface colors, one aqua
// hairline under it, and a chrome rim in the mid-tones that clear 3:1 in both modes.
const CHROME_RIM: Hex = '#6f8597'
const AQUA_LINE: Hex = '#2a8fae'

const GLOSS_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 20,
  paddingTop: 20,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#0420333a' },
  fill: {
    vector: {
      viewBox: [96, 64],
      slice: [14, 14, 12, 14],
      paths: [
        { d: roundRect(0, 0, 96, 64, 8), color: 'bg-assistant-message' },
        { d: roundRect(2, 2, 92, 9, 6), color: 'surface-2' },
        { d: rect(10, 11.4, 76, 0.9), color: AQUA_LINE },
        { d: roundRect(0, 0, 96, 64, 8) + roundRect(1, 1, 94, 62, 7), color: CHROME_RIM },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a backlit player screen
// Dark ink on a blue-white backlit screen in a steel bezel, with the screen's title bar
// and play mark, as on the player.
const SCREEN: Hex = '#cfe9f3'
const TITLE_BAR: Hex = '#e8f5fa'
const BEZEL: Hex = '#8fa3b2'
const BEZEL_LIGHT: Hex = '#9fb2c0'
const MARK: Hex = '#6f8a9c'
const INK: Hex = '#10222e'

const SCREEN_ROW: ThemeToolRule = {
  color: INK,
  fontFamily: ['mono'],
  backgroundColor: SCREEN,
  paddingLeft: 26,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#0a3a5540' },
  fill: {
    vector: {
      viewBox: [64, 28],
      slice: [8, 10, 8, 22],
      paths: [
        { d: roundRect(0, 0, 64, 28, 5), color: BEZEL },
        { d: 'M5 0.8H59V1.8H5Z', color: BEZEL_LIGHT },
        { d: roundRect(3, 3, 58, 22, 2.5), color: SCREEN },
        { d: 'M5.5 3H58.5A2.5 2.5 0 0 1 61 5.5V8H3V5.5A2.5 2.5 0 0 1 5.5 3Z', color: TITLE_BAR },
        { d: 'M9 12L15 15.5L9 19Z', color: MARK },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'semibold', letterSpacing: 0.3 },
  UserMessage: GEL_BUTTON,
  AssistantMessage: GLOSS_PANEL,
  ToolUse: SCREEN_ROW,
}

// ------------------------------------------------------------------ sound: glassy sine tones and a soft water swell, on interaction only
const BUBBLE_SCALE = ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6', 'G6']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'sine', notes: ['E6', 'B5'], step: 0.1, glide: 2, gain: 0.18, release: 0.4 }], reverb: 0.4 },
    error: { layers: [{ wave: 'sine', notes: ['E4'], glide: -7, gain: 0.16, release: 0.5 }], reverb: 0.3 },
    compact: {
      layers: [
        { wave: 'brown', gain: 0.25, attack: 0.1, release: 0.8, filter: { type: 'lowpass', hz: 300, to: 2000 } },
        { wave: 'sine', notes: ['G5', 'C6', 'E6'], step: 0.07, glide: 5, gain: 0.08, release: 0.2 },
      ],
      reverb: 0.4,
    },
    click: {
      layers: [{ wave: 'sine', notes: BUBBLE_SCALE, glide: 6, gain: 0.16, attack: 0.005, release: 0.25 }],
      reverb: 0.4,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the flip phone's clock
// The scene draws the open flip phone's lit screen with a soft wallpaper; this writes the
// person's own time across it, as such phones did. It redraws once a minute. The phone is
// drawn at its own size with the screen's middle at (1497, 337) and stood on the desk at
// 0.58 of that size (PHONE), so the time goes through the same placement.
const PHONE = 'matrix(.58 0 0 .58 -808.9 313.4)'

const drawLive = (s: Live): string => {
  const [h, m] = hm(s.clock)

  return layer(
    `<g class="L"><g class="m"><g transform="${PHONE}"><text x="1497" y="337" font-size="10.5" text-anchor="middle" fill="#10222e" ` +
      `font-family="'Helvetica Neue',Arial,sans-serif" font-weight="700" letter-spacing=".2">${pad(h, 2)}:${pad(m, 2)}</text></g></g></g>`,
  )
}

export const ERA: Era = {
  id: 'e2000',
  label: '2000s',
  short: 'Y2K',
  name: 'Liquid Chrome',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A chrome-and-aqua Y2K room rippled with water light, lit from the left: a chrome arc lamp over a frosted glass desk with a silver flat-screen monitor showing a rolling water screensaver, a translucent aqua tower whose fan turns, an open flip phone showing the time with a pulsing antenna light, a translucent aqua pocket music player standing in a clear stand beside the monitor with its dark earphones coiled on the glass, and a translucent aqua subwoofer beside a wire-mesh waste basket under the glass; across the room a wall-mounted piano-black widescreen television with a blue backlight where a disc drifts and bounces, a glass shelf with a small lit aquarium where a fish swims to and fro, a stack of DVDs with a silver camera on top and a chrome orb speaker, and a silver metallic-vinyl beanbag on the floor',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live: drawLive,
}
