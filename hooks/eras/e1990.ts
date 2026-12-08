import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { poly, rect, roundRect, type Hex } from '../kit.js'
import { hm, layer, pad, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { THUMB } from '../scenes/e1990-thumb.js'
import { SCENE } from '../scenes/e1990.js'

// ------------------------------------------------------------------ palette
// Daylight: a late-90s bedroom with a sponge-painted seafoam wall. After hours: the same
// room in deep blue, lit by the screens, the stereo's display and the glow-in-the-dark stars.
const made = makeColors({
  label: 'Disc Player 1990s',
  roles: {
    accent: '#16a39a', // backlit LCD teal
    danger: '#d43a5c', // raspberry
    success: '#5aa51e', // lime
    warning: '#e0a21a', // amber
    pro: '#8a6fc4', // translucent grape
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dfdee4',
        'surface-1': '#e5e4ea',
        'surface-2': '#efeef3',
        'text-primary': '#1a1924',
        'text-secondary': '#393844',
        'text-muted': '#403e4a',
      },
    },
    roles: { accent: '#0d7a74', danger: '#b8304c', success: '#3c7a14', warning: '#a06f08', pro: '#6a4fb0' },
    git: { added: '#2f7a1c', removed: '#b02c48', modified: '#8a650a' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#15141c',
        'surface-1': '#1b1a23',
        'surface-2': '#22212b',
        'surface-3': '#272630',
        'text-primary': '#eeedf4',
        'text-secondary': '#cac8d6',
        'text-muted': '#a3a1b1',
      },
    },
    git: { added: '#8fd65a', removed: '#f0688a', modified: '#e8b84a' },
  },
  codeTheme: { light: 'catppuccin-latte', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f3f1eb',
    'text-user-message': '#1d1b26',
    'bg-assistant-message': '#e6e8ec',
    'text-assistant-message': '#1a1924',
  },
  dark: {
    'bg-user-message': '#e3e0d7',
    'text-user-message': '#1d1b26',
    'bg-assistant-message': '#1c1b24',
    'text-assistant-message': '#eeedf4',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a MiniDisc label
// Off-white label stock with a printed hairline frame and a teal title rule, square and level.
// Every color clears 3:1 under the dark ink in both modes.
const LABEL_FRAME: Hex = '#c9c4b8'
const LABEL_RULE: Hex = '#2a9d91'
const LABEL_TAB: Hex = '#9aa1ab'

const MD_LABEL: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 22,
  paddingBottom: 14,
  paddingX: 18,
  shadow: { y: 2, blur: 5, color: '#14121c33' },
  fill: {
    vector: {
      viewBox: [96, 56],
      slice: [16, 16, 10, 16],
      paths: [
        { d: roundRect(0, 0, 96, 56, 3), color: 'bg-user-message' },
        { d: roundRect(0, 0, 96, 56, 3) + roundRect(4, 4, 88, 48, 1.5), color: LABEL_FRAME },
        { d: rect(9, 9, 30, 1.6), color: LABEL_RULE },
        { d: rect(82, 8.4, 5, 2.8), color: LABEL_TAB },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a frosted plastic panel
// Milky ice-clear by day, smoke graphite by night: a lit top edge from the surface colors,
// a moulded seam and a rim in the mid-tones that clear 3:1 against both modes' words.
const PANEL_RIM: Hex = '#777d88'
const PANEL_SEAM: Hex = '#1f8c81'

const FROSTED_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 20,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#100e1830' },
  fill: {
    vector: {
      viewBox: [96, 64],
      slice: [14, 14, 12, 14],
      paths: [
        { d: roundRect(0, 0, 96, 64, 8), color: 'bg-assistant-message' },
        { d: roundRect(1.5, 1.5, 93, 7, 5), color: 'surface-2' },
        { d: rect(10, 8.6, 76, 0.9), color: PANEL_SEAM },
        { d: roundRect(0, 0, 96, 64, 8) + roundRect(1, 1, 94, 62, 7), color: PANEL_RIM },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a backlit teal LCD
// Dark segments on a lit teal window in a frosted bezel, with the unlit "88" and the
// play mark faintly visible, as on the disc player's display.
const LCD_INK: Hex = '#082a27'
const LCD_WINDOW: Hex = '#58d2c2'
const LCD_GHOST: Hex = '#47bcad'
const LCD_MARK: Hex = '#3aa999'
const BEZEL: Hex = '#a7aeb7'
const BEZEL_LIGHT: Hex = '#c3c9d0'

const ghostEight = (x: number) =>
  rect(x + 1, 6, 5, 1.4) +
  rect(x + 1, 13.3, 5, 1.4) +
  rect(x + 1, 20.6, 5, 1.4) +
  rect(x, 7.2, 1.4, 5.8) +
  rect(x + 5.6, 7.2, 1.4, 5.8) +
  rect(x, 14.8, 1.4, 5.8) +
  rect(x + 5.6, 14.8, 1.4, 5.8)

const LCD_ROW: ThemeToolRule = {
  color: LCD_INK,
  fontFamily: ['mono'],
  backgroundColor: LCD_WINDOW,
  paddingLeft: 36,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#14121c40' },
  fill: {
    vector: {
      viewBox: [64, 28],
      slice: [8, 10, 8, 32],
      paths: [
        { d: roundRect(0, 0, 64, 28, 5), color: BEZEL },
        { d: 'M5 0.8H59V1.8H5Z', color: BEZEL_LIGHT },
        { d: roundRect(3, 3, 58, 22, 2.5), color: LCD_WINDOW },
        { d: ghostEight(7) + ghostEight(16), color: LCD_GHOST },
        { d: poly([[26, 10], [31, 14], [26, 18]]), color: LCD_MARK },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 0.4 },
  UserMessage: MD_LABEL,
  AssistantMessage: FROSTED_PANEL,
  ToolUse: LCD_ROW,
}

// ------------------------------------------------------------------ sound: bright sine chimes and a soft digital pad, on interaction only
const D_MAJOR_PENTA = ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5', 'B5', 'D6']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'sine', notes: ['A5', 'D6'], step: 0.12, gain: 0.2, release: 0.5 }], reverb: 0.3 },
    error: {
      layers: [{ wave: 'triangle', notes: ['D4'], glide: -4, gain: 0.14, release: 0.45, filter: { type: 'lowpass', hz: 1200 } }],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.16, attack: 0.05, release: 0.6, filter: { type: 'bandpass', hz: 800, to: 5000 } },
        { wave: 'sine', notes: ['D6', 'A5', 'F#5'], step: 0.08, gain: 0.08, release: 0.3 },
      ],
    },
    click: {
      layers: [{ wave: 'sine', notes: D_MAJOR_PENTA, gain: 0.16, release: 0.5, filter: { type: 'lowpass', hz: 4000 } }],
      reverb: 0.3,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the video recorder's clock
// The scene draws every screen's own content (the game on the television, the screensaver,
// the stereo's levels) and the recorder's dark display; this lights the display's digits
// with the person's own time, steady as a real one. It redraws once a minute and never moves.
const f1 = (v: number) => String(Number(v.toFixed(1)))

const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
}

/** One seven-segment digit's lit segments, as path data. */
const segDigit = (x: number, y: number, w: number, h: number, t: number, segs: string): string => {
  const m = h / 2
  const hs = t / 2
  const bars: Record<string, [number, number, number, boolean]> = {
    a: [x + t * 0.6, y, w - t * 1.2, true],
    g: [x + t * 0.6, y + m, w - t * 1.2, true],
    d: [x + t * 0.6, y + h, w - t * 1.2, true],
    f: [x, y + t * 0.6, m - t * 1.2, false],
    b: [x + w, y + t * 0.6, m - t * 1.2, false],
    e: [x, y + m + t * 0.6, m - t * 1.2, false],
    c: [x + w, y + m + t * 0.6, m - t * 1.2, false],
  }
  let d = ''
  for (const key of segs) {
    const [bx, by, ln, across] = bars[key]!
    const run = f1(ln - t)
    d += across
      ? `M${f1(bx)} ${f1(by)}l${f1(hs)} ${f1(-hs)}h${run}l${f1(hs)} ${f1(hs)}l${f1(-hs)} ${f1(hs)}h-${run}z`
      : `M${f1(bx)} ${f1(by)}l${f1(hs)} ${f1(hs)}v${run}l${f1(-hs)} ${f1(hs)}l${f1(-hs)} ${f1(-hs)}v-${run}z`
  }

  return d
}

// The recorder's display: digits 7 by 13, 1.8 thick, 3 apart, from (128, 769), inside the
// dark window the scene draws at (122, 766)-(184, 786) on the television stand.
const X0 = 128
const Y0 = 769
const W = 7
const H = 13
const T = 1.8
const GAP = 3

const recorderClock = (s: Live): string => {
  const [h, m] = hm(s.clock)
  const text = `${pad(h, 2)}:${pad(m, 2)}`
  let d = ''
  let x = X0
  for (const ch of text) {
    if (ch === ':') {
      d += `M${f1(x)} ${f1(Y0 + H * 0.28)}h${T}v${T}h-${T}zM${f1(x)} ${f1(Y0 + H * 0.64)}h${T}v${T}h-${T}z`
      x += T + GAP
      continue
    }
    d += segDigit(x, Y0, W, H, T, SEGMENTS[ch] ?? '')
    x += W + GAP
  }

  return `<path fill="#6ff5d6" d="${d}"/>`
}

const drawLive = (s: Live): string =>
  layer(`<g class="L"><g class="m">${recorderClock(s)}</g></g>`)

export const ERA: Era = {
  id: 'e1990',
  label: '1990s',
  short: '90s',
  name: 'Disc Player',
  scene: SCENE,
  thumb: THUMB,
  alt: 'A late-90s teenage bedroom lit from the left: a sponge-painted seafoam wall under a geometric wallpaper border and a ceiling of glow-in-the-dark stars; a big CRT television with rabbit ears on a black stand, showing a driving game whose car weaves down the road, with a video recorder showing the time, a games console whose controller lies on the carpet, a row of video tapes and a poster of the planets above; across the room a maple desk with a drawer pedestal, a beige computer whose screensaver slowly turns, a modem with blinking lights, a cordless phone, a pen pot and a cork board of snapshots, and on the shelf above a CD mini system whose disc turns behind a round window and whose level bars step, between its two speakers, beside a row of CDs, and a translucent violet inflatable chair of two welded tube rings, a back and a seat',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live: drawLive,
}
