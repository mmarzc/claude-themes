// The session souvenir: a card printed in the station's colors and type that sums up the
// session, shaped like what that place would hand you: a boarding pass at the airport, a
// trade confirmation on the floor, a QSL card from a decade's radio, a postcard from a city.

import type { ToolFamily } from '../types'
import type { Era } from './era.js'
import { fontOf, inkRules, xml } from './guide.js'

/** What the card sums up. */
export type Session = {
  /** The day, such as '3 DEC 2026'. */
  date: string
  /** When the session started and now, 'HH:MM'. */
  from: string
  to: string
  /** The time at the station's city, where it is one. */
  local?: string
  minutes: number
  turns: number
  tools: number
  errors: number
  /** Tool calls this session by family. */
  tally: Readonly<Record<ToolFamily, number>>
  /** How many stations were tuned this session. */
  stations: number
}

type Kind = 'qsl' | 'ticket' | 'folio' | 'postcard' | 'report' | 'trade' | 'pass' | 'log'

const KIND_BY_ID: Record<string, Kind> = {
  departures: 'pass',
  market: 'trade',
  lab: 'report',
  observatory: 'log',
  hotel: 'folio',
}

const kindOf = (era: Era): Kind => {
  const own = KIND_BY_ID[era.id]
  if (own !== undefined) {
    return own
  }

  switch (era.band ?? 'decades') {
    case 'cinema':
      return 'ticket'
    case 'cities':
    case 'world':
      return 'postcard'
    default:
      return 'qsl'
  }
}

const pad = (value: number, width: number) => String(Math.max(0, Math.floor(value))).padStart(width, '0')

const span = (minutes: number) => (minutes >= 60 ? `${Math.floor(minutes / 60)} h ${pad(minutes % 60, 2)} m` : `${minutes} min`)

type Layout = { title: string; fields: [string, string][]; stubLabel: string; stubValue: string }

const layoutOf = (kind: Kind, era: Era, s: Session): Layout => {
  const ok = s.tools - s.errors
  switch (kind) {
    case 'pass':
      return {
        title: 'Boarding pass',
        fields: [
          ['Date', s.date],
          ['Departs', s.from],
          ['Arrives', s.to],
          ['Flight', `WS ${pad(s.turns, 3)}`],
          ['Gate', `${pad(s.stations, 2)}`],
          ['Flight time', span(s.minutes)],
        ],
        stubLabel: 'Seat',
        stubValue: `${Math.max(1, s.turns)}${'ABCDEF'[s.tools % 6]}`,
      }
    case 'trade':
      return {
        title: 'Trade confirmation',
        fields: [
          ['Trade date', s.date],
          ['Opened', s.from],
          ['Settled', s.to],
          ['Orders', String(s.turns)],
          ['Filled', String(ok)],
          ['Rejected', String(s.errors)],
        ],
        stubLabel: 'Executions',
        stubValue: String(s.tools),
      }
    case 'report':
      return {
        title: 'Laboratory report',
        fields: [
          ['Date', s.date],
          ['Started', s.from],
          ['Completed', s.to],
          ['Samples', String(s.turns)],
          ['Assays run', String(s.tools)],
          ['Failed assays', String(s.errors)],
        ],
        stubLabel: 'Result',
        stubValue: s.errors === 0 ? 'PASS' : 'REVIEW',
      }
    case 'log':
      return {
        title: 'Observation log',
        fields: [
          ['Date', s.date],
          ['Dome opened', s.from],
          ['Dome closed', s.to],
          ['Exposures', String(s.turns)],
          ['Stars plotted', String(s.tools)],
          ['Clouded', String(s.errors)],
        ],
        stubLabel: 'Plate',
        stubValue: pad(s.tools, 3),
      }
    case 'folio':
      return {
        title: 'Guest folio',
        fields: [
          ['Date', s.date],
          ['Arrival', s.from],
          ['Departure', s.to],
          ['Requests', String(s.turns)],
          ['Services', String(s.tools)],
          ['Returned', String(s.errors)],
        ],
        stubLabel: 'Room',
        stubValue: String(100 + Math.min(899, s.turns)),
      }
    case 'ticket':
      return {
        title: 'Admit one',
        fields: [
          ['Date', s.date],
          ['Showtime', s.from],
          ['Running time', span(s.minutes)],
          ['Scenes', String(s.turns)],
          ['Takes', String(s.tools)],
          ['Retakes', String(s.errors)],
        ],
        stubLabel: 'Seat',
        stubValue: `${'ABCDEFGHJK'[s.turns % 10]}${pad(Math.max(1, s.tools % 40), 2)}`,
      }
    case 'postcard':
      return {
        title: `Greetings from ${era.label}`,
        fields: [
          ['Date', s.date],
          ['Local time', s.local ?? s.to],
          ['Stay', span(s.minutes)],
          ['Notes sent', String(s.turns)],
          ['Sights', String(s.tools)],
          ['Detours', String(s.errors)],
        ],
        stubLabel: 'Postmark',
        stubValue: s.date.split(' ').slice(0, 2).join(' '),
      }
    default:
      return {
        title: 'QSL card: confirming our contact',
        fields: [
          ['Date', s.date],
          ['Time', `${s.from}-${s.to}`],
          ['Duration', span(s.minutes)],
          ['Transmissions', String(s.turns)],
          ['Signals', String(s.tools)],
          ['Static', String(s.errors)],
        ],
        stubLabel: 'Report',
        stubValue: s.errors === 0 ? '599' : '579',
      }
  }
}

