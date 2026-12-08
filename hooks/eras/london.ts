import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, roundRect, slot, type Hex } from '../kit.js'
import { hm, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/london.js'
import { THUMB } from '../scenes/london-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a clear golden hour on the river. After hours: floodlit stone and lamps on the water.
// Brass is the accent; pillar-box red, enamel green and lamp amber keep their meaning.
const made = makeColors({
  label: 'Westminster Chimes',
  id: 'london',
  roles: {
    accent: '#a8812f', // brass
    danger: '#b8282a', // pillar-box red
    success: '#3f7a4a', // enamel green
    warning: '#c4891c', // gas-lamp amber
    pro: '#4f6390', // slate blue
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dcdeda',
        'surface-1': '#e3e5e1',
        'surface-2': '#eaece8',
        'text-primary': '#181b1c',
        'text-secondary': '#373c3e',
        'text-muted': '#42484b',
      },
    },
    roles: { accent: '#7a5918', danger: '#a32224', success: '#2f6239', warning: '#8c600b', pro: '#3c4f7d' },
    git: { added: '#2f6a3a', removed: '#a3262a', modified: '#86600f' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#17140f',
        'surface-1': '#1e1a14',
        'surface-2': '#25201a',
        'surface-3': '#29231c',
        'text-primary': '#f1e8d6',
        'text-secondary': '#d3c7b0',
        'text-muted': '#aa9e87',
      },
    },
    git: { added: '#86b878', removed: '#e8705f', modified: '#e0aa48' },
  },
  codeTheme: { light: 'github-light', dark: 'gruvbox-dark-medium' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f4eedc',
    'text-user-message': '#17201a',
    'bg-assistant-message': '#ebe4dc',
    'text-assistant-message': '#1c1714',
  },
  dark: {
    'bg-user-message': '#ece3cb',
    'text-user-message': '#17201a',
    'bg-assistant-message': '#2e1a13',
    'text-assistant-message': '#f3e8d5',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a cream enamel sign
// A green enamel border with a lit bevel along its inner edge, a fine inner rule and four
// brass grommets catching the light from the top left. The person's words are dark in both
// modes, so every color here only has to stay light enough to clear 3:1.
const ENAMEL_GREEN: Hex = '#4b7a58'
const ENAMEL_BEVEL: Hex = '#7aa386'
const GROMMET: Hex = '#a8894a'
const GROMMET_LIGHT: Hex = '#e2cf9c'

const GROMMETS: readonly [number, number][] = [
  [10.5, 10.5],
  [109.5, 10.5],
  [10.5, 53.5],
  [109.5, 53.5],
]

const ENAMEL_SIGN: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['sans'],
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 6, color: '#0000002e' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 120, 64, 4), color: 'bg-user-message' },
        { d: frame(0, 0, 120, 64, 4, 3.4), color: ENAMEL_GREEN },
        { d: frame(2.8, 2.8, 114.4, 58.4, 1.8, 0.6), color: ENAMEL_BEVEL },
        { d: frame(6, 6, 108, 52, 1.6, 0.8), color: ENAMEL_GREEN },
        ...GROMMETS.map(([x, y]) => ({ d: circle(x, y, 2.3) + circle(x, y, 1), color: GROMMET })),
        ...GROMMETS.map(([x, y]) => ({ d: circle(x - 0.8, y - 0.8, 0.7), color: GROMMET_LIGHT })),
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a brass-trimmed mahogany panel
// Mahogany by night; by day the panel goes pale and keeps its mahogany frame. The frame,
// the brass rule and the screws sit in the band of tones that clear 3:1 against the dark
// words of light mode and the pale words of dark mode alike.
const MAHOGANY: Hex = '#a0563e'
const MAHOGANY_BEAD: Hex = '#b4664b'
const BRASS: Hex = '#9a7535'
const BRASS_DARK: Hex = '#86652b'

const SCREWS: readonly [number, number, number][] = [
  [9.5, 9.5, 30],
  [54.5, 9.5, 120],
  [9.5, 54.5, 75],
  [54.5, 54.5, 160],
]

const MAHOGANY_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['serif'],
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#00000038' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 4, 2.6), color: MAHOGANY },
        { d: frame(0.9, 0.9, 62.2, 62.2, 3.2, 0.6), color: MAHOGANY_BEAD },
        { d: frame(3.6, 3.6, 56.8, 56.8, 1.6, 0.9), color: BRASS },
        ...SCREWS.flatMap(([x, y, angle]) => [
          { d: circle(x, y, 2.4), color: BRASS },
          { d: slot(x, y, 2.4, angle), color: BRASS_DARK },
        ]),
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a small red enamel chip with a brass stud
const CHIP_RED: Hex = '#a8262a'
const CHIP_EDGE: Hex = '#7e1b1f'

