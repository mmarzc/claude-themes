import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, rect, roundRect, type Hex } from '../kit.js'
import { daylight, hand, layer, mix, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { CITY, CITY_DEFS, CLOUDS, ROW_TONES, STARS } from '../scenes/miami-sky.js'
import { THUMB } from '../scenes/miami-thumb.js'
import { SCENE } from '../scenes/miami.js'

// ------------------------------------------------------------------ palette
// Midday: a hazy sea-blue sky over mint and flamingo stucco. Night: deep indigo with steady neon.
const made = makeColors({
  label: 'Claude Themes Miami',
  roles: {
    accent: '#e0588e', // flamingo neon
    danger: '#c8323a',
    success: '#2f8a62', // palm green
    warning: '#c78512',
    pro: '#6a55b8', // lavender
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#dfe8ec',
        'surface-1': '#e8eef0',
        'surface-2': '#f1f4f4',
        'text-primary': '#1c1a28',
        'text-secondary': '#353345',
        'text-muted': '#49465a',
      },
    },
    roles: { accent: '#b8336a', danger: '#b42a2f', success: '#24744f', warning: '#a06608', pro: '#5a46a6' },
    git: { added: '#24744f', removed: '#b42a2f', modified: '#a06608' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#141632',
        'surface-1': '#1a1c3a',
        'surface-2': '#212342',
        'surface-3': '#252746',
        'text-primary': '#f3eef6',
        'text-secondary': '#d2cbe0',
        'text-muted': '#aaa2bf',
      },
    },
    git: { added: '#7fd6a6', removed: '#ff8a8f', modified: '#f2c063' },
  },
  codeTheme: { light: 'github-light', dark: 'github-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#fbf4e8',
    'text-user-message': '#2a2330',
    'bg-assistant-message': '#f5f8f6',
    'text-assistant-message': '#1c1a28',
  },
  dark: {
    'bg-user-message': '#ecdfcc',
    'text-user-message': '#2a2330',
    'bg-assistant-message': '#1f2140',
    'text-assistant-message': '#f1ecf5',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ Claude's reply: a deco hotel card with a stepped header
// Mid-tone ornaments clear 3:1 against the dark words of light mode and the pale words of
// dark mode alike, or the app draws the row plain.
const TEAL: Hex = '#3f8c86'
const FLAMINGO: Hex = '#c0587e'
const LILAC: Hex = '#8a73bf'

const HOTEL_CARD: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 22,
  paddingTop: 30,
  paddingBottom: 16,
  shadow: { y: 2, blur: 7, color: '#1a143033' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [22, 22, 6, 22],
      paths: [
        { d: 'M0 64V8H6V4H12V0H108V4H114V8H120V64Z', color: 'bg-assistant-message' },
        { d: 'M0 12V8H6V4H12V0H108V4H114V8H120V12Z', color: TEAL },
        { d: rect(0, 14.4, 120, 1.1), color: FLAMINGO },
        { d: rect(0, 17, 120, 1.1), color: LILAC },
        { d: 'M0 12V64H120V12H119V63H1V12Z', color: TEAL },
      ],
    },
  },
}

// ------------------------------------------------------------------ the person's message: a pastel postcard with a stamp
const PAPER: Hex = '#fffdf8'
const POSTMARK: Hex = '#8a8199'
// The stamp's picture: a stepped deco tower.
const TOWER = 'M101 24.5V15H102.6V12.4H104.2V10H105.8V12.4H107.4V15H109V24.5Z'

// The stamp's perforated edge: little discs of the card's own colour bitten out of the paper.
const perforations = (x: number, y: number, w: number, h: number): string => {
  let d = ''
  for (let i = 0; i <= 8; i++) {
    d += circle(x + (w * i) / 8, y, 0.75) + circle(x + (w * i) / 8, y + h, 0.75)
  }
  for (let i = 1; i < 9; i++) {
    d += circle(x, y + (h * i) / 9, 0.75) + circle(x + w, y + (h * i) / 9, 0.75)
  }
  return d
}

const postcard = (stamp: Hex, picture: Hex): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 16,
  paddingBottom: 16,
  paddingLeft: 18,
  paddingRight: 46,
  shadow: { y: 2, blur: 6, color: '#1a143040' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [32, 34, 10, 12],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2.5), color: 'bg-user-message' },
        { d: rect(93.5, 4.5, 21, 23), color: PAPER },
        { d: perforations(93.5, 4.5, 21, 23), color: 'bg-user-message' },
        { d: rect(96, 7, 16, 18), color: stamp },
        { d: TOWER, color: picture },
        { d: circle(91, 17, 8.4) + circle(91, 17, 7.6), color: POSTMARK },
        { d: rect(85.5, 15.6, 11, 0.8) + rect(85.5, 18, 11, 0.8), color: POSTMARK },
      ],
    },
  },
})

// ------------------------------------------------------------------ a tool call: a cabana-stripe tag
const STRIPE: Hex = '#ee9fb6'
const TAG: Hex = '#fbf4e8'

