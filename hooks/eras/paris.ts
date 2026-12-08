import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, roundRect, type Hex } from '../kit.js'
import { hm, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/paris.js'
import { THUMB } from '../scenes/paris-thumb.js'

// ------------------------------------------------------------------ palette
// Daylight: a soft morning in cream, sage and gold. Evening: a blue-violet sky over a lit cafe.
// Art Nouveau green is the accent; gilt, tomato red and ochre keep their meanings.
const made = makeColors({
  label: 'Cafe Nouveau',
  id: 'paris',
  roles: {
    accent: '#3a7a5e', // Art Nouveau green
    danger: '#b0362c', // tomato red
    success: '#55803a', // leaf green
    warning: '#b98318', // ochre
    pro: '#5c5aa8', // evening violet
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e8e4d8',
        'surface-1': '#ede9de',
        'surface-2': '#f2efe6',
        'text-primary': '#1b1c17',
        'text-secondary': '#393a32',
        'text-muted': '#44453c',
      },
    },
    roles: { accent: '#2b604a', danger: '#9e2c23', success: '#3f652a', warning: '#86600f', pro: '#45438a' },
    git: { added: '#3a6a2c', removed: '#a0302a', modified: '#86600f' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#18161f',
        'surface-1': '#1e1c27',
        'surface-2': '#25232f',
        'surface-3': '#2a2735',
        'text-primary': '#f1ebdd',
        'text-secondary': '#d2cbbb',
        'text-muted': '#a9a293',
      },
    },
    git: { added: '#8fbf7a', removed: '#ee7a66', modified: '#e2b04c' },
  },
  codeTheme: { light: 'github-light', dark: 'gruvbox-dark-medium' },
})

// The person writes on a cream card in both modes; Claude answers on a pale sage panel by day and a
// dark green one by night.
const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f4efe0',
    'text-user-message': '#1d1e17',
    'bg-assistant-message': '#e6ede4',
    'text-assistant-message': '#1a261f',
  },
  dark: {
    'bg-user-message': '#ece4cf',
    'text-user-message': '#1d1e17',
    'bg-assistant-message': '#22382c',
    'text-assistant-message': '#f2ead6',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: an Art Nouveau card
// Cream stock, a fine gilt rule, and in each corner a gilt whiplash blade with a green tendril
// inside it. The person's words are dark in both modes, so every color here is light enough.
const GILT: Hex = '#b8954a'
const GILT_RULE: Hex = '#c9a95e'
const TENDRIL: Hex = '#6f9a7c'
const CARD_W = 120
const CARD_H = 72

// The top-left corner, drawn once in absolute M/C/Z commands, then mirrored into the others.
const BLADE = 'M3.4 25.5C3.4 12 11 4 25.5 3.4C13 6.4 6.8 12.6 5.8 25.5Z'
const TENDRIL_D = 'M7.4 18.6C8.2 11.6 11.8 8.2 18.6 7.4C13.4 9.8 10.4 12.6 8.8 18.8Z'
const BUDS: readonly [number, number, number][] = [
  [25.6, 3.6, 1.3],
  [3.6, 25.6, 1.3],
  [19, 7.3, 0.9],
  [7.3, 19, 0.9],
]

const mirror = (d: string, fx: boolean, fy: boolean) =>
  d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x: string, y: string) => {
    const nx = fx ? CARD_W - Number(x) : Number(x)
    const ny = fy ? CARD_H - Number(y) : Number(y)
    return `${+nx.toFixed(2)} ${+ny.toFixed(2)}`
  })

const CORNERS: readonly [boolean, boolean][] = [
  [false, false],
  [true, false],
  [false, true],
  [true, true],
]