const ENAMEL_CHIP: ThemeToolRule = {
  color: '#f6ecd6',
  fontFamily: ['sans'],
  backgroundColor: CHIP_RED,
  paddingLeft: 24,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 20],
      paths: [
        { d: roundRect(0, 0, 48, 28, 4), color: CHIP_RED },
        { d: 'M0 23H48V24A4 4 0 0 1 44 28H4A4 4 0 0 1 0 24Z', color: CHIP_EDGE },
        { d: frame(2.2, 2.2, 43.6, 19.8, 2.4, 0.7), color: CHIP_EDGE },
        { d: circle(11, 12.5, 3.4), color: '#8a6a30' },
        { d: circle(10.4, 11.9, 2), color: '#a27d3c' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 1 },
  UserMessage: ENAMEL_SIGN,
  AssistantMessage: MAHOGANY_PANEL,
  ToolUse: ENAMEL_CHIP,
}

// ------------------------------------------------------------------ sound: a hand bell, a muffled latch, a gust off the river
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['G5', 'D5'], step: 0.16, gain: 0.15, release: 0.9 }], reverb: 0.3 },
    error: {
      layers: [
        { wave: 'sine', notes: ['E2'], glide: -4, gain: 0.15, release: 0.45, filter: { type: 'lowpass', hz: 600 } },
        { wave: 'brown', gain: 0.22, attack: 0.002, release: 0.1, filter: { type: 'lowpass', hz: 500 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.08, release: 0.9, filter: { type: 'bandpass', hz: 400, to: 2400 } }],
      reverb: 0.3,
    },
    click: {
      layers: [
        { wave: 'bell', notes: ['G4', 'A4', 'B4', 'D5', 'E5', 'G5'], gain: 0.11, release: 0.5, filter: { type: 'lowpass', hz: 3000 } },
      ],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the tower clock
// The only thing that changes is London's time on the Elizabeth Tower's face (the scene draws
// the gilded square surround and the bezel). An opal dial with its iron glazing pattern, a
// minute track and Roman numerals (IV, as on the tower) in a Didone face; Prussian-blue hands
// with a pierced gothic tip, a soft shadow cast down-right by the low sun, and a faint
// reflection on the glass. By night the opal glass is lit from behind. The scene draws the
// tower at 0.8 about its foot (1468, 880), so the face is drawn at that scale on its centre.
// Every point is worked out here: nothing in the layer carries a transform.
const K = 0.8
const CX = 1468
const CY = Number((880 - (880 - 376) * K).toFixed(2))
const u = (v: number) => Number((v * K).toFixed(2))

const CSS =
  // Set on .R, not svg: merged into the scene, this CSS is scoped under the layer's own group.
  '.R{--dial:#f4f2ea;--dial2:#d8d5c8;--ink:#1d2d47;--hand:#16233a;--hshade:.22;--gl:.34}' +
  '@media (prefers-color-scheme:dark){.R{--dial:#fde9bb;--dial2:#e6b062;--ink:#2c2a30;--hand:#17161c;--hshade:.3;--gl:.12}}' +
  '.d0{stop-color:var(--dial)}.d1{stop-color:var(--dial2)}.ik{stroke:var(--ink)}.nm{fill:var(--ink)}.hd{fill:var(--hand)}' +
  '.hs{opacity:var(--hshade)}.gl{opacity:var(--gl)}' +
  `.nm{font-family:Didot,'Bodoni 72','Bodoni MT','Times New Roman',serif;font-size:${u(6.1)}px;text-anchor:middle}`

const NUMERALS = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']

// A hand: a tapered blade with a pierced gothic tip, pointing at `deg` (0 is twelve), so it
// pivots exactly on the dial's centre.
const blade = (deg: number, len: number, width: number, cls: string, dx = 0, dy = 0) => {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const p = (x: number, y: number) => `${(CX + u(dx) + u(x * c - y * s)).toFixed(2)} ${(CY + u(dy) + u(x * s + y * c)).toFixed(2)}`
  const t = -len + 7.5
  const d = -len + 10

  return (
    `<path class="${cls}" fill-rule="evenodd" d="M${p(-width, 5)}L${p(-width * 0.7, t)}L${p(0, -len)}L${p(width * 0.7, t)}L${p(width, 5)}Z` +
    `M${p(0, d)}L${p(-1.3, d + 2.5)}L${p(0, d + 5)}L${p(1.3, d + 2.5)}Z"/>`
  )
}

// The dial's iron glazing: twelve bars out from a small ring to the numeral ring.
const GLAZING = Array.from({ length: 12 }, (_, i) => {
  const a = (i * Math.PI) / 6 + Math.PI / 12
  const p = (r: number) => `${(CX + Math.sin(a) * u(r)).toFixed(1)} ${(CY - Math.cos(a) * u(r)).toFixed(1)}`

  return `M${p(6)}L${p(18.5)}`
}).join('')

// A ring of the dial, centred on the face.
const ring = (r: number, width: number, extra = '') =>
  `<circle class="ik" cx="${CX}" cy="${CY}" r="${u(r)}" fill="none" stroke-width="${u(width)}"${extra}/>`

const clockFace = (time: string) => {
  const [h, m] = hm(time)
  const hourDeg = ((h % 12) + m / 60) * 30
  const minuteDeg = m * 6
  const minuteGap = ((2 * Math.PI * u(29.7)) / 60 - u(0.5)).toFixed(3)
  const numerals = NUMERALS.map((label, i) => {
    const a = (i * Math.PI) / 6
    // wide numerals at the sides sit a little further in, clear of the minute track
    const r = u(23.6 - (label.length - 1) * 0.9 * Math.abs(Math.sin(a)))
    const x = CX + Math.sin(a) * r
    const y = CY - Math.cos(a) * r + u(2.1)

    return `<text class="nm" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${label}</text>`
  }).join('')

  return (
    `<defs><radialGradient id="dl" cx=".46" cy=".42" r=".62"><stop class="d0" offset=".5"/><stop class="d1" offset="1"/></radialGradient>` +
    `<linearGradient id="dg" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
    `<circle cx="${CX}" cy="${CY}" r="${u(32)}" fill="url(#dl)"/>` +
    ring(31.3, 0.7) +
    ring(29.7, 2.2, ` stroke-dasharray="${u(0.5)} ${minuteGap}" stroke-dashoffset="${u(0.25)}" opacity=".7"`) +
    ring(28.3, 0.5, ' opacity=".7"') +
    numerals +
    ring(18.5, 0.5, ' opacity=".45"') +
    ring(6, 0.5, ' opacity=".35"') +
    `<path class="ik" d="${GLAZING}" fill="none" stroke-width="${u(0.45)}" opacity=".3"/>` +
    // the hands' shadows on the dial, then the hands
    `<g class="hs">${blade(hourDeg, 16, 2, 'hd', 1, 1.5)}${blade(minuteDeg, 26, 1.4, 'hd', 1.3, 2)}</g>` +
    blade(hourDeg, 16, 2, 'hd') +
    blade(minuteDeg, 26, 1.4, 'hd') +
    `<circle class="hd" cx="${CX}" cy="${CY}" r="${u(2.5)}"/><circle cx="${CX - u(0.5)}" cy="${CY - u(0.5)}" r="${u(0.9)}" fill="#c9a45a"/>` +
    // a soft reflection on the glass, upper left
    `<path class="gl" d="M${CX - u(28)} ${CY - u(3)}A${u(28)} ${u(28)} 0 0 1 ${CX + u(5)} ${CY - u(28)}A${u(33)} ${u(33)} 0 0 0 ${CX - u(28)} ${CY - u(3)}Z" fill="url(#dg)"/>`
  )
}

// London's own time on London's tower. The layer holds nothing else.
const live = (s: Live): string => layer(`<g class="R">${clockFace(s.local)}</g>`, CSS)

export const ERA: Era = {
  id: 'london',
  band: 'cities',
  label: 'London',
  short: 'London',
  name: 'Westminster Chimes',
  scene: SCENE,
  alt: 'Westminster across the Thames under a high, wind-drawn deck of cloud: the Elizabeth Tower in honey limestone with its gilded dial showing the time in London, the Palace of Westminster and the Victoria Tower with its flag behind it, Westminster Bridge with green iron arches and lamps and a red double-decker crossing slowly; on the far bank the giant observation wheel turning before County Hall, plane trees and a riverboat, and the dome and towers of the City rising beyond; an airliner and gulls cross the sky',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