const CABANA: ThemeToolRule = {
  color: '#2a2330',
  fontFamily: ['mono'],
  backgroundColor: TAG,
  paddingLeft: 30,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#1a143040' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 24],
      paths: [
        { d: roundRect(0, 0, 48, 28, 4), color: TAG },
        { d: 'M0 4A4 4 0 0 1 4 0H4V28A4 4 0 0 1 0 24ZM7.5 0H11V28H7.5ZM14.5 0H18V28H14.5Z', color: STRIPE },
        { d: rect(21, 0, 1, 28), color: '#e7d6be' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['sans'], fontWeight: 'bold', letterSpacing: 1.2 },
  UserMessage: [postcard('#e48aa6', '#fbe9ee'), postcard('#8fd0c0', '#f2fbf8')],
  AssistantMessage: HOTEL_CARD,
  ToolUse: CABANA,
}

// ------------------------------------------------------------------ sound: soft vibraphone and surf
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['A5', 'E5'], step: 0.16, gain: 0.16, release: 0.5, tremolo: { hz: 5, depth: 0.3 } }] },
    error: { layers: [{ wave: 'triangle', notes: ['D3', 'A2'], step: 0.12, gain: 0.16, release: 0.4, filter: { type: 'lowpass', hz: 700 } }] },
    compact: { layers: [{ wave: 'pink', gain: 0.18, attack: 0.25, release: 0.9, filter: { type: 'lowpass', hz: 2400, to: 500 } }] },
    click: {
      layers: [
        { wave: 'bell', notes: ['D4', 'E4', 'F#4', 'A4', 'B4', 'D5', 'E5', 'F#5', 'A5'], gain: 0.13, release: 0.45, tremolo: { hz: 5, depth: 0.25 } },
      ],
      reverb: 0.25,
    },
  },
}

// ------------------------------------------------------------------ live layer: the tower clock keeps Miami's time
// The scene draws the chrome bezel and the cream dial at (150, 268); this draws the two deco
// hands, with a soft shadow, for the time in Miami. It redraws once a minute.
const d1 = (v: number) => Number(v.toFixed(1))
const HOUR_HAND = 'M-2.2 4L-1.6 -12L0 -19L1.6 -12L2.2 4Z'
const MINUTE_HAND = 'M-1.5 5L-1.1 -21L0 -28.5L1.1 -21L1.5 5Z'

const at = (deg: number, d: string, fill: string, dx = 0, dy = 0) =>
  `<path d="${d}" fill="${fill}" transform="translate(${150 + dx} ${268 + dy}) rotate(${d1(deg)})"/>`

const live = (s: Live): string => {
  const hour = hand(s.local, 'hour')
  const minute = hand(s.local, 'minute')
  const body =
    '<g class="L"><g class="m">' +
    `<g opacity=".24">${at(hour, HOUR_HAND, '#1d1530', 1, 1.6)}${at(minute, MINUTE_HAND, '#1d1530', 1, 1.6)}</g>` +
    at(hour, HOUR_HAND, '#2a2236') +
    at(minute, MINUTE_HAND, '#2a2236') +
    '<circle cx="150" cy="268" r="3" fill="#2a2236"/><circle cx="149.4" cy="267.4" r="1.1" fill="#d6d1c9"/>' +
    '</g></g>'
  return layer(body)
}

// ------------------------------------------------------------------ sky layer: Miami's light follows the hour there
// Behind the hotels: the sky, layered cumulus in the gutters, the sun or the moon over the tower on
// the left, and downtown across the bay, kept low and quiet behind the column. The hour sets the colour (a clear blue midday, a
// pink and gold sunset, a violet night with lit windows and neon crowns); the mode sets how bright
// it is, so light mode at night is a luminous blue-violet and dark mode at noon a deep, shaded blue.
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const r2 = (v: number) => Number(v.toFixed(2))
// Each colour: night, day and low-sun glow, in light mode then dark mode.
const TONES: Record<string, [string, string, string, string, string, string]> = {
  k0: ['#3b3d8f', '#4f97de', '#5b5aa8', '#070a1f', '#1f3b68', '#221c48'],
  k1: ['#6d5fb8', '#8fc0ea', '#e48aa0', '#141640', '#35577e', '#5a2e58'],
  k2: ['#9a7fd0', '#d4ebf6', '#ffb27a', '#2a1f4a', '#4f6f8a', '#9a4a4e'],
  f: ['#5a5ca0', '#a9c4de', '#c49ab0', '#161a3c', '#3a5470', '#3a2a4a'],
  a: ['#3c4890', '#6aa2d4', '#d08fa0', '#141c44', '#2c4f78', '#3c2c56'],
  b: ['#2f5e88', '#78c2c6', '#c8a0a0', '#10283e', '#2c6070', '#2e3a4c'],
  c: ['#6a6ca8', '#f4f6f8', '#f6c8b0', '#262a4a', '#7a8796', '#6a4a58'],
  p: ['#7a5f98', '#f4c6a8', '#f6b090', '#2c2240', '#8a6a60', '#7a4a48'],
  q: ['#4f6f98', '#a6dcca', '#d0b0a0', '#1a2c40', '#4c7a70', '#4a4a50'],
  y0: ['#4e4c9a', '#86bcd8', '#e0a090', '#0c1232', '#2a4a66', '#4a2a40'],
  y1: ['#3c3f86', '#5a9cc0', '#b07890', '#080c26', '#1e3a56', '#341e34'],
  // the cumulus (the cloud filter's two floods): the sunlit billows and rim to the upper left, and the
  // shade over the rest. By day the sun lights the tops and the folds are a cool shade; at night they are
  // a dim blue-grey lit faintly from below by the city, so the shade reads a little lighter and warmer.
  cw: ['#5e6688', '#ffffff', '#ffe4cc', '#272d45', '#aab6c8', '#c48c92'],
  cs: ['#7a7894', '#b4c3d4', '#9a7c98', '#3c3a52', '#5c6a82', '#5a3c54'],
  // the row of smaller deco hotels along the beachfront, their trims, glass and palms (gen_miami.py)
  ...ROW_TONES,
}
const STOPS = new Set(['k0', 'k1', 'k2', 'y0', 'y1'])
const FLOODS = new Set(['cw', 'cs'])
// A waxing crescent over the tower on the left, its lit limb toward the upper left.
const MOON = 'M276 52A24 24 0 1 0 276 100A30 30 0 0 1 276 52Z'

