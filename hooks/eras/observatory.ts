import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { circle, frame, poly, rect, roundRect, slot, type Hex } from '../kit.js'
import { daylight, hand, layer, mix, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { BRIGHT, CLOUDS, CLUSTER, HILLS_FAR, HILLS_NEAR, LINES, STARS, VILLAGE, WINDOW } from '../scenes/observatory-sky.js'
import { THUMB } from '../scenes/observatory-thumb.js'
import { SCENE } from '../scenes/observatory.js'

// ------------------------------------------------------------------ palette
// Day: warm limewash, timber, lapis and gold. Night: a deep blue study lit by candles.
const made = makeColors({
  label: 'Claude Themes Observatory',
  roles: {
    accent: '#b8862e', // polished brass
    danger: '#c0392b',
    success: '#3f8f7a', // verdigris
    warning: '#d9822b', // lamp amber
    pro: '#4a6fb0', // a blue star
  },
  light: {
    gray: {
      anchors: {
        'surface-0': '#ece5d4',
        'surface-1': '#f2ecde',
        'surface-2': '#f7f3e8',
        'text-primary': '#1f1a14',
        'text-secondary': '#3b3328',
        'text-muted': '#544a3c',
      },
    },
    roles: { accent: '#8a5f14', danger: '#a8301f', success: '#2c6e5c', warning: '#9a5410', pro: '#38589a' },
    git: { added: '#2c6e5c', removed: '#a8301f', modified: '#9a5410' },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#141a2b',
        'surface-1': '#192034',
        'surface-2': '#1f273c',
        'surface-3': '#252d44',
        'text-primary': '#efe6d2',
        'text-secondary': '#d3c9b4',
        'text-muted': '#aea48f',
      },
    },
    git: { added: '#7fcfb6', removed: '#ff8f80', modified: '#f2b866' },
  },
  codeTheme: { light: 'github-light', dark: 'github-dark' },
})

const MESSAGE_INPUTS = {
  light: {
    'bg-user-message': '#f7f0dd',
    'text-user-message': '#241c12',
    'bg-assistant-message': '#fbf8f0',
    'text-assistant-message': '#1f1a14',
  },
  dark: {
    'bg-user-message': '#e9dcc0',
    'text-user-message': '#241c12',
    'bg-assistant-message': '#1c2233',
    'text-assistant-message': '#efe6d2',
  },
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: {
    light: { ...made.theme.inputs.light, ...MESSAGE_INPUTS.light },
    dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS.dark },
  },
}

// ------------------------------------------------------------------ the person's message: an observing-log entry
// Ruled parchment with a red margin rule and a sepia header rule. The words are dark in both
// modes, so pale and mid-tone rules all clear 3:1 against them.
const MARGIN: Hex = '#cf5f57'
const SEPIA: Hex = '#9c845a'
const RULE: Hex = '#a9bccc'

const LOG_ENTRY: ThemeMessageRule = {
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  paddingTop: 18,
  paddingBottom: 14,
  paddingLeft: 30,
  paddingRight: 18,
  shadow: { y: 2, blur: 6, color: '#2a1d0833' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [12, 8, 6, 20],
      paths: [
        { d: roundRect(0, 0, 120, 64, 1.5), color: 'bg-user-message' },
        { d: rect(0, 6.6, 120, 0.7) + rect(0, 8.6, 120, 0.35), color: SEPIA },
        { d: rect(13.2, 0, 0.6, 64) + rect(15.2, 0, 0.6, 64), color: MARGIN },
        { d: rect(0, 60.4, 120, 0.45), color: RULE },
      ],
    },
  },
}

// ------------------------------------------------------------------ Claude's reply: a brass-framed report plate
// The frame and screws are mid-tone brass, 3:1 against the dark words of light mode and the
// pale words of dark mode alike, or the app draws the row plain.
const BRASS: Hex = '#9c7832'
const BRASS_DEEP: Hex = '#8e6e2e'

