import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { type Live, hand, layer } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/riviera.js'
import { THUMB } from '../scenes/riviera-thumb.js'

// ------------------------------------------------------------------ palette
// Day: sun on pale stucco and limestone over a cobalt sea, bougainvillea and lemons overhead.
// Night: the same terrace on a warm summer night, the village windows lit along the cliff.
const made = makeColors({
  label: 'Costiera Amalfitana',
  roles: {
    accent: '#c8604a', // awning coral
    danger: '#b3261e', // signal red
    success: '#4f7a3a', // lemon leaf
    warning: '#c48a1a', // lemon rind, deepened
    pro: '#2f6b93', // the sea
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#eee6d9',
        'surface-1': '#f3ede3',
        'surface-2': '#f8f4ec',
        'text-primary': '#1f1a17',
        'text-secondary': '#463d36',
        'text-muted': '#514741',
      },
    },
    roles: { accent: '#a8452f', danger: '#a01f19', success: '#3f6a2c', warning: '#8a5f0c', pro: '#245a80' },
    git: { added: '#3f6a2c', removed: '#a01f19', modified: '#8a5f0c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#221c1b',
        'surface-1': '#2a2322',
        'surface-2': '#322a28',
        'surface-3': '#372e2c',
        'text-primary': '#f4ece2',
        'text-secondary': '#d6cbbd',
        'text-muted': '#ab9f92',
      },
    },
    git: { added: '#8fbf6a', removed: '#e8705a', modified: '#e2ac44' },
  },
  codeTheme: { light: 'one-light', dark: 'material-theme-ocean' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fbf6ec',
    'text-user-message': '#2a1f19',
    'bg-assistant-message': '#f1eee7',
    'text-assistant-message': '#1d1a17',
  },
  dark: {
    'bg-user-message': '#efe5d2',
    'text-user-message': '#2a1f19',
    'bg-assistant-message': '#22302f',
    'text-assistant-message': '#eef0ea',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a cafe receipt with a coral band
// The receipt stays cream in both modes, so its ink is dark in both; every trim clears 3:1 against it.
const CORAL: Hex = '#c8664e'
const RULE: Hex = '#a8957c'

const RECEIPT: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingTop: 22,
  paddingBottom: 20,
  paddingX: 22,
  shadow: { y: 2, blur: 6, color: '#2a120833' },
  fill: {
    vector: {
      viewBox: [80, 64],
      slice: [16, 12, 14, 12],
      paths: [
        { d: roundRect(0, 0, 80, 64, 2), color: 'bg-user-message' },
        // the printed coral band and its hairline
        { d: 'M2 0H78A2 2 0 0 1 80 2V5H0V2A2 2 0 0 1 2 0Z', color: CORAL },
        { d: rect(6, 7.6, 68, 0.6), color: CORAL },
        // the closing double rule above the tear
        { d: rect(6, 57.2, 68, 0.6) + rect(6, 59, 68, 0.6), color: RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: an enamel sign with a chrome rule
// Mid-grey chrome: it clears 3:1 against the dark ink of the ivory panel and the pale ink of the sea-green one.
const CHROME: Hex = '#7a848a'
const CHROME_DEEP: Hex = '#646d73'

const SCREWS: readonly [number, number][] = [
  [7, 7],
  [57, 7],
  [7, 57],
  [57, 57],
]

const ENAMEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 24,
  paddingTop: 22,
  paddingBottom: 18,
  shadow: { y: 2, blur: 7, color: '#1e100c40' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 16,
      paths: [
        { d: roundRect(0, 0, 64, 64, 6), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 6, 1), color: CHROME },
        // the chrome rule across the top
        { d: rect(13, 6.2, 38, 1.4), color: CHROME },
        { d: rect(13, 7.6, 38, 0.8), color: CHROME_DEEP },
        ...SCREWS.flatMap(([x, y]) => [
          { d: circle(x, y, 2), color: CHROME },
          { d: rect(x - 1.3, y - 0.3, 2.6, 0.6), color: CHROME_DEEP },
        ]),
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a terrazzo chip in a brass rim
const TERRAZZO: Hex = '#d9cfbf'
const BRASS: Hex = '#b08a4e'

// marble chips, kept to the end columns of the nine-slice so they never stretch sideways
const CHIPS: readonly [number, number, number, Hex][] = [
  [4, 7, 1.1, '#b8a890'],
  [7.4, 15, 0.9, '#c98f74'],
  [3.6, 18.4, 0.7, '#94a8aa'],
  [6.6, 5, 0.6, '#efe8dc'],
  [43.4, 6.4, 1, '#94a8aa'],
  [40.8, 16.6, 1.1, '#b8a890'],
  [44.4, 18.6, 0.7, '#c98f74'],
  [41.2, 9.6, 0.6, '#efe8dc'],
]

const CHIP: ThemeToolRule = {
  color: '#2a221c',
  fontFamily: ['mono'],
  backgroundColor: TERRAZZO,
  paddingX: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#2a120840' },
  fill: {
    vector: {
      viewBox: [48, 24],
      slice: [6, 10, 6, 10],
      paths: [
        { d: roundRect(0, 0, 48, 24, 5), color: TERRAZZO },
        ...CHIPS.map(([x, y, r, color]) => ({ d: circle(x, y, r), color })),
        { d: frame(0, 0, 48, 24, 5, 1), color: BRASS },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 1.2 },
  UserMessage: RECEIPT,
  AssistantMessage: ENAMEL,
  ToolUse: CHIP,
}

// ------------------------------------------------------------------ sound: a vibraphone, a porcelain cup
const NINTH = ['C4', 'E4', 'G4', 'B4', 'D5', 'E5', 'G5', 'B5']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'sine', notes: ['E5', 'B5'], step: 0.14, gain: 0.18, attack: 0.004, release: 0.7 }], reverb: 0.35 },
    error: {
      layers: [
        { wave: 'triangle', notes: ['E3'], glide: -2, gain: 0.15, release: 0.5, filter: { type: 'lowpass', hz: 700 } },
        { wave: 'brown', gain: 0.16, attack: 0.002, release: 0.08, filter: { type: 'lowpass', hz: 600 } },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.25, release: 1.0, filter: { type: 'bandpass', hz: 500, to: 1800 } }],
      reverb: 0.35,
    },
    click: {
      layers: [
        { wave: 'white', gain: 0.12, attack: 0.001, release: 0.02, filter: { type: 'bandpass', hz: 4200 } },
        { wave: 'bell', notes: NINTH, gain: 0.1, attack: 0.002, release: 0.6 },
      ],
      reverb: 0.3,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the bell tower clock's hands
// The clock is set in the church's bell tower, high in the village on the left (scene coordinates);
// its face is lit at night and its hands show the time in Italy.
const CX = 72
const CY = 500

// A tapered iron hand pointing up from the centre, turned to its angle.
const baton = (angle: number, length: number, tail: number, width: number): string =>
  `<path d="M${CX - width} ${CY + tail}L${CX - width * 0.45} ${CY - length}H${CX + width * 0.45}L${CX + width} ${CY + tail}Z" transform="rotate(${angle.toFixed(1)} ${CX} ${CY})"/>`

const hands = (time: string): string => {
  const pair = baton(hand(time, 'hour'), 6.5, 2, 1.4) + baton(hand(time, 'minute'), 9.5, 2.4, 1)

  return `<g class="hs" transform="translate(.5 .8)">${pair}</g><g class="hk">${pair}</g><circle cx="${CX}" cy="${CY}" r="1.4" class="hk"/>`
}

// Plain rules (no custom properties): the layer is merged into the scene and its CSS scoped to it.
const LIVE_CSS =
  '.hk{fill:#1d1a17}.hs{fill:#1e0c04;opacity:.25}' +
  '@media (prefers-color-scheme:dark){.hk{fill:#17130f}.hs{opacity:.3}}'

const live = (s: Live): string => layer(`<g class="L">${hands(s.local)}</g>`, LIVE_CSS)

// ------------------------------------------------------------------ the sky layer: cloud, stars and moon
// Drawn behind the art in place of the scene's sky mark (scratchpad gen_riviera.py), so the hill, the arch
// and the stacks stand in front of it. Day and night follow the light or dark mode, as the scene does.
// The clouds: a thin streak high up and a fair-weather cumulus with a small one beside it, in the right
// gutter over the stacks. Only their outlines are drawn; the filter builds each from noise inside it: a
// ragged edge, a shaded body and base, the sunlit crowns toward the upper left with a bright rim. They
// hold still. By night: stars over the sea, and the moon high at the upper left, beside the mountain's shoulder
// (it goes with the left side art, so it keeps its place by the ridge in every window).
const STREAK = 'M1374 216A23 23 0 0 1 1414 198A23 23 0 0 1 1454 193A26 26 0 0 1 1494 197A29 29 0 0 1 1534 198A29 29 0 0 1 1574 216Z'
const CUMULUS =
  'M1250 338A31 31 0 0 1 1290 297A28 28 0 0 1 1330 286A24 24 0 0 1 1370 285A24 24 0 0 1 1410 276A26 26 0 0 1 1450 302A26 26 0 0 1 1490 338Z' +
  'M1475 380A19 19 0 0 1 1502 357A16 16 0 0 1 1530 352A17 17 0 0 1 1558 364A17 17 0 0 1 1585 380Z'
const STARS =
  'M1290 228h1.6v1.6h-1.6zM1282 449h2.2v2.2h-2.2zM1463 390h1.6v1.6h-1.6zM1270 445h1.2v1.2h-1.2zM1421 417h1.2v1.2h-1.2zM1578 424h1.6v1.6h-1.6z' +
  'M1591 313h1.2v1.2h-1.2zM1384 211h1.2v1.2h-1.2zM1235 200h2.2v2.2h-2.2zM1573 306h2.2v2.2h-2.2zM1593 210h1.6v1.6h-1.6zM1446 449h1.6v1.6h-1.6z' +
  'M1398 314h1.6v1.6h-1.6zM1457 344h1.2v1.2h-1.2zM1435 247h1.6v1.6h-1.6zM1544 347h1.2v1.2h-1.2zM1392 452h2.2v2.2h-2.2zM1481 293h1.6v1.6h-1.6z' +
  'M1367 451h2.2v2.2h-2.2zM1523 213h2.2v2.2h-2.2z'
// a few more over the hill's ridge, round the moon
const LEFT_STARS = 'M336 186h1.6v1.6h-1.6zM352 64h1.2v1.2h-1.2zM348 232h1.2v1.2h-1.2z'
// The moon: a pale disc, lit a little warmer toward the upper left, with its faint grey seas. (Its stops are
// coloured inline: the scene's own stylesheet colours every stop by its colour class.)
const MOON =
  '<circle cx="330" cy="112" r="13" fill="url(#mn)"/>' +
  '<path d="M324 106c3-2.4 7-1.6 8 1.6s-3.2 4.8-6.4 4-3.2-4-1.6-5.6ZM333 116c2.4-.8 4.8.8 4 3.2s-4 2.4-4.8 0Z" fill="#a8a28f" opacity=".35"/>'

const SKY_DEFS =
  '<defs><radialGradient id="mn" cx=".42" cy=".4" r=".62"><stop offset="0" style="stop-color:#fffaea"/><stop offset=".7" style="stop-color:#f1e9d2"/><stop offset="1" style="stop-color:#d9d0b6"/></radialGradient>' +
  '<filter id="cq" y="-30%" height="160%" color-interpolation-filters="sRGB">' +
  '<feTurbulence type="fractalNoise" baseFrequency=".017 .034" numOctaves="4" seed="8" result="n"/><feGaussianBlur in="SourceAlpha" stdDeviation="9 4" result="e"/>' +
  '<feComposite in="n" in2="e" operator="arithmetic" k2="5" k3="3.75" k4="-4.25" result="a"/>' +
  '<feComposite in="n" in2="e" operator="arithmetic" k2="5" k3="3.75" k4="-4.85"/><feOffset dx="-4" dy="-7"/><feComposite in2="a" operator="in"/><feGaussianBlur stdDeviation="4" result="h"/>' +
  '<feComposite in="n" in2="e" operator="arithmetic" k2="5" k3="3.75" k4="-5.3"/><feOffset dx="-7" dy="-11"/><feComposite in2="a" operator="in"/><feGaussianBlur stdDeviation="2" result="l"/>' +
  '<feOffset in="a" dx="5" dy="8"/><feComposite in="a" operator="out" result="r"/>' +
  '<feFlood class="qs"/><feComposite in2="a" operator="in" result="s"/><feFlood class="qm"/><feComposite in2="h" operator="in" result="m"/>' +
  '<feFlood class="qw"/><feComposite in2="l" operator="in" result="w"/><feFlood class="qw"/><feComposite in2="r" operator="in"/>' +
  '<feMerge><feMergeNode in="s"/><feMergeNode in="m"/><feMergeNode in="w"/><feMergeNode/></feMerge></filter></defs>'

const SKY_CSS =
  '.qs{flood-color:#b7cde4}.qm{flood-color:#e6eef7}.qw{flood-color:#fff}.n{opacity:0}' +
  '@media (prefers-color-scheme:dark){.qs{flood-color:#1a2252}.qm{flood-color:#283166}.qw{flood-color:#46508a}.n{opacity:1}.cl{opacity:.85}}'

const sky = (): string =>
  layer(
    SKY_DEFS +
      `<g class="R"><g class="cl"><g filter="url(#cq)" opacity=".7"><path d="${STREAK}"/></g><g filter="url(#cq)"><path d="${CUMULUS}"/></g></g>` +
      `<path class="n" d="${STARS}" fill="#f6e8c2"/></g>` +
      `<g class="L"><g class="n"><path d="${LEFT_STARS}" fill="#f6e8c2"/>${MOON}</g></g>`,
    SKY_CSS,
  )

export const ERA: Era = {
  id: 'riviera',
  band: 'world',
  label: 'Coastal Italy',
  short: 'Amalfi',
  name: 'Costiera Amalfitana',
  scene: SCENE,
  thumb: THUMB,
  alt: 'The Amalfi coast from a cliff terrace: a village of pastel stucco houses stepping up under a rugged limestone mountain, its lower slopes terraced with lemon groves and a mule path zigzagging up to a white chapel, cypresses and umbrella pines, with striped umbrellas on a roof terrace and a church whose bell tower clock shows the time beside its green and yellow majolica dome; across the cobalt sea, under a few soft clouds (by night stars and a moon beside the mountain), three great limestone stacks rise from turquoise water, the middle one pierced by an arch with a gozzo moored in it, while gozzi bob at anchor and a ferry crosses; on the terrace a scooter is parked and a wrought iron cafe table holds limoncello, under a stone arch hung with bougainvillea and a timber pergola of lemons',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  sky,
}
