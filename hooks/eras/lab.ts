import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, rect, roundRect, type Hex } from '../kit.js'
import { hm, layer, pad, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/lab.js'
import { THUMB } from '../scenes/lab-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a clinical white lab with teal and cobalt. Night: a dim indigo lab lit by its instruments.
const made = makeColors({
  label: 'Molecular Lab',
  roles: {
    accent: '#0f8b8d', // teal
    danger: '#c0392b',
    success: '#2e8b57',
    warning: '#c98a12',
    pro: '#2f56c6', // cobalt
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#edf1f3',
        'surface-1': '#f3f6f7',
        'surface-2': '#f8fafb',
        'text-primary': '#0f1d24',
        'text-secondary': '#31444e',
        'text-muted': '#3b4c56',
      },
    },
    roles: { accent: '#0b7173', danger: '#ad2e26', success: '#23704a', warning: '#946609', pro: '#2645a6' },
    git: { added: '#23704a', removed: '#ad2e26', modified: '#946609' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#121626',
        'surface-1': '#171c2e',
        'surface-2': '#1c2236',
        'surface-3': '#20263b',
        'text-primary': '#e8edf7',
        'text-secondary': '#c3cce0',
        'text-muted': '#97a3bf',
      },
    },
    roles: { accent: '#3fc1c9', danger: '#ff6b5e', success: '#4fd08a', warning: '#e8b34a', pro: '#8c9cff' },
    git: { added: '#4fd08a', removed: '#ff6b5e', modified: '#e8b34a' },
  },
  codeTheme: { light: 'github-light', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#ffffff',
    'text-user-message': '#11212a',
    'bg-assistant-message': '#fbfcfd',
    'text-assistant-message': '#0f1d24',
  },
  dark: {
    'bg-user-message': '#e3e9ed',
    'text-user-message': '#11212a',
    'bg-assistant-message': '#1b2136',
    'text-assistant-message': '#e8edf7',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ message styles
// Every raw color is a mid-tone that clears 3:1 against the dark words of light mode
// and the pale words of dark mode alike, or the app draws the row plain.
const TEAL: Hex = '#0f8b8d'
const COBALT: Hex = '#4b70d8'
const RULE: Hex = '#6f8590'

// Claude's reply: a lab-report sheet with a teal header rule and a corner register mark.
const LAB_REPORT: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 22,
  paddingTop: 20,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#0000002e' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: 'M0 4A4 4 0 0 1 4 0H60A4 4 0 0 1 64 4V4.6H0Z', color: TEAL },
        { d: rect(0, 6.4, 64, 0.7), color: RULE },
        { d: rect(54, 57.6, 5, 0.9) + rect(58.1, 53.5, 0.9, 5), color: RULE },
      ],
    },
  },
}

// The person's message: a sample label with a color band, a printed barcode and a hairline under it.
const BARCODE = [0, 1.4, 2.4, 4.6, 5.6, 6.4, 8.8, 10.2, 11.2, 13.6, 14.4, 16.2, 18.4, 19.4, 20.4, 22.6, 24, 25, 27.4, 28.6, 30.4, 31.4]
const WIDTHS = [0.8, 0.5, 1.4, 0.5, 0.4, 1.6, 0.8, 0.5, 1.6, 0.4, 1.2, 1.4, 0.5, 0.4, 1.4, 0.8, 0.5, 1.6, 0.6, 1.2, 0.5, 1]

const sampleLabel = (band: Hex): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingLeft: 24,
  paddingRight: 18,
  paddingTop: 26,
  paddingBottom: 12,
  shadow: { y: 2, blur: 5, color: '#00000033' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [22, 44, 10, 18],
      paths: [
        { d: roundRect(0, 0, 120, 64, 3), color: 'bg-user-message' },
        { d: 'M3 0H9V64H3A3 3 0 0 1 0 61V3A3 3 0 0 1 3 0Z', color: band },
        { d: BARCODE.map((x, i) => rect(80 + x, 5, WIDTHS[i] ?? 0.6, 10)).join(''), color: RULE },
        { d: rect(15, 18.6, 105, 0.6), color: RULE },
      ],
    },
  },
})

// A tool call: a deep-teal reagent tag with a punched eyelet; its words keep 5:1 on the tag.
const TAG: Hex = '#0b7375'
const REAGENT_TAG: ThemeToolRule = {
  color: '#f4fbfb',
  fontFamily: ['mono'],
  backgroundColor: TAG,
  paddingLeft: 24,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#0000003a' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 22],
      paths: [
        { d: 'M7 0H45A3 3 0 0 1 48 3V25A3 3 0 0 1 45 28H7L0 21V7Z', color: TAG },
        { d: 'M7 0H45A3 3 0 0 1 48 3V3.4H3.6Z', color: '#12898b' },
        { d: circle(9.5, 14, 4.4), color: '#095f61' },
        { d: circle(9.5, 14, 2.4), color: '#063f41' },
        { d: rect(18, 6, 0.8, 16), color: '#095f61' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.4 },
  UserMessage: [sampleLabel(TEAL), sampleLabel(COBALT)],
  AssistantMessage: LAB_REPORT,
  ToolUse: REAGENT_TAG,
}

// ------------------------------------------------------------------ sound: glass and soft instrument tones
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E6', 'B5'], step: 0.12, gain: 0.16, release: 0.5, filter: { type: 'lowpass', hz: 5000 } }] },
    error: {
      layers: [{ wave: 'sine', notes: ['D4'], glide: -7, gain: 0.16, release: 0.45, filter: { type: 'lowpass', hz: 900 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.06, release: 0.6, filter: { type: 'bandpass', hz: 900, to: 3600 } }],
      reverb: 0.25,
    },
    click: {
      layers: [{ wave: 'bell', notes: ['C5', 'D5', 'E5', 'G5', 'A5', 'C6', 'D6', 'E6'], gain: 0.13, release: 0.5, filter: { type: 'lowpass', hz: 4200 } }],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the clock on the cart's monitor
// The monitor's status bar carries the room's readings; this writes the time at its right end, its colon
// breathing slowly. Merged into the scene under its own prefix (fit.ts mergeLayer), so it carries its own
// colors and its own narrow-window rule rather than leaning on the scene's.
const CSS =
  '.tm{font-family:Menlo,ui-monospace,monospace;font-weight:700}' +
  '.cl{animation:cl 4s ease-in-out infinite}@keyframes cl{50%{opacity:.35}}' +
  '@media (max-aspect-ratio:85/100){.m{display:none}}'

const live = (s: Live): string => {
  const [h, m] = hm(s.clock)
  const time = `${pad(h, 2)}<tspan class="cl">:</tspan>${pad(m, 2)}`
  const body = `<g class="R"><g class="m"><text class="tm" x="1570" y="593.4" font-size="9" fill="#7ff0e6" text-anchor="end">${time}</text></g></g>`

  return layer(body, CSS)
}

export const ERA: Era = {
  id: 'lab',
  band: 'studio',
  label: 'Laboratory',
  short: 'Lab',
  name: 'Molecular Lab',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A research laboratory seen from one spot: a fume hood with a flask steaming over a heating mantle above yellow and blue safety cabinets, a microscope, a shaker circling two flasks and a rack of coloured tubes on a teal bench; stacked incubators, a shelf of reagent bottles, and a steel cart with a monitor turning a molecule beside a clock, a stirrer spinning in a blue beaker, a bubbling flask and pipettes; a window band onto trees behind',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