const screw = (cx: number, cy: number, deg: number) => circle(cx, cy, 2.1) + slot(cx, cy, 2.1, deg)

const REPORT_PLATE: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  paddingX: 24,
  paddingY: 18,
  shadow: { y: 2, blur: 7, color: '#1208004d' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [11, 11, 11, 11],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-assistant-message' },
        { d: frame(0, 0, 120, 64, 2, 1.6), color: BRASS },
        { d: frame(3.2, 3.2, 113.6, 57.6, 0.6, 0.35), color: BRASS_DEEP },
        { d: screw(6.6, 6.6, 35) + screw(113.4, 6.6, 120) + screw(6.6, 57.4, 75) + screw(113.4, 57.4, 10), color: BRASS },
      ],
    },
  },
}

// ------------------------------------------------------------------ a tool call: an engraved brass catalogue tag
const TAG: Hex = '#c9a65c'
const ENGRAVE: Hex = '#8a6a2c'
const BONE: Hex = '#efe6d2'

const CATALOGUE_TAG: ThemeToolRule = {
  color: '#2a1d08',
  fontFamily: ['mono'],
  backgroundColor: TAG,
  paddingLeft: 30,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#2a1d0840' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 24],
      paths: [
        { d: poly([[6, 0], [48, 0], [48, 28], [6, 28], [0, 22], [0, 6]]), color: TAG },
        { d: poly([[7, 1.6], [46.4, 1.6], [46.4, 26.4], [7, 26.4], [1.6, 21.3], [1.6, 6.7]]) + poly([[7.6, 2.3], [45.7, 2.3], [45.7, 25.7], [7.6, 25.7], [2.3, 21], [2.3, 7]]), color: ENGRAVE },
        { d: circle(10.5, 14, 4) + circle(10.5, 14, 2.4), color: ENGRAVE },
        { d: circle(10.5, 14, 2.4), color: BONE },
        { d: rect(20, 4, 0.5, 20), color: ENGRAVE },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['serif'], fontWeight: 'bold', letterSpacing: 0.6 },
  UserMessage: LOG_ENTRY,
  AssistantMessage: REPORT_PLATE,
  ToolUse: CATALOGUE_TAG,
}

// ------------------------------------------------------------------ sound: music-box bells and brass
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['G5', 'D6'], step: 0.18, gain: 0.15, release: 0.7 }], reverb: 0.3 },
    error: { layers: [{ wave: 'triangle', notes: ['E3', 'B2'], step: 0.14, gain: 0.16, release: 0.45, filter: { type: 'lowpass', hz: 650 } }] },
    compact: { layers: [{ wave: 'brown', gain: 0.2, attack: 0.3, release: 1.1, filter: { type: 'lowpass', hz: 900, to: 260 } }] },
    click: {
      layers: [{ wave: 'bell', notes: ['C6', 'D6', 'E6', 'G6', 'A6', 'C7', 'D7', 'E7'], gain: 0.11, release: 0.5 }],
      reverb: 0.3,
    },
  },
}

// ------------------------------------------------------------------ live layer: the zodiac wheel keeps the time
// The scene paints the wheel at (1440, 405): an hour ring, the twelve signs and an engraved gilt
// compass rose at the centre. This draws two gilt hands on it for the person's own time, the hour hand carrying a
// small sun, with a soft shadow. It redraws once a minute.
const d1 = (v: number) => Number(v.toFixed(1))
const HOUR_HAND = 'M-3 10L-2 -48L0 -72L2 -48L3 10Z'
const MINUTE_HAND = 'M-1.8 14L-1.1 -104L0 -128L1.1 -104L1.8 14Z'
const SUN = 'M-7 -58A7 7 0 1 0 7 -58A7 7 0 1 0 -7 -58Z'

const at = (deg: number, d: string, fill: string, dx = 0, dy = 0, edge = '') =>
  `<path d="${d}" fill="${fill}"${edge} transform="translate(${1440 + dx} ${405 + dy}) rotate(${d1(deg)})"/>`

