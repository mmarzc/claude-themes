import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { type Live, hand, layer } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/ancientrome.js'
import { THUMB } from '../scenes/ancientrome-thumb.js'

// ------------------------------------------------------------------ palette
// The Forum in its day: white marble and warm travertine under a deep Roman blue, imperial
// purple, crimson and gilt. Night: the marble pale under the moon, the sky a deep lapis.
const made = makeColors({
  label: 'Forum Romanum',
  roles: {
    accent: '#7a2a5e', // Tyrian purple
    danger: '#b3242a', // a legion's crimson
    success: '#4f7a34', // laurel
    warning: '#b8861c', // gilt bronze
    pro: '#2f5c9a', // lapis, the temple's pediment
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ede6d8',
        'surface-1': '#f2ece0',
        'surface-2': '#f7f3ea',
        'text-primary': '#1e1810',
        'text-secondary': '#42372a',
        'text-muted': '#53473a',
      },
    },
    roles: { accent: '#6a2050', danger: '#a01f24', success: '#3f6328', warning: '#86600c', pro: '#24497e' },
    git: { added: '#3f6328', removed: '#a01f24', modified: '#86600c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#121726',
        'surface-1': '#181e30',
        'surface-2': '#1e2538',
        'surface-3': '#232a3f',
        'text-primary': '#eef0f6',
        'text-secondary': '#d0d4e2',
        'text-muted': '#a8aec2',
      },
    },
    git: { added: '#93c27a', removed: '#ee7a72', modified: '#e5b55a' },
  },
  codeTheme: { light: 'solarized-light', dark: 'tokyo-night' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#ecdba8',
    'text-user-message': '#2a1d0c',
    'bg-assistant-message': '#f7f3eb',
    'text-assistant-message': '#1e1810',
  },
  dark: {
    'bg-user-message': '#e2cd92',
    'text-user-message': '#2a1d0c',
    'bg-assistant-message': '#1f2537',
    'text-assistant-message': '#eef0f6',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a wax tablet in its wooden frame
// Honey-coloured beeswax in a boxwood frame, lit from the upper left, with bronze pins at the hinge
// side. The wax stays pale in both modes, so its ink is dark in both; every color clears 3:1 against it.
const WOOD: Hex = '#b48450'
const WOOD_LIT: Hex = '#d6ad74'
const WOOD_GRAIN: Hex = '#c99a62'
const PIN_GILT: Hex = '#d9b46a'

const WAX_TABLET: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['serif'],
  paddingTop: 18,
  paddingBottom: 16,
  paddingLeft: 24,
  paddingRight: 20,
  shadow: { y: 2, blur: 6, color: '#2a180838' },
  fill: {
    vector: {
      viewBox: [160, 64],
      slice: [12, 12, 12, 14],
      paths: [
        { d: roundRect(0, 0, 160, 64, 3), color: WOOD },
        // the frame's lit top and left edges, a little grain along the long sides
        { d: rect(1.2, 1, 157.6, 1.4) + rect(1, 1.2, 1.4, 61.6), color: WOOD_LIT },
        { d: rect(16, 2.8, 128, 0.6) + rect(24, 60.6, 120, 0.6), color: WOOD_GRAIN },
        // the sunken wax
        { d: roundRect(5.5, 5, 149, 54, 1.4), color: 'bg-user-message' },
        // bronze pins that hold the leaves together, one in each corner of the hinge side
        { d: circle(2.9, 8, 1.3) + circle(2.9, 56, 1.3), color: PIN_GILT },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a marble inscription panel
// A white marble slab with a moulded edge and a gilt hairline; ivy-leaf stops, the hedera of Roman
// inscriptions, painted in minium red in its corners. Mid-tones that clear 3:1 against the dark ink
// of the light slab and the pale ink of the dark one.
const MARBLE_EDGE: Hex = '#857f78'
const GILT_LINE: Hex = '#a07838'
const MINIUM: Hex = '#b8573f'

// An ivy leaf about 5.6 units long pointing along (dx, dy) from its stem at (x, y).
const hedera = (x: number, y: number, dx: number, dy: number): string => {
  const p = (a: number, b: number) => `${(x + dx * a - dy * b).toFixed(2)} ${(y + dy * a + dx * b).toFixed(2)}`

  return `M${p(0, 0)}C${p(1.2, 1.6)} ${p(2.6, 2.6)} ${p(3.6, 1.8)}C${p(4.6, 1)} ${p(5, 0.4)} ${p(5.6, 0)}C${p(5, -0.4)} ${p(4.6, -1)} ${p(3.6, -1.8)}C${p(2.6, -2.6)} ${p(1.2, -1.6)} ${p(0, 0)}Z`
}

const R2 = Math.SQRT1_2

const INSCRIPTION: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['serif'],
  paddingX: 26,
  paddingTop: 20,
  paddingBottom: 18,
  shadow: { y: 2, blur: 7, color: '#1a120a40' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 18,
      paths: [
        { d: roundRect(0, 0, 64, 64, 1.5), color: 'bg-assistant-message' },
        { d: frame(0, 0, 64, 64, 1.5, 1.3), color: MARBLE_EDGE },
        { d: frame(4, 4, 56, 56, 0.4, 0.6), color: GILT_LINE },
        {
          d: hedera(7.5, 7.5, R2, R2) + hedera(56.5, 7.5, -R2, R2) + hedera(7.5, 56.5, R2, -R2) + hedera(56.5, 56.5, -R2, -R2),
          color: MINIUM,
        },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a riveted bronze tag
// A cast-bronze label plate, its bevel lit along the top, two rivets at its head and an engraved rule.
const BRONZE: Hex = '#d2a962'
const BRONZE_EDGE: Hex = '#a07a40'
const BRONZE_LIT: Hex = '#efd59a'
const RIVET: Hex = '#9a743a'

const BRONZE_TAG: ThemeToolRule = {
  color: '#24170a',
  fontFamily: ['mono'],
  backgroundColor: BRONZE,
  paddingLeft: 26,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#2a120847' },
  fill: {
    vector: {
      viewBox: [56, 28],
      slice: [8, 8, 8, 22],
      paths: [
        { d: roundRect(0, 0, 56, 28, 2), color: BRONZE_EDGE },
        { d: roundRect(1.2, 1.2, 53.6, 25.6, 1.4), color: BRONZE },
        { d: rect(2.4, 1.9, 51.2, 0.8), color: BRONZE_LIT },
        { d: circle(8, 8.5, 2.2) + circle(8, 19.5, 2.2), color: RIVET },
        { d: circle(7.5, 8, 0.8) + circle(7.5, 19, 0.8), color: BRONZE_LIT },
        { d: rect(15, 4, 0.7, 20), color: BRONZE_EDGE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 1.8 },
  UserMessage: WAX_TABLET,
  AssistantMessage: INSCRIPTION,
  ToolUse: BRONZE_TAG,
}

// ------------------------------------------------------------------ sound: a bronze disc, a cornu, a stylus in wax
const MIXOLYDIAN = ['G3', 'A3', 'B3', 'D4', 'E4', 'G4', 'A4', 'B4', 'D5', 'E5']

const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['D5', 'G5'], step: 0.15, gain: 0.15, attack: 0.002, release: 0.7 }], reverb: 0.3 },
    error: {
      layers: [
        { wave: 'saw', notes: ['G2'], glide: -2, gain: 0.1, attack: 0.04, release: 0.45, filter: { type: 'lowpass', hz: 650 } },
        { wave: 'sine', notes: ['G2'], gain: 0.12, attack: 0.03, release: 0.4 },
      ],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.16, attack: 0.03, release: 0.45, filter: { type: 'bandpass', hz: 2400, to: 900 } }],
      reverb: 0.2,
    },
    click: {
      layers: [
        { wave: 'pink', gain: 0.18, attack: 0.002, release: 0.05, filter: { type: 'bandpass', hz: 2200 } },
        { wave: 'bell', notes: MIXOLYDIAN, gain: 0.1, attack: 0.002, release: 0.4, filter: { type: 'lowpass', hz: 3200 } },
      ],
      reverb: 0.2,
    },
  },
}

// ------------------------------------------------------------------ the live layer: the sundial's shadow
// The public horologium stands at the right of the forum, before the arch (scene coordinates, right side
// art, scratchpad gen_ancientrome.py DIAL): a half-round dial cut in a marble tablet, its bronze gnomon
// slanting out from the top along the noon line. The gnomon's shadow tells the hour in Rome. The dial reads
// like a twelve-hour clock folded in half: six at the far left, noon (and midnight) straight down, six at
// the far right, each hour line fifteen degrees on; the shadow sweeps the fan once every twelve hours.
const CX = 1570
const CY = 783
const R = 19

/** The shadow's turn from straight down, in degrees (positive toward the morning side, the left). */
const shadowTurn = (time: string): number => 90 - (((hand(time, 'hour') / 30 + 6) % 12) * 15)

const shadow = (time: string): string =>
  `<path opacity=".85" class="hq" d="M${CX - 2.2} ${CY + 1}L${CX - 0.7} ${CY + R - 1.2}H${CX + 0.7}L${CX + 2.2} ${CY + 1}Z" transform="rotate(${shadowTurn(time).toFixed(1)} ${CX} ${CY})"/>` +
  // the gnomon over its own shadow, lit on its sunward edge, and the bronze boss that holds it
  `<path class="hk" d="M${CX - 1.3} ${CY}H${CX + 1.3}L${CX + 0.5} ${CY + 12}H${CX - 0.5}Z"/><path class="hl" d="M${CX - 1.3} ${CY}H${CX - 0.4}L${CX - 0.2} ${CY + 12}H${CX - 0.5}Z"/>` +
  `<circle cx="${CX}" cy="${CY + 0.6}" r="1.9" class="hk"/><circle cx="${CX - 0.6}" cy="${CY}" r=".7" class="hl"/>`

const LIVE_DEFS = `<defs></defs>`

// Plain rules (no custom properties): the layer is merged into the scene and its CSS scoped to it.
const LIVE_CSS =
  '.hk{fill:#a87a2c}.hl{fill:#f2d48a}.hq{fill:#2a1806;opacity:.62}' +
  '@media (prefers-color-scheme:dark){.hk{fill:#8a6a3a}.hl{fill:#d8c08a}.hq{fill:#0a0c18;opacity:.7}}' +
  '@media (max-aspect-ratio:85/100){.m{display:none}}'

const live = (s: Live): string => layer(`${LIVE_DEFS}<g class="R"><g class="m">${shadow(s.local)}</g></g>`, LIVE_CSS)

export const ERA: Era = {
  id: 'ancientrome',
  band: 'world',
  label: 'Ancient Rome',
  short: 'Forum',
  name: 'Forum Romanum',
  scene: SCENE,
  thumb: THUMB,
  alt: 'The Forum Romanum in its prime, seen down the Via Sacra: at the left a white marble temple with a red porch, gilt doors and a gilt Victory on its pediment, a marble emperor on a plinth, a legionary standard and a bronze brazier; at the right a triumphal arch with a gilt horseman, a sundial cut in a marble pillar over a fountain, the shadow of its gnomon telling the hour, the Rostra with its bronze rams and a mule cart with amphorae walking past; the cobbled road runs away across the travertine forum between the Temples of Saturn and of Castor and Pollux, and beyond it the city, street after street of stucco and brick under terracotta roofs, lies low behind the forum and climbs the hills on either side nearly to the top, with stone pines and cypresses among the houses; at the left the Capitoline with the Tabularium and the Temple of Jupiter before it, at the right a domed bath hall on the hillside, the Colosseum near and whole with the Meta Sudans at its foot, and the Palatine palace on tiers of brick arches, its colonnade and great hall on top; a few streaks of high cloud',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
