import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, rect, roundRect, type Hex } from '../kit.js'
import { hand, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/kyoto.js'
import { THUMB } from '../scenes/kyoto-thumb.js'

// ------------------------------------------------------------------ palette
// Day: a clear early-summer sky over green hills, sumi-ink words on a pale sky tone. Night: a deep
// moonlit indigo, pale paper words, the lanterns' warmth in the accents.
const made = makeColors({
  label: 'Satoyama Countryside Rural Japan',
  roles: {
    accent: '#c1502e', // vermilion
    danger: '#a3202c', // crimson
    success: '#557a2e', // moss
    warning: '#b8841c', // ochre
    pro: '#4b5a9a', // indigo
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#e8eef0',
        'surface-1': '#eef3f4',
        'surface-2': '#f4f7f7',
        'text-primary': '#17130f',
        'text-secondary': '#2b251f',
        'text-muted': '#3d352c',
      },
    },
    roles: { accent: '#a5401f', danger: '#9a1d29', success: '#476a24', warning: '#8a5f0c', pro: '#44528e' },
    git: { added: '#476a24', removed: '#9a1d29', modified: '#8a5f0c' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#121624',
        'surface-1': '#171c2c',
        'surface-2': '#1c2233',
        'surface-3': '#1f2537',
        'text-primary': '#ece7dc',
        'text-secondary': '#cbc4b6',
        'text-muted': '#a39c8f',
      },
    },
    roles: { accent: '#e08a62', danger: '#e2737a', success: '#9cc070', warning: '#e0b45a', pro: '#9aa8e0' },
    git: { added: '#9cc070', removed: '#e2737a', modified: '#e0b45a' },
  },
  codeTheme: { light: 'github-light', dark: 'github-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f9f5ec',
    'text-user-message': '#1e1a15',
    'bg-assistant-message': '#f3ebda',
    'text-assistant-message': '#1e1a15',
  },
  dark: {
    'bg-user-message': '#ebe4d4',
    'text-user-message': '#1e1a15',
    'bg-assistant-message': '#1d2130',
    'text-assistant-message': '#ece7dc',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: a washi card
// Pale handmade paper in both modes: a few long fibres, a thin ink rule under the top edge, and an
// abstract vermilion seal in the corner (a square of cinnabar with carved channels, no characters).
// A deckled lower edge, a hairline rim. Every colour clears 3:1 against the card's ink.
const FIBRE: Hex = '#e4dac4'
const INK_RULE: Hex = '#6e665a'
const SEAL: Hex = '#b4482a'
const DECKLE: Hex = '#dcd1ba'
const PAPER_EDGE: Hex = '#a89d88'

const WASHI_CARD: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 20,
  paddingBottom: 14,
  paddingX: 18,
  shadow: { y: 1, blur: 5, color: '#2a1e1029' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [16, 26, 12, 14],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2.5), color: 'bg-user-message' },
        { d: 'M8 22C30 20.6 52 23 76 21.4S104 22 114 21.2V21.8C104 22.6 92 22.2 76 22S30 21.4 8 22.6Z', color: FIBRE },
        { d: 'M14 41C36 42.4 58 40 84 41.6S108 40.6 116 41.4V42C108 41.4 96 42.4 84 42.2S36 43 14 41.6Z', color: FIBRE },
        { d: 'M0 61.5C14 60.6 26 62.2 40 61.2S66 62.4 80 61.3 104 62.2 120 61.4V61.5A2.5 2.5 0 0 1 117.5 64H2.5A2.5 2.5 0 0 1 0 61.5Z', color: DECKLE },
        { d: rect(8, 9.2, 86, 0.7), color: INK_RULE },
        { d: roundRect(102, 6.5, 11, 11, 1.2) + rect(104.2, 8.7, 2.6, 6.6) + rect(108.2, 8.7, 2.6, 2.4) + rect(108.2, 12.9, 2.6, 2.4), color: SEAL },
        { d: frame(0, 0, 120, 64, 2.5, 0.7), color: PAPER_EDGE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a hinoki panel
// Planed hinoki that follows the mode: pale, close-grained wood by day, moonlit wood by night. The
// grain is drawn in the mode's border tones, so it stays a whisper in both.
const HINOKI_PANEL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingLeft: 20,
  paddingRight: 20,
  paddingTop: 15,
  paddingBottom: 14,
  shadow: { y: 1, blur: 4, color: '#1a120a24' },
  fill: {
    vector: {
      viewBox: 64,
      slice: [12, 12, 12, 12],
      paths: [
        { d: roundRect(0, 0, 64, 64, 3), color: 'bg-assistant-message' },
        {
          d:
            'M4 3.6C20 3 40 4.4 60 3.4V4C40 5 20 3.6 4 4.2Z' +
            'M4 60C22 60.8 42 59.4 60 60.2V60.8C42 60 22 61.4 4 60.6Z' +
            'M3.4 8C3 24 4.2 40 3.2 56H3.8C4.8 40 3.6 24 4 8Z' +
            'M60.6 8C61 24 59.8 40 60.8 56H60.2C59.2 40 60.4 24 60 8Z',
          color: 'border',
        },
        { d: frame(0, 0, 64, 64, 3, 0.7), color: 'border-strong' },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: a river-stone chip
// A dark slate pebble, a lit upper bevel and a few pale crystal flecks, pale words on it.
const STONE: Hex = '#3a3d43'
const STONE_BEVEL: Hex = '#555a62'
const FLECK: Hex = '#62676f'

const STONE_CHIP: ThemeToolRule = {
  color: '#f2eee6',
  fontFamily: ['mono'],
  backgroundColor: STONE,
  paddingLeft: 14,
  paddingRight: 14,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#0000003d' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [10, 12, 10, 12],
      paths: [
        { d: roundRect(0, 0, 48, 28, 12), color: STONE },
        { d: 'M6 3.4C14 1.2 34 1.2 42 3.4L41.4 4.4C33 2.4 15 2.4 6.6 4.4Z', color: STONE_BEVEL },
        { d: circle(8.5, 19, 0.7) + circle(40, 9, 0.6) + circle(43, 18.5, 0.8) + circle(5.5, 10, 0.5), color: FLECK },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'semibold', letterSpacing: 1, color: 'text-primary' },
  UserMessage: WASHI_CARD,
  AssistantMessage: HINOKI_PANEL,
  ToolUse: STONE_CHIP,
}

// ------------------------------------------------------------------ sound: wood, bamboo and a small bell
const SOUND: ThemeSound = {
  cues: {
    ask: {
      layers: [{ wave: 'bell', notes: ['A5', 'E6'], step: 0.24, gain: 0.12, attack: 0.003, release: 1.2 }],
      reverb: 0.3,
    },
    error: {
      layers: [{ wave: 'triangle', notes: ['D3'], gain: 0.16, attack: 0.002, release: 0.22, filter: { type: 'lowpass', hz: 900 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.14, attack: 0.3, release: 1.0, filter: { type: 'bandpass', hz: 900, to: 3200 } }],
      reverb: 0.15,
    },
    click: {
      layers: [
        {
          wave: 'triangle',
          notes: ['D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'E6'],
          gain: 0.12,
          attack: 0.002,
          release: 0.12,
          filter: { type: 'bandpass', hz: 1400, to: 900 },
        },
      ],
    },
  },
}

// ------------------------------------------------------------------ live layer: the garden clock
// The wooden station-style clock on its post in the temple garden shows Japan's own time: slim blackened steel hands
// with a soft shadow on the ivory dial and a brass cap. Everything else in the village is in the scene.
const LIVE_DEFS =
  '<defs>' +
  '' +
  '<radialGradient id="cap" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#f1d892"/><stop offset=".55" stop-color="#b38d48"/><stop offset="1" stop-color="#5e4518"/></radialGradient>' +
  '</defs>'

const CLOCK_X = 1560
const CLOCK_Y = 880

const needle = (deg: number, length: number, tail: number, width: number): string => {
  const w = width / 2
  return (
    `<path d="M${-w} ${tail}L${-w * 0.45} ${-length}L0 ${-length - 1.6}L${w * 0.45} ${-length}L${w} ${tail}Z" fill="#1b140e" ` +
    `transform="translate(${CLOCK_X},${CLOCK_Y}) rotate(${deg.toFixed(1)})"/>`
  )
}

const live = (s: Live): string => {
  const hands = needle(hand(s.local, 'hour'), 8.6, 2.8, 2.4) + needle(hand(s.local, 'minute'), 12.8, 3.4, 1.7)
  const clock =
    `<g opacity=".26" transform="translate(1,1.6)">${hands}</g>` +
    hands +
    `<circle cx="${CLOCK_X}" cy="${CLOCK_Y}" r="1.6" fill="url(#cap)"/>`
  return layer(LIVE_DEFS + `<g class="R">${clock}</g>`)
}

export const ERA: Era = {
  id: 'kyoto',
  band: 'world',
  label: 'Rural Japan',
  short: 'Japan',
  name: 'Satoyama Countryside',
  scene: SCENE,
  thumb: THUMB,
  alt: 'Rural Japan: a layered red maple bough and a wooded hillside of cedar and broadleaf crowns sloping down over a tall cliff of bedded rock with moss and ferns in its cracks, a two-tier waterfall pouring onto a rock ledge and then into a koi pond with a white plunge pool, a stream running out under a red arched bridge, a thatched gassho-zukuri farmhouse with a turning water wheel fed by a wooden flume, a stone lantern and irises, a distant volcano whose snow cap breaks into long gullies and green mountains over terraced rice paddies that mirror the sky, a wooded hill climbed by a zig-zag stone stair under vermilion torii gates, a five-storey pagoda with upswept eaves and a bronze spire before a temple hall with hanging lanterns, a raked gravel garden with a ripple-ringed rock, a bamboo shishi-odoshi, a wooden clock on a post showing Japan time, and soft drifting cloud banks; at night stars, a moon and warm lights',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
