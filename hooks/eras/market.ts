import type { ThemeColors, ThemeMessageRule, ThemeSound, ThemeStyle, ThemeToolRule } from 'claude-code'

import type { Era } from '../era.js'
import { rect, roundRect, type Hex } from '../kit.js'
import { hm, layer, type Live } from '../live.js'
import { makeColors } from '../make-colors.js'
import { SCENE } from '../scenes/market.js'
import { THUMB } from '../scenes/market-thumb.js'

// ------------------------------------------------------------------ palette
// Always night: a market terminal, black glass with amber, white, green and red type. The station
// is made for dark mode only and sets the app to dark while it is on (ERA.scheme).
const made = makeColors({
  label: 'Opening Bell',
  only: 'dark',
  roles: {
    accent: '#ffa028', // terminal amber
    danger: '#ff5a52', // the down-tick red
    success: '#33d17a', // the up-tick green
    warning: '#ffc24a',
    pro: '#5aa9ff',
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#07090c',
        'surface-1': '#0c0f14',
        'surface-2': '#11151b',
        'surface-3': '#161b22',
        'text-primary': '#f1e9d8',
        'text-secondary': '#d6ccb8',
        'text-muted': '#a99f8b',
      },
    },
    git: { added: '#33d17a', removed: '#ff6a5f', modified: '#ffb347' },
  },
  codeTheme: { dark: 'gruvbox-dark-medium' },
})

// The person's words on an order ticket of dark glass; Claude's on a terminal panel.
const MESSAGE_INPUTS = {
  'bg-user-message': '#141a22',
  'text-user-message': '#f3ecdd',
  'bg-assistant-message': '#0b0e13',
  'text-assistant-message': '#ece5d6',
} as const

const COLORS: ThemeColors = {
  ...made.theme,
  inputs: { dark: { ...made.theme.inputs.dark, ...MESSAGE_INPUTS } },
}

// ------------------------------------------------------------------ message styles
// Every raw color is a mid-tone that clears 3:1 against the pale words it sits beside.
const BUY: Hex = '#178a48'
const SELL: Hex = '#c0392f'
const AMBER: Hex = '#a8680c'
const HEADER: Hex = '#19202a'
const HAIR: Hex = '#2a333f'

// The person's message: an order ticket, a buy or sell strip down its left edge, a header band with
// an amber tick and a hairline frame, like a panel on the terminal.
const orderTicket = (side: Hex): ThemeMessageRule => ({
  color: 'text-user-message',
  backgroundColor: 'bg-user-message',
  fontFamily: ['mono'],
  paddingLeft: 20,
  paddingRight: 16,
  paddingTop: 20,
  paddingBottom: 14,
  shadow: { y: 2, blur: 6, color: '#00000059' },
  fill: {
    vector: {
      viewBox: [120, 64],
      slice: [14, 16, 12, 16],
      paths: [
        { d: roundRect(0, 0, 120, 64, 2), color: 'bg-user-message' },
        { d: 'M2 0H118A2 2 0 0 1 120 2V6H0V2A2 2 0 0 1 2 0Z', color: HEADER },
        { d: 'M0 6H120V6.6H0Z', color: HAIR },
        { d: 'M2 0H4V64H2A2 2 0 0 1 0 62V2A2 2 0 0 1 2 0Z', color: side },
        { d: rect(8, 2, 10, 2), color: AMBER },
      ],
    },
  },
})

// Claude's reply: a terminal panel, a header band with an amber rule and three status squares.
const TERMINAL: ThemeMessageRule = {
  color: 'text-assistant-message',
  backgroundColor: 'bg-assistant-message',
  fontFamily: ['sans'],
  paddingX: 20,
  paddingTop: 20,
  paddingBottom: 14,
  shadow: { y: 2, blur: 6, color: '#00000059' },
  fill: {
    vector: {
      viewBox: 64,
      slice: 14,
      paths: [
        { d: roundRect(0, 0, 64, 64, 2), color: 'bg-assistant-message' },
        { d: 'M2 0H62A2 2 0 0 1 64 2V6H0V2A2 2 0 0 1 2 0Z', color: HEADER },
        { d: 'M0 6H64V6.8H0Z', color: AMBER },
        { d: rect(1, 2, 1.4, 2) + rect(49, 2.2, 1.6, 1.6) + rect(53, 2.2, 1.6, 1.6) + rect(57, 2.2, 1.6, 1.6), color: '#5d6876' },
      ],
    },
  },
}

