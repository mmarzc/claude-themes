import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { rect, type Hex } from '../kit.js'
import { layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/neon.js'
import { THUMB } from '../scenes/neon-thumb.js'

// ------------------------------------------------------------------ palette
// Always night: a megacity in the rain under magenta, cyan and amber neon. The station is made
// for dark mode only and sets the app to dark while it is on (ERA.scheme).
const made = makeColors({
  label: 'Neon Rain',
  only: 'dark',
  roles: {
    accent: '#ff2e97', // magenta tube
    danger: '#ff5a3d', // signal red-orange, apart from the magenta
    success: '#2fd6a0', // teal green
    warning: '#ffaa2b', // amber tube
    pro: '#9b6bff', // violet
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#0e0c19',
        'surface-1': '#151324',
        'surface-2': '#1b192c',
        'surface-3': '#211e33',
        'text-primary': '#efeaff',
        'text-secondary': '#cbc4e4',
        'text-muted': '#a49cc2',
      },
    },
    git: { added: '#4fe0aa', removed: '#ff7a5c', modified: '#ffc25a' },
  },
  codeTheme: { dark: 'tokyo-night' },
})

// The person's words sit on smoked glass; Claude's on a matte black terminal.
const MESSAGE_INPUTS = {
  'bg-user-message': '#1c1a33',
  'text-user-message': '#f2eefc',
  'bg-assistant-message': '#09080d',
  'text-assistant-message': '#e8e4f2',
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS } },
}

type Corners = readonly [0 | 1, 0 | 1, 0 | 1, 0 | 1]

// A rectangle with 45-degree cuts on the chosen corners: top left, top right, bottom right, bottom left.
const cham = (x: number, y: number, w: number, h: number, c: number, [tl, tr, br, bl]: Corners) =>
  `M${x + c * tl} ${y}H${x + w - c * tr}L${x + w} ${y + c * tr}V${y + h - c * br}L${x + w - c * br} ${y + h}` +
  `H${x + c * bl}L${x} ${y + h - c * bl}V${y + c * tl}Z`

// ------------------------------------------------------------------ the person's message: smoked glass with a thin cyan edge
// The edge colors are mid-tones that clear 3:1 against the dark words of day and the pale words of night.
const EDGE: Hex = '#1b8ea6'
const TICK: Hex = '#c2368a'
const CARD: Corners = [1, 0, 1, 0]