const live = (s: Live): string => {
  const hour = hand(s.clock, 'hour')
  const minute = hand(s.clock, 'minute')
  const edge = ' stroke="#5a3c10" stroke-width=".8"'
  const body =
    '<g class="R"><g class="m">' +
    `<g opacity=".3">${at(hour, HOUR_HAND + SUN, '#140a02', 2, 3)}${at(minute, MINUTE_HAND, '#140a02', 2, 3)}</g>` +
    at(hour, HOUR_HAND + SUN, '#e9c35e', 0, 0, edge) +
    at(minute, MINUTE_HAND, '#f0d27a', 0, 0, edge) +
    '<circle cx="1440" cy="405" r="5" fill="#e9c35e" stroke="#5a3c10" stroke-width=".8"/><circle cx="1439" cy="404" r="1.6" fill="#fff6d8"/>' +
    '</g></g>'
  return layer(body)
}

// ------------------------------------------------------------------ sky layer: the window follows the hour
// Behind the window's stone frame and the telescope: Tuscan hills on the horizon at the room's eye
// height, clear blue by day with soft drifting cloud banks, sunrise
// and sunset colour, and at night real stars, Orion's lines, the Pleiades and the moon. No halos,
// no twinkling, no shooting stars. The hour sets the colour; the mode sets the brightness: light mode at night
// is a luminous blue-violet, dark mode at noon a deep shaded blue.
const clamp = (v: number) => Math.min(1, Math.max(0, v))
const r2 = (v: number) => Number(v.toFixed(2))
type Sky = { night: [string, string]; day: [string, string]; glow: [string, string] }
const SKY_LIGHT: Sky = { night: ['#323a8a', '#6b62bd'], day: ['#4d8ed8', '#b4d6f0'], glow: ['#6a58a8', '#f2a06c'] }
const SKY_DARK: Sky = { night: ['#040a20', '#121a46'], day: ['#21406e', '#3c6288'], glow: ['#251f4c', '#86424e'] }
// The hills on the horizon, far then near: hazy blue and sage by day, violet at dusk, ink by night.
const HILLS_LIGHT: Sky = { night: ['#2c3170', '#1d2152'], day: ['#8ea9c2', '#5f8256'], glow: ['#8a6a8c', '#5a4258'] }
const HILLS_DARK: Sky = { night: ['#090e2a', '#030618'], day: ['#2e4864', '#22382a'], glow: ['#2e2340', '#1e1528'] }
const tone = (m: Sky, day: number, warm: number, i: 0 | 1) => mix(mix(m.night[i], m.day[i], day), m.glow[i], warm * 0.8)
const MOON = 'M206 270A22 22 0 1 0 206 314A28 28 0 0 1 206 270Z'