const FAMILIES: readonly [ToolFamily, string][] = [
  ['read', 'READ'],
  ['shell', 'SHELL'],
  ['edit', 'EDIT'],
  ['web', 'WEB'],
  ['agent', 'AGENT'],
  ['other', 'OTHER'],
]

// The session's activity by kind of work: six short bars, like a meter's history.
const histogram = (s: Session, x: number, y: number): string => {
  const most = Math.max(1, ...FAMILIES.map(([f]) => s.tally[f]))
  let out = ''
  FAMILIES.forEach(([family, name], i) => {
    const count = s.tally[family]
    const h = count === 0 ? 1.5 : 6 + (count / most) * 34
    const left = x + i * 62
    out +=
      `<rect class="i" x="${left}" y="${y - 40}" width="44" height="40" rx="2" opacity=".06"/>` +
      `<rect class="a" x="${left}" y="${(y - h).toFixed(1)}" width="44" height="${h.toFixed(1)}" rx="2" opacity="${count === 0 ? 0.25 : 0.9}"/>` +
      `<text class="i m" x="${left + 22}" y="${y - 46}" font-size="9" text-anchor="middle" opacity=".8">${count}</text>` +
      `<text class="i" x="${left + 22}" y="${y + 14}" font-size="8" letter-spacing="1.2" text-anchor="middle" opacity=".6">${name}</text>`
  })

  return out
}

// A barcode from the session's numbers: the boarding pass's and the folio's foot.
const barcode = (s: Session, x: number, y: number, width: number): string => {
  let seed = (s.turns * 7919 + s.tools * 104729 + s.minutes * 1299709) | 0
  let out = ''
  let at = x
  while (at < x + width) {
    seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) | 0
    const bar = 1 + ((seed >>> 4) & 3)
    const gap = 1 + ((seed >>> 8) & 1)
    if (at + bar > x + width) {
      break
    }
    out += `<rect class="i" x="${at}" y="${y}" width="${bar}" height="34"/>`
    at += bar + gap
  }

  return out
}

// The stub's ornament: a stamp and postmark for postcards, a barcode for passes, a seal for the rest.
const ornament = (kind: Kind, s: Session): string => {
  if (kind === 'postcard') {
    return (
      `<rect class="sa" x="520" y="44" width="78" height="94" rx="2" fill="none" stroke-width="1.5" stroke-dasharray="3 2.4"/>` +
      `<rect class="a" x="527" y="51" width="64" height="80" rx="1" opacity=".14"/>` +
      // The stamp's engraving: a mast sending out its signal.
      `<path class="a" d="M559 118 L556 84 H562 Z M553 118 H565" opacity=".8"/>` +
      `<path class="sa" d="M549 80 A 13 13 0 0 1 569 80 M544 74 A 20 20 0 0 1 574 74 M539 68 A 27 27 0 0 1 579 68" fill="none" stroke-width="1.4" opacity=".7"/>` +
      `<circle class="si" cx="520" cy="146" r="30" fill="none" stroke-width="1.2" opacity=".55"/>` +
      `<path class="si" d="M478 140 Q 520 128 562 140 M478 150 Q 520 138 562 150" fill="none" stroke-width="1.1" opacity=".45"/>`
    )
  }

  if (kind === 'pass' || kind === 'folio' || kind === 'trade') {
    return barcode(s, 492, 300, 124)
  }

  return (
    `<circle class="sa" cx="554" cy="300" r="26" fill="none" stroke-width="1.4" opacity=".8"/>` +
    `<circle class="sa" cx="554" cy="300" r="20" fill="none" stroke-width=".8" opacity=".6"/>` +
    `<path class="a" d="M554 288 L557.5 296.5 L566.5 297 L559.5 302.6 L562 311.5 L554 306.5 L546 311.5 L548.5 302.6 L541.5 297 L550.5 296.5 Z" opacity=".85"/>`
  )
}