const GLASS_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 14,
  paddingBottom: 14,
  paddingLeft: 20,
  paddingRight: 20,
  shadow: { y: 2, blur: 10, color: '#0a061c38' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [14, 24, 14, 24],
      paths: [
        { d: cham(0, 0, 120, 64, 8, CARD), color: 'bg-user-message' },
        // a one-point cyan edge all round, and a short magenta tick in the far cut
        { d: cham(0, 0, 120, 64, 8, CARD) + cham(1, 1, 118, 62, 7.6, CARD), color: EDGE },
        { d: `M120 52V56L116 60L112 64H104V62.6H111.4L118.6 55.4V52Z`, color: TICK },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a matte black terminal panel
const TERMINAL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 10, color: '#0000004d' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [14, 14, 12, 14],
      paths: [
        { d: rect(0, 0, 120, 64), color: 'bg-assistant-message' },
        // a dark steel bezel, a magenta header line and a cyan foot line
        { d: rect(0, 0, 120, 64) + rect(1, 1, 118, 62), color: '#2c2a36' },
        { d: rect(8, 6, 104, 1), color: '#b02a7a' },
        { d: rect(8, 58, 24, 1), color: '#0f6878' },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an amber hazard-stripe chip
const AMBER: Hex = '#f0a830'
const CHIP_TEXT: Hex = '#1a1206'
const STRIPE: Hex = '#9a6412'

const HAZARD_CHIP: ThemeToolRule = {
  color: CHIP_TEXT,
  fontFamily: ['code'],
  backgroundColor: AMBER,
  paddingLeft: 28,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 4, color: '#0a061c4d' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [6, 6, 6, 22],
      paths: [
        { d: cham(0, 0, 48, 28, 4, [1, 0, 1, 0]), color: AMBER },
        // hazard stripes at the head of the chip, and a darker amber edge
        { d: 'M4 0H8L2 10V5ZM12 0H16L2 24V17ZM20 0H22L5.6 28H2V26ZM9.6 28L22 6.8V13.6L13.6 28Z', color: STRIPE },
        { d: cham(0, 0, 48, 28, 4, [1, 0, 1, 0]) + cham(1, 1, 46, 26, 3.6, [1, 0, 1, 0]), color: '#c98a1e' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 1.4 },
  UserMessage: GLASS_CARD,
  AssistantMessage: TERMINAL,
  ToolUse: HAZARD_CHIP,
}

// ------------------------------------------------------------------ sound: cues only, glassy and synthetic
const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'triangle', notes: ['B4', 'F#5'], step: 0.12, gain: 0.18, release: 0.45, filter: { type: 'lowpass', hz: 3200 } }],
      reverb: 0.35,
    },
    error: {
      layers: [{ wave: 'saw', notes: ['E2'], glide: -3, gain: 0.12, release: 0.5, filter: { type: 'lowpass', hz: 600 } }],
    },
    compact: {
      layers: [
        { wave: 'pink', gain: 0.16, attack: 0.06, release: 0.7, filter: { type: 'bandpass', hz: 400, to: 3000 } },
        { wave: 'sine', notes: ['F#5'], glide: -7, gain: 0.05, attack: 0.04, release: 0.5 },
      ],
      reverb: 0.3,
    },
    click: {
      layers: [{ wave: 'sine', notes: ['C#6', 'E6', 'F#6'], glide: -2, gain: 0.1, release: 0.08 }],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the minute's picture, the clock
// The glass megatower carries a big LED video screen whose picture changes every minute: a new
// gradient, a pictogram and the plain word for what it sells (no brand names). The street clock
// on the viaduct shows the person's time.
const ADS: readonly (readonly [d: string, word: string])[] = [
  ['M0 -26a26 26 0 1 1 0 52a26 26 0 1 1 0 -52zM0 -10a10 10 0 1 1 0 20a10 10 0 1 1 0 -20z', 'DONUTS'],
  ['M0 -30L26 0L0 30L-26 0ZM0 -14L12 0L0 14L-12 0Z', 'JEWELS'],
  ['M0 -28L27 20H-27ZM0 -8L9 10H-9Z', 'CAMPING'],
  ['M-7 -30h14v10l7 7v40h-28v-40l7 -7zM-14 0h28', 'SODA'],
  ['M-30 -10q7.5 -14 15 0t15 0t15 0t15 0M-30 10q7.5 -14 15 0t15 0t15 0t15 0', 'BATHS'],
  ['M0 -28L24 -14V14L0 28L-24 14V-14ZM0 0L24 -14M0 0V28M0 0L-24 -14', 'STORAGE'],
  ['M0 -29L7 -9H28L11 3L17 24L0 12L-17 24L-11 3L-28 -9H-7Z', 'KARAOKE'],
  ['M-28 0C-14 -17 12 -15 20 0C12 15 -14 17 -28 0ZM20 0L31 -10V10ZM-16 -2h3', 'SUSHI'],
]
// Each minute's picture: a gradient from the top, through the middle, to the foot, and its ink.
const PICTURES: readonly (readonly [Hex, Hex, Hex, Hex])[] = [
  ['#19d3ff', '#2a4dff', '#12062e', '#e8fbff'],
  ['#ff3fa4', '#7b2cff', '#14062a', '#fff0f8'],
  ['#ffb03a', '#ff3f6e', '#2a0828', '#fff4e0'],
  ['#9b6bff', '#3a1a9a', '#0a0620', '#f0eaff'],
  ['#5dffb0', '#1a8a9a', '#04141c', '#eafff4'],
]

const live = (s: Live): string => {
  const time = /^\d\d:\d\d$/.test(s.clock) ? s.clock : '00:00'
  const [hh, mm] = time.split(':').map(Number) as [number, number]
  const n = hh * 60 + mm
  const [shape, word] = ADS[n % ADS.length]!
  const [top, mid, foot, ink] = PICTURES[n % PICTURES.length]!
  const mono = 'font-family="Menlo, monospace" text-anchor="middle"'
  // The screen is x 1498-1604, y 324-484 on the glass tower (its right edge runs off the window).
  const screen =
    `<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${foot}"/></linearGradient>` +
    `<radialGradient id="q"><stop offset="0" stop-color="${ink}" stop-opacity=".5"/><stop offset="1" stop-color="${ink}" stop-opacity="0"/></radialGradient></defs>` +
    '<rect x="1498" y="324" width="106" height="160" fill="url(#p)"/>' +
    '<ellipse cx="1549" cy="392" rx="50" ry="44" fill="url(#q)"/>' +
    `<g transform="translate(1549 392)" fill="none" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round">` +
    `<path d="${shape}" stroke-width="8" opacity=".3"/><path d="${shape}" stroke-width="2.6"/></g>` +
    `<text x="1549" y="456" ${mono} font-size="12" font-weight="bold" letter-spacing="1.5" fill="${ink}">${word}</text>` +
    '<path d="M1498 324h106v160h-106z" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>'
  const body =
    '<g class="L"><g class="m">' +
    `<text x="144" y="658.5" ${mono} font-size="12" fill="none" stroke="#22e3ff" stroke-width="3" opacity=".25">${time}</text>` +
    `<text x="144" y="658.5" ${mono} font-size="12" fill="#c4f6ff">${time}</text>` +
    '</g></g>' +
    `<g class="R"><g class="m">${screen}</g></g>`
  return layer(body, '@media (max-aspect-ratio:85/100){.m{display:none}}')
}

export const ERA: Era = {
  id: 'neon',
  band: 'cinema',
  label: 'Cyberpunk',
  short: 'Neon',
  name: 'Neon Rain',
  scene: SCENE,
  scheme: 'dark',
  alt: 'A vast vertical megacity at night after rain: on one side a brutalist megatower with balconies, a big LED video screen, vertical neon signs and a noodle bar with steam at its foot, a fire escape and a skytrain overpass; on the other a glass tower whose LED screen changes every minute, a walk-up stacked with neon signboards, vending machines and a distant corporate tower with a crown of lights; a maglev gliding along a viaduct, flying cars in lanes, a patrol drone, searchlights sweeping and soft reflections on the wet street',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