// A tool call: a graphite ticker chip with an up-tick and amber type.
const CHIP: Hex = '#161b22'
const TICKER_CHIP: ThemeToolRule = {
  color: '#ffb340',
  fontFamily: ['mono'],
  backgroundColor: CHIP,
  paddingLeft: 20,
  paddingRight: 12,
  paddingY: 5,
  shadow: { y: 1, blur: 3, color: '#00000059' },
  fill: {
    vector: {
      viewBox: [48, 28],
      slice: [8, 8, 8, 18],
      paths: [
        { d: roundRect(0, 0, 48, 28, 2), color: CHIP },
        { d: 'M2 0H46A2 2 0 0 1 48 2V3H0V2A2 2 0 0 1 2 0Z', color: '#262e39' },
        { d: 'M5 17.4L8.4 11L11.8 17.4Z', color: '#1f9d55' },
        { d: rect(15, 7, 0.8, 14), color: '#2f3844' },
      ],
    },
  },
}

const STYLE: ThemeStyle = {
  Heading: { fontFamily: ['mono'], fontWeight: 'bold', letterSpacing: 0.4 },
  UserMessage: [orderTicket(BUY), orderTicket(SELL)],
  AssistantMessage: TERMINAL,
  ToolUse: TICKER_CHIP,
}

// ------------------------------------------------------------------ sound: a desk bell, terminal blips and tape
const SOUND: ThemeSound = {
  cues: {
    ask: { layers: [{ wave: 'bell', notes: ['G5', 'D6'], step: 0.14, gain: 0.15, release: 0.6, filter: { type: 'lowpass', hz: 4800 } }] },
    error: {
      layers: [{ wave: 'triangle', notes: ['E4', 'C4'], step: 0.12, gain: 0.14, release: 0.25, filter: { type: 'lowpass', hz: 1400 } }],
    },
    compact: {
      layers: [{ wave: 'pink', gain: 0.14, attack: 0.04, release: 0.5, filter: { type: 'bandpass', hz: 1800, to: 700 } }],
      reverb: 0.15,
    },
    click: {
      layers: [{ wave: 'square', notes: ['A5', 'C6', 'D6', 'E6', 'G6'], gain: 0.05, release: 0.06, filter: { type: 'lowpass', hz: 3200 } }],
    },
  },
}

// ------------------------------------------------------------------ the clock layer: the time and the prices that move
// Redrawn once a minute over the scene's panels (gen_market.py lays them out). The top bar shows
// the person's time, and the market moves with it: every price is a deterministic walk through the
// day, seeded from the minute, so the index strip and the watchlist change, the chart gains a
// candle and the news wire's times keep up, each minute. Every name and number is invented.
// Merged into the scene under its own prefix (fit.ts mergeLayer), so the layer carries its own
// colours and its own narrow-window rule.
const UP = '#33d17a'
const DN = '#ff5050'
const AMB = '#ffa028'
const TXT = '#d9dee6'
const DIM = '#6f7b8b'
const INK = '#05070a'

/** A number from 0 to 1 that is always the same for the same n. */
const hash = (n: number): number => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** A smooth path through the day: a few slow waves of the seed's own phases, and a little noise each minute. */
const wave = (seed: number, minute: number): number => {
  let v = 0
  for (let k = 1; k <= 4; k++) {
    v += Math.sin(minute / (9 * k * k) + hash(seed * 13 + k) * 6.283) / k
  }
  return v + (hash(seed * 7919 + minute) - 0.5) * 0.35
}

type Quote = { name: string; base: number; vol: number }
const at = (q: Quote, seed: number, minute: number): number => q.base * (1 + q.vol * wave(seed, minute))