const sky = (s: Live): string => {
  const { sun } = daylight(s.local)
  const day = clamp((sun + 0.3) / 0.6)
  const warm = clamp(1 - Math.abs(sun) / 0.3)
  const night = 1 - day
  const colours = (dark: 0 | 3) =>
    Object.entries(TONES)
      .map(([name, t]) => `.${name}{${STOPS.has(name) ? 'stop-color' : FLOODS.has(name) ? 'flood-color' : 'fill'}:${mix(mix(t[dark]!, t[dark + 1]!, day), t[dark + 2]!, warm * 0.7)}}`)
      .join('')
  const sunColour = mix('#fff6dc', '#ffb070', warm)
  const sy = d1(330 - 270 * clamp(sun))
  const css =
    colours(0) +
    `.wn,.ne{opacity:${r2(night * 0.95)}}.rf{opacity:${r2(night * 0.6)}}.fd{opacity:${r2(day * 0.9)}}.su{opacity:${r2(day)}}` +
    `.mo{opacity:${r2(night * 0.9)}}.st{opacity:${r2(night * 0.6)}}.cl{opacity:${r2(0.75 + 0.25 * day)}}` +
    '@media (prefers-color-scheme:dark){' +
    colours(3) +
    `.wn,.ne{opacity:${r2(night)}}.su{opacity:${r2(day * 0.55)}}.mo{opacity:${r2(night)}}.st{opacity:${r2(night * 0.85)}}.cl{opacity:${r2(0.65 + 0.15 * day)}}}`
  let body = '<rect x="-10" y="-10" width="1620" height="1020" fill="url(#k)"/>'
  if (night > 0.02) {
    body += `<path class="st" d="${STARS}" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`
  }
  // the sun and the moon keep to the left gutter with the tower; plain discs, no halo
  let lights = ''
  if (night > 0.02) {
    lights += `<path class="mo" d="${MOON}" fill="#f6f0dc"/>`
  }
  if (day > 0.02) {
    lights += `<circle class="su" cx="254" cy="${sy}" r="20" fill="url(#sd)"/>`
  }
  body += `<g class="LT">${lights}</g><g class="cl">${CLOUDS}</g>` + CITY
  // the sun's disc: white-hot in the middle, its own colour toward the limb, the last unit feathered
  const defs =
    `<defs>${CITY_DEFS}<radialGradient id="sd"><stop offset="0" stop-color="#fffdf4"/><stop offset=".55" stop-color="#fffbe8"/>` +
    `<stop offset=".9" stop-color="${sunColour}"/><stop offset="1" stop-color="${sunColour}" stop-opacity="0"/></radialGradient></defs>`
  return layer(defs + body, css)
}

export const ERA: Era = {
  id: 'miami',
  band: 'cities',
  label: 'Miami',
  short: 'Miami',
  name: 'Ocean Drive Deco',
  scene: SCENE,
  alt: 'Miami Beach from the sand: a cream Art Deco clock tower with a lavender stepped crown, mint fins, a glass-block shaft, porthole windows and ribbon windows under eyebrows, and a pink hotel with a sunburst crown, aqua fins, chrome-railed balconies, striped cafe awnings and a stepped blade sign reading HOTEL, both in neon after dark; royal palms at several depths, a parked convertible on the beach road, lamps along the promenade wall, sea oats on the dune, striped umbrellas, beach chairs and a lemon lifeguard stand, with a row of pastel Deco hotels and downtown beyond, under clouds and a sky that follow the hour',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  sky,
  thumb: THUMB,
}