const sky = (s: Live): string => {
  const { sun, day: when } = daylight(s.local)
  const day = clamp((sun + 0.3) / 0.6)
  const warm = clamp(1 - Math.abs(sun) / 0.3)
  const night = 1 - day
  const sx = d1(70 + 170 * clamp((when - 0.25) / 0.54))
  const sy = d1(680 - 400 * clamp(sun + 0.1))
  const glow = mix('#fff4d2', '#ffa860', warm)
  const css =
    `.a{stop-color:${tone(SKY_LIGHT, day, warm, 0)}}.b{stop-color:${tone(SKY_LIGHT, day, warm, 1)}}` +
    `.st{opacity:${r2(night * 0.9)}}.ln{opacity:${r2(night * 0.5)}}.cl{opacity:${r2(day * 0.95)}}.su{opacity:${r2(day)}}` +
    `.cw{stop-color:${mix('#ffffff', '#ffe2cc', warm)}}.cm{stop-color:${mix('#e8eef5', '#f2b8b0', warm)}}.cs{stop-color:${mix('#9fb3c8', '#8a6a8e', warm)}}` +
    `.hf{fill:${tone(HILLS_LIGHT, day, warm, 0)}}.hn{fill:${tone(HILLS_LIGHT, day, warm, 1)}}.vl{opacity:${r2(night)}}` +
    '@media (prefers-color-scheme:dark){' +
    `.a{stop-color:${tone(SKY_DARK, day, warm, 0)}}.b{stop-color:${tone(SKY_DARK, day, warm, 1)}}` +
    `.st{opacity:${r2(night)}}.ln{opacity:${r2(night * 0.6)}}.cl{opacity:${r2(day * 0.6)}}.su{opacity:${r2(day * 0.6)}}` +
    `.cw{stop-color:${mix('#8e9aae', '#a87080', warm)}}.cm{stop-color:${mix('#6c7a90', '#7f4f64', warm)}}.cs{stop-color:${mix('#45526a', '#4a2c46', warm)}}` +
    `.hf{fill:${tone(HILLS_DARK, day, warm, 0)}}.hn{fill:${tone(HILLS_DARK, day, warm, 1)}}}` +
    '.dr{animation:dr 60s linear infinite}@keyframes dr{to{transform:translate(190px,0)}}' +
    '@media (prefers-reduced-motion:reduce){.dr{animation:none}}@media (max-aspect-ratio:85/100){.m{display:none}}'
  let inner = '<rect x="50" y="220" width="210" height="480" fill="url(#g)"/>'
  if (day > 0.02) {
    inner += `<circle class="su" cx="${sx}" cy="${sy}" r="14" fill="${glow}"/>`
  }
  if (night > 0.02) {
    inner +=
      `<g class="st"><path d="${STARS}${CLUSTER}${BRIGHT}" fill="#fff"/><path d="${MOON}" fill="#f6eed8"/></g>` +
      `<path class="ln" d="${LINES}" fill="none" stroke="#f4dca0" stroke-width=".8"/>`
  }
  if (day > 0.05) {
    inner += `<g class="cl"><g class="dr">${CLOUDS}</g></g>`
  }
  inner +=
    `<path class="hf" d="${HILLS_FAR}"/><path class="hn" d="${HILLS_NEAR}"/>` +
    (night > 0.02 ? `<path class="vl" d="${VILLAGE}" stroke="#ffc870" stroke-width="2" stroke-linecap="round"/>` : '')
  const defs =
    `<defs><clipPath id="w"><path d="${WINDOW}"/></clipPath>` +
    '<linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop class="a" offset="0"/><stop class="b" offset="1"/></linearGradient>' +
    // each cloud piece is lit on its upper left and feathers out to nothing at its own rim: no outline, no filter
    '<radialGradient id="cb" fx=".36" fy=".3"><stop class="cw" offset="0" stop-opacity=".95"/><stop class="cm" offset=".45" stop-opacity=".95"/><stop class="cm" offset=".78" stop-opacity=".55"/><stop class="cm" offset="1" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="cu"><stop class="cs" offset="0" stop-opacity=".85"/><stop class="cs" offset=".55" stop-opacity=".5"/><stop class="cs" offset="1" stop-opacity="0"/></radialGradient>' +
    '</defs>'
  return layer(`${defs}<g class="L"><g class="m"><g clip-path="url(#w)">${inner}</g></g></g>`, css)
}

export const ERA: Era = {
  id: 'observatory',
  band: 'studio',
  label: 'Observatory',
  short: 'Stars',
  name: 'Brass Observatory',
  scene: SCENE,
  alt: 'A Renaissance astronomer\'s study under a lapis vault painted with gold constellations: a long leather-bound telescope at an arched window onto Tuscan hills whose sky follows the hour, a hanging astrolabe, a celestial globe on a desk, a quadrant on the wall, sepia codex sheets of wings and moon phases, a painted zodiac wheel hung on the wall that tells the time, an armillary sphere and two candles on a lapis and gilt chest, and a cotto tile floor',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
  sky,
  thumb: THUMB,
}