const money = (v: number, digits = 2): string => {
  const [whole = '0', part = ''] = Math.abs(v).toFixed(digits).split('.')
  return `${v < 0 ? '-' : ''}${whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}${digits > 0 ? `.${part}` : ''}`
}
const signed = (v: number, digits = 2): string => `${v >= 0 ? '+' : '-'}${money(Math.abs(v), digits)}`
const n1 = (v: number): string => String(Math.round(v * 10) / 10)
const pad = (v: number): string => String(v).padStart(2, '0')
const hhmm = (minute: number): string => {
  const m = ((minute % 1440) + 1440) % 1440
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`
}
type Anchor = '' | 'end' | 'middle'
const txt = (x: number | string, y: number | string, size: number, fill: string, s: string, anchor: Anchor = ''): string =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}"${anchor ? ` text-anchor="${anchor}"` : ''}>${s}</text>`
const tone = (v: number): string => (v >= 0 ? UP : DN)

// ---- the index strip in each side's header block: two indices a side
const STRIP: readonly (readonly [x: number, q: Quote, seed: number])[] = [
  [16, { name: 'WLN COMP', base: 17842.36, vol: 0.004 }, 1],
  [188, { name: 'NAM 500', base: 5412.8, vol: 0.003 }, 2],
  [1250, { name: 'GER 40', base: 18677.2, vol: 0.004 }, 3],
  [1422, { name: 'JPN 225', base: 39114.9, vol: 0.005 }, 4],
]
const stripItem = ([x, q, seed]: (typeof STRIP)[number], minute: number): string => {
  const last = at(q, seed, minute)
  const pct = (last / q.base - 1) * 100
  return txt(x, 38, 9, AMB, q.name) + txt(x + 112, 38, 9, TXT, money(last), 'end') + txt(x + 162, 38, 9, tone(pct), `${signed(pct)}%`, 'end')
}

// ---- the watchlist: the scene draws the tickers; the layer writes LAST, CHG and %CHG
const WATCH: readonly Quote[] = [
  { name: 'KTRZ', base: 84.12, vol: 0.012 },
  { name: 'VELX', base: 212.4, vol: 0.01 },
  { name: 'BRQN', base: 46.87, vol: 0.014 },
  { name: 'HLMZ', base: 131.05, vol: 0.011 },
  { name: 'SNQZ', base: 342.18, vol: 0.009 },
  { name: 'ORVA', base: 27.64, vol: 0.016 },
  { name: 'TELP', base: 58.3, vol: 0.012 },
  { name: 'MARQ', base: 403.77, vol: 0.008 },
  { name: 'DUNE', base: 12.45, vol: 0.02 },
  { name: 'QXL', base: 96.2, vol: 0.011 },
  { name: 'PYRA', base: 171.9, vol: 0.01 },
  { name: 'CALD', base: 64.08, vol: 0.013 },
  { name: 'NOVT', base: 238.55, vol: 0.009 },
]
const watchlist = (minute: number): string => {
  let o = ''
  WATCH.forEach((q, i) => {
    const y = n1(110 + i * 19.2)
    const last = at(q, 10 + i, minute)
    const change = last - q.base
    const pct = (change / q.base) * 100
    if (i === 2 || i === 8) {
      // a cell that just ticked flashes once, as a terminal marks a fresh print
      o += `<rect class="qt" x="150" y="${n1(97 + i * 19.2)}" width="62" height="17" fill="${tone(pct)}" opacity="0" style="animation-delay:-${i}s"/>`
    }
    o += txt(210, y, 10, TXT, money(last), 'end') + txt(278, y, 10, tone(change), signed(change), 'end')
    o += txt(348, y, 10, tone(pct), `${signed(pct)}%`, 'end')
  })
  return o
}

// ---- the intraday chart: 42 one-minute candles, a moving average, volume, the price axis and the times
const COMP = STRIP[0]![1]
const CANDLES = 42
const chart = (minute: number): string => {
  const px0 = 18
  const py0 = 388
  const py1 = 576
  const step = 284 / CANDLES
  const bar = (t: number) => {
    const open = at(COMP, 1, t - 1)
    const close = at(COMP, 1, t)
    const reach = COMP.base * COMP.vol * 0.3
    return { open, close, high: Math.max(open, close) + hash(t * 3 + 1) * reach, low: Math.min(open, close) - hash(t * 3 + 2) * reach, vol: 0.25 + hash(t * 3) * 0.75 }
  }
  const bars = Array.from({ length: CANDLES }, (_, i) => bar(minute - CANDLES + 1 + i))
  const avg = Array.from({ length: CANDLES }, (_, i) => {
    let s = 0
    for (let k = 0; k < 10; k++) s += at(COMP, 1, minute - CANDLES + 1 + i - k)
    return s / 10
  })
  const lo = Math.min(...bars.map(b => b.low), ...avg)
  const hi = Math.max(...bars.map(b => b.high), ...avg)
  const span = hi - lo || 1
  const Y = (v: number) => py1 - 6 - ((v - lo) / span) * (py1 - py0 - 12)
  const wick: Record<string, string> = { [UP]: '', [DN]: '' }
  const body: Record<string, string> = { [UP]: '', [DN]: '' }
  const vols: Record<string, string> = { [UP]: '', [DN]: '' }
  bars.forEach((b, i) => {
    const k = tone(b.close - b.open)
    const x = n1(px0 + (i + 0.5) * step)
    const top = Y(Math.max(b.open, b.close))
    const bottom = Math.max(Y(Math.min(b.open, b.close)), top + 1)
    wick[k] += `M${x} ${n1(Y(b.high))}V${n1(Y(b.low))}`
    body[k] += `M${x} ${n1(top)}V${n1(bottom)}`
    vols[k] += `M${x} 630v-${n1(b.vol * 30)}`
  })
  let o = ''
  for (const k of [UP, DN]) {
    o += `<path d="${vols[k]}" stroke="${k}" stroke-width="4" opacity=".45"/>`
    o += `<path d="${wick[k]}" stroke="${k}" stroke-width="1"/><path d="${body[k]}" stroke="${k}" stroke-width="4.2"/>`
  }
  o += `<path d="M${avg.map((v, i) => `${n1(px0 + (i + 0.5) * step)} ${n1(Y(v))}`).join(' ')}" stroke="${AMB}" stroke-width="1" fill="none" opacity=".85"/>`
  // the price axis down the right, and the last price in an amber tag
  for (let k = 0; k <= 4; k++) {
    const yy = py0 + (k * (py1 - py0)) / 4
    o += txt(350, n1(yy + 3), 8, DIM, money(lo + ((py1 - 6 - yy) / (py1 - py0 - 12)) * span), 'end')
  }
  const last = bars[CANDLES - 1]!.close
  const ly = Math.min(py1 - 6, Math.max(py0 + 6, Y(last)))
  o += `<path d="M${px0} ${n1(ly)}H303" stroke="${AMB}" stroke-width=".6" stroke-dasharray="2 2"/>`
  o += `<rect x="304" y="${n1(ly - 6)}" width="48" height="12" fill="${AMB}"/>` + txt(350, n1(ly + 3.2), 8.4, INK, money(last), 'end')
  // the times under the volume, at the grid's lines
  for (let k = 1; k <= 5; k++) o += txt(n1(px0 + k * 7 * step), 646, 8, DIM, hhmm(minute - CANDLES + 1 + k * 7), 'middle')
  // the day's change in the volume label's row
  const change = last - COMP.base
  o += txt(350, 594, 8, tone(change), `${money(last)}  ${signed(change)}  ${signed((change / COMP.base) * 100)}%`, 'end')
  return o
}

// ---- the news wire's times, newest first
const AGO = [1, 4, 9, 13, 18, 26, 33, 41, 48, 57, 66, 80]
const newsTimes = (minute: number): string => AGO.map((a, i) => txt(1252, n1(90 + i * 21.6), 9.4, i === 0 ? AMB : DIM, hhmm(minute - a))).join('')

const CSS =
  '.tm{font-family:Menlo,ui-monospace,monospace}' +
  '.qt{animation:qt 12s ease-out infinite}@keyframes qt{0%,100%{opacity:0}4%{opacity:.3}30%{opacity:0}}' +
  '@media (prefers-reduced-motion:reduce){.qt{animation:none}}' +
  '@media (max-aspect-ratio:85/100){.m{display:none}}'

const live = (s: Live): string => {
  const [h, m] = hm(s.clock)
  const minute = h * 60 + m
  const body =
    `<g class="LT"><g class="tm">${stripItem(STRIP[0]!, minute)}${stripItem(STRIP[1]!, minute)}</g></g>` +
    `<g class="RT"><g class="tm">${stripItem(STRIP[2]!, minute)}${stripItem(STRIP[3]!, minute)}` +
    `${txt(1584, 17, 10, AMB, s.clock, 'end').replace('<text', '<text font-weight="700"')}</g></g>` +
    `<g class="LT"><g class="m"><g class="tm">${watchlist(minute)}</g></g></g>` +
    `<g class="LB"><g class="m"><g class="tm">${chart(minute)}</g></g></g>` +
    `<g class="RT"><g class="m"><g class="tm">${newsTimes(minute)}</g></g></g>`

  return layer(body, CSS)
}

export const ERA: Era = {
  id: 'market',
  band: 'studio',
  label: 'Market Terminal',
  short: 'Market',
  name: 'Opening Bell',
  scene: SCENE,
  thumb: THUMB,
  scheme: 'dark',
  alt: 'A dark market terminal in amber, white, green and red type: a menu bar with a command line, the time and a strip of indices across the top; down one side a watchlist whose prices move, an intraday candle chart with volume and a sector heat map; down the other a news wire, an order book ladder and world markets with sparklines; and a status bar of function keys along the bottom',
  colors: COLORS,
  problems: made.problems,
  style: STYLE,
  sound: SOUND,
  glass: { blur: 0, opacity: 0.12 },
  live,
}