const NOUVEAU_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['serif'],
  paddingX: 26,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#0000002a' },
  fill: {
    vector: {
      viewBox: [CARD_W, CARD_H],
      slice: 28,
      paths: [
        { d: roundRect(0, 0, CARD_W, CARD_H, 5), color: 'bg-user-message' },
        { d: frame(2.6, 2.6, CARD_W - 5.2, CARD_H - 5.2, 3, 0.7), color: GILT_RULE },
        ...CORNERS.map(([fx, fy]) => ({ d: mirror(BLADE, fx, fy), color: GILT })),
        ...CORNERS.map(([fx, fy]) => ({ d: mirror(TENDRIL_D, fx, fy), color: TENDRIL })),
        ...CORNERS.flatMap(([fx, fy]) =>
          BUDS.map(([x, y, r]) => ({ d: circle(fx ? CARD_W - x : x, fy ? CARD_H - y : y, r), color: GILT })),
        ),
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a green-framed panel with gold rules
// Pale sage by day, lacquered green by night, framed in a mid green with a lighter bevel and a gilt
// double rule with small diamond fleurons at its corners. Every frame color is a mid-tone that clears
// 3:1 against the words in both modes (dark by day, cream by night).
const PANEL_EDGE: Hex = '#557f68'
const PANEL_BEVEL: Hex = '#638a74'
const RULE: Hex = '#9c7b3c'
const RULE_FINE: Hex = '#8f7136'

const fleuron = (x: number, y: number) => `M${x} ${y - 2.6}L${x + 2.6} ${y}L${x} ${y + 2.6}L${x - 2.6} ${y}Z`

const GREEN_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 24,
  paddingTop: 18,
  paddingBottom: 16,
  shadow: { y: 2, blur: 8, color: '#00000040' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 4), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 4, 2.2), color: PANEL_EDGE },
        { d: frame(2.2, 2.2, 59.6, 59.6, 2.6, 0.5), color: PANEL_BEVEL },
        { d: frame(5, 5, 54, 54, 1.4, 0.9), color: RULE },
        { d: frame(7.4, 7.4, 49.2, 49.2, 1, 0.5), color: RULE_FINE },
        { d: fleuron(5.45, 5.45) + fleuron(58.55, 5.45) + fleuron(5.45, 58.55) + fleuron(58.55, 58.55), color: RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a brass cafe token
const BRASS: Hex = '#b8964f'
const BRASS_EDGE: Hex = '#9a7a38'
const BRASS_DEEP: Hex = '#8c6c2c'
const BRASS_FACE: Hex = '#c9a85e'
const BRASS_LIGHT: Hex = '#e2c47e'

const CAFE_TOKEN: ThemeToolRule = {
  color: '#231a0c',
  fontFamily: ['sans'],
  backgroundColor: BRASS,
  paddingLeft: 28,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000038' },
  fill: {
    vector: {
      viewBox: [56, 28],
      slice: [8, 8, 8, 26],
      paths: [
        { d: roundRect(0, 0, 56, 28, 7), color: BRASS },
        { d: 'M0 22H56V21A7 7 0 0 1 49 28H7A7 7 0 0 1 0 21Z', color: BRASS_EDGE },
        { d: 'M5 2H51V2.9H5Z', color: BRASS_LIGHT },
        // the token: a milled rim, a struck face, a light catching its upper left, a centre hole
        { d: circle(13, 13.4, 7.6), color: BRASS_DEEP },
        { d: circle(13, 13.4, 6), color: BRASS_FACE },
        { d: 'M8.4 11.6A5 5 0 0 1 14.8 8.6A6.6 6.6 0 0 0 8.4 11.6Z', color: BRASS_LIGHT },
        { d: circle(13, 13.4, 1.5), color: BRASS_DEEP },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 0.5 },
  UserMessage: NOUVEAU_CARD,
  AssistantMessage: GREEN_PANEL,
  ToolUse: CAFE_TOKEN,
}

// ------------------------------------------------------------------ sound: a door bell, a cup, a page turned
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['E6', 'E6'], step: 0.11, gain: 0.12, release: 0.6 }], reverb: 0.25 },
    error: {
      layers: [
        { wave: 'sine', notes: ['D2'], glide: -3, gain: 0.14, release: 0.4, filter: { type: 'lowpass', hz: 700 } },
        { wave: 'brown', gain: 0.2, attack: 0.002, release: 0.08, filter: { type: 'lowpass', hz: 600 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.14, attack: 0.06, release: 0.7, filter: { type: 'bandpass', hz: 900, to: 3200 } }],
      reverb: 0.2,
    },
    click: {
      layers: [
        { wave: 'bell', notes: ['F5', 'G5', 'A5', 'C6', 'D6', 'F6'], gain: 0.09, release: 0.35, filter: { type: 'lowpass', hz: 4200 } },
      ],
      reverb: 0.2,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the cafe's corner clock
// The only thing that changes is Paris's time on the cafe's clock (the scene draws the iron arm and
// the gilt case, centred at 1426,672, its bezel r 27). A white enamel dial (r 25) with Arabic numerals
// in a Didone face, a minute track, and Breguet hands with their hollow moons, casting a soft shadow
// down-right. Lit at night. The dial was drawn at r 29.6, so every length is scaled by K, and every
// point is written out (no transforms), so the hands pivot exactly on the dial's centre.
const K = 25 / 29.6
const CX = 1426
const CY = 672
const u = (v: number) => Number((v * K).toFixed(2))

const CSS =
  // Set on .R, not svg: merged into the scene, this CSS is scoped under the layer's own group.
  '.R{--dial:#f7f5ee;--dial2:#dcd8cb;--ink:#22231e;--hand:#1a1b18;--hshade:.2;--gl:.32}' +
  '@media (prefers-color-scheme:dark){.R{--dial:#fdebc2;--dial2:#e6b360;--ink:#3d2a12;--hand:#22160a;--hshade:.28;--gl:.12}}' +
  '.d0{stop-color:var(--dial)}.d1{stop-color:var(--dial2)}.ik{stroke:var(--ink)}.hd{fill:var(--hand)}.hds{stroke:var(--hand)}' +
  '.hs{opacity:var(--hshade)}.gl{opacity:var(--gl)}' +
  `.nm{fill:var(--ink);font-family:Didot,'Bodoni 72','Bodoni MT','Times New Roman',serif;font-size:${u(6.6)}px;text-anchor:middle}`

// A Breguet hand pointing at `deg` (0 is twelve): a tapered blade, a hollow moon, a fine point.
const breguet = (deg: number, len: number, width: number, dx = 0, dy = 0) => {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const p = (x: number, y: number) => `${(CX + u(dx) + u(x * c - y * s)).toFixed(2)} ${(CY + u(dy) + u(x * s + y * c)).toFixed(2)}`
  const moon = len - 7
  const mx = CX + u(dx) + u(moon * s)
  const my = CY + u(dy) - u(moon * c)

  return (
    `<path class="hd" d="M${p(-width, 4)}L${p(-width * 0.45, -moon + 2.4)}L${p(width * 0.45, -moon + 2.4)}L${p(width, 4)}Z` +
    `M${p(-0.7, -moon - 2.4)}L${p(0, -len)}L${p(0.7, -moon - 2.4)}Z"/>` +
    `<circle class="hds" cx="${mx.toFixed(2)}" cy="${my.toFixed(2)}" r="${u(2.2)}" fill="none" stroke-width="${u(1)}"/>`
  )
}

// A ring of the dial, centred on the face.
const ring = (r: number, width: number, extra = '') =>
  `<circle class="ik" cx="${CX}" cy="${CY}" r="${u(r)}" fill="none" stroke-width="${u(width)}"${extra}/>`

const clockFace = (time: string) => {
  const [h, m] = hm(time)
  const hourDeg = ((h % 12) + m / 60) * 30
  const minuteDeg = m * 6
  const minuteGap = ((2 * Math.PI * u(27.4)) / 60 - u(0.5)).toFixed(3)
  const numerals = Array.from({ length: 12 }, (_, i) => {
    const a = ((i + 1) * Math.PI) / 6
    const r = u(21.4)
    return `<text class="nm" x="${(CX + Math.sin(a) * r).toFixed(1)}" y="${(CY - Math.cos(a) * r + u(2.3)).toFixed(1)}">${i + 1}</text>`
  }).join('')

  return (
    `<defs><radialGradient id="dl" cx=".46" cy=".42" r=".62"><stop class="d0" offset=".5"/><stop class="d1" offset="1"/></radialGradient>` +
    `<linearGradient id="dg" x1="0" y1="0" x2=".7" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>` +
    `<circle cx="${CX}" cy="${CY}" r="${u(29.6)}" fill="url(#dl)"/>` +
    ring(27.4, 1.8, ` stroke-dasharray="${u(0.5)} ${minuteGap}" stroke-dashoffset="${u(0.25)}" opacity=".7"`) +
    ring(28.4, 0.5, ' opacity=".7"') +
    ring(26.4, 0.5, ' opacity=".7"') +
    numerals +
    `<g class="hs">${breguet(hourDeg, 16, 1.7, 1, 1.5)}${breguet(minuteDeg, 24, 1.3, 1.3, 2)}</g>` +
    breguet(hourDeg, 16, 1.7) +
    breguet(minuteDeg, 24, 1.3) +
    `<circle class="hd" cx="${CX}" cy="${CY}" r="${u(2.3)}"/><circle cx="${CX}" cy="${CY}" r="${u(0.8)}" fill="#c9a45a"/>` +
    `<path class="gl" d="M${CX - u(26)} ${CY - u(3)}A${u(26)} ${u(26)} 0 0 1 ${CX + u(4)} ${CY - u(26)}A${u(31)} ${u(31)} 0 0 0 ${CX - u(26)} ${CY - u(3)}Z" fill="url(#dg)"/>`
  )
}

// Paris's own time on the cafe's clock. The layer holds nothing else.
const live = (s: Live): string => layer(`<g class="R">${clockFace(s.local)}</g>`, CSS)

export const ERA: Era = {
  id: 'paris',
  band: 'cities',
  label: 'Paris',
  short: 'Paris',
  name: 'Café Nouveau',
  scene: SCENE,
  alt: "A Paris quai on a spring morning or a blue starlit evening. Across the Seine the Eiffel Tower stands in bronze-brown lattice on its stone piers (floodlit a steady gold at night), cream buildings with zinc roofs and plane trees line the far bank, and Sacré-Cœur shines white on Montmartre far off. On our side a plane tree, a green Wallace fountain and the bouquinistes' boxes standing on the parapet; on the right a Haussmann corner with geraniums on its iron balconies over a café with a gilded fascia, a red-and-cream awning, a corner clock showing the time in Paris, a bistro table with a steaming cup between rattan chairs, and a Morris column at the kerb. A bateau-mouche glides by, a classic car passes, pigeons glide over.",
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  thumb: THUMB,
}