/** The souvenir card: a 640 x 400 SVG in the station's colors and type. */
export const souvenirOf = (era: Era, band: string, s: Session): string => {
  const kind = kindOf(era)
  const lay = layoutOf(kind, era, s)
  const font = fontOf(era)
  const label = xml(era.label)
  const size = Math.min(40, Math.floor(400 / Math.max(1, label.length * 0.6)))

  const fields = lay.fields
    .map(([name, value], i) => {
      const x = 36 + (i % 3) * 140
      const y = 178 + Math.floor(i / 3) * 56
      return (
        `<text class="i" x="${x}" y="${y}" font-size="8.5" letter-spacing="1.6" opacity=".58">${xml(name.toUpperCase())}</text>` +
        `<text class="i m" x="${x}" y="${y + 22}" font-size="${value.length > 10 ? 14 : 17}">${xml(value)}</text>`
      )
    })
    .join('')

  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">` +
    `<style>${inkRules(era)}text{font-family:${font}}.m{font-family:Menlo,'SF Mono',monospace}</style>` +
    `<defs>` +
    `<filter id="paper" x="0" y="0" width="640" height="400" filterUnits="userSpaceOnUse">` +
    `<feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7" result="n"/>` +
    `<feColorMatrix in="n" type="matrix" values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 .07 0"/>` +
    `<feComposite in2="SourceGraphic" operator="in"/></filter>` +
    `<filter id="lift" x="-10" y="-10" width="660" height="430" filterUnits="userSpaceOnUse">` +
    `<feGaussianBlur in="SourceAlpha" stdDeviation="6"/><feOffset dy="4"/>` +
    `<feComponentTransfer><feFuncA type="linear" slope=".28"/></feComponentTransfer>` +
    `<feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
    `<linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".14"/><stop offset=".5" stop-color="#ffffff" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity=".08"/></linearGradient>` +
    `</defs>` +
    `<g filter="url(#lift)"><rect class="p" x="12" y="12" width="616" height="372" rx="12"/></g>` +
    `<rect x="12" y="12" width="616" height="372" rx="12" fill="#808080" filter="url(#paper)"/>` +
    `<rect x="12" y="12" width="616" height="372" rx="12" fill="url(#sheen)"/>` +
    `<rect class="a" x="12" y="12" width="616" height="5" rx="2"/>` +
    // The perforation between the card and its stub.
    `<path class="si" d="M472 30 V370" stroke-width="1.2" stroke-dasharray="2 5" opacity=".4"/>` +
    `<text class="a" x="36" y="56" font-size="10" font-weight="700" letter-spacing="2.6">${xml(lay.title.toUpperCase())}</text>` +
    `<text class="i" x="36" y="${96 + size * 0.15}" font-size="${size}" font-weight="700">${label}</text>` +
    `<text class="i" x="36" y="${122 + size * 0.15}" font-size="13" opacity=".7">${xml(era.name)}</text>` +
    fields +
    histogram(s, 36, 330) +
    `<text class="i" x="492" y="${kind === 'postcard' ? 214 : 70}" font-size="8.5" letter-spacing="1.6" opacity=".58">${xml(lay.stubLabel.toUpperCase())}</text>` +
    `<text class="i m" x="492" y="${kind === 'postcard' ? 244 : 112}" font-size="${lay.stubValue.length > 5 ? 22 : 34}" font-weight="700">${xml(lay.stubValue)}</text>` +
    `<text class="i" x="492" y="${kind === 'postcard' ? 270 : 140}" font-size="8.5" letter-spacing="1.4" opacity=".55">${xml(band.toUpperCase())}</text>` +
    ornament(kind, s) +
    `<text class="i" x="616" y="372" font-size="7.5" letter-spacing="1.6" text-anchor="end" opacity=".45">CLAUDE THEMES RECEIVER</text>` +
    `</svg>`
  )
}
