// The live layer: a transparent SVG drawn over a theme's scene, redrawn once a minute so a
// clock in the scene can show the real time. It shares the scene's 1600x1000 view and its
// .L/.R/.T/.B groups, and gets the scene's own window-fitting rules, so whatever it draws
// inside .L sits exactly on the scene's left-hand art at any window size. It shows nothing
// from the chat: the scenes are backgrounds, not dashboards.

import type { ToolFamily } from '../types'

/** What a live layer is drawn from: the time. */
export type Live = {
  /** The person's own time, 'HH:MM'. */
  clock: string
  /**
   * The time where the station is, 'HH:MM': Tokyo's in Tokyo, Paris's in Paris. The same as
   * `clock` for a station that is not a real place. Draw it on the city's own clock.
   */
  local: string
}

/** Two sample times, for previews and tests: a morning and an afternoon. */
export const IDLE: Live = { clock: '09:00', local: '23:00' }
export const SAMPLE: Live = { clock: '14:05', local: '04:05' }
/** The four lights of the day, for previews and tests of a sky layer. */
export const DAY: readonly Live[] = [
  { clock: '06:40', local: '06:40' },
  { clock: '12:30', local: '12:30' },
  { clock: '18:50', local: '18:50' },
  { clock: '23:30', local: '23:30' },
]

/** The hour and minute of an 'HH:MM' time, as numbers. */
export const hm = (time: string): [number, number] => {
  const [h, m] = time.split(':').map(Number)
  return [h ?? 0, m ?? 0]
}

/** The light at a time of day, for a sky layer (era.ts `sky`). */
export type Daylight = {
  /** The part of the day. Dawn and dusk are the hour either side of sunrise and sunset. */
  phase: 'night' | 'dawn' | 'day' | 'dusk'
  /** How high the sun stands: 1 at midday, 0 at sunrise and sunset, -1 at midnight. */
  sun: number
  /** How far through the day: 0 at midnight, 0.5 at noon, toward 1 at the next midnight. */
  day: number
}

/**
 * The light at 'HH:MM', on an even day the year round: sunrise about 06:45, midday about
 * 12:45, sunset about 18:45. daylight('12:45').phase is 'day'; daylight('19:00') is 'dusk'.
 */
export const daylight = (time: string): Daylight => {
  const [h, m] = hm(time)
  const day = (((h % 24) + m / 60) / 24) % 1
  const sun = Math.cos(2 * Math.PI * (day - 0.53))
  const phase = sun > 0.26 ? 'day' : sun < -0.26 ? 'night' : day < 0.53 ? 'dawn' : 'dusk'

  return { phase, sun: Number(sun.toFixed(3)), day: Number(day.toFixed(4)) }
}

/** Two '#rrggbb' colours mixed: mix('#000000', '#ffffff', 0.5) is '#808080'. */
export const mix = (from: string, to: string, t: number): string => {
  const a = Number.parseInt(from.slice(1), 16)
  const b = Number.parseInt(to.slice(1), 16)
  const k = Math.min(1, Math.max(0, t))
  const channel = (shift: number) => Math.round(((a >> shift) & 255) * (1 - k) + ((b >> shift) & 255) * k)

  return `#${[16, 8, 0].map(shift => channel(shift).toString(16).padStart(2, '0')).join('')}`
}

/** A clock hand's angle in degrees, 0 at twelve: hand('14:05', 'hour') is 62.5. */
export const hand = (time: string, which: 'hour' | 'minute'): number => {
  const [h, m] = hm(time)
  return which === 'hour' ? ((h % 12) + m / 60) * 30 : m * 6
}

/**
 * Text made safe for a scene: only letters, digits, spaces and . _ : / @ + - , stay;
 * trimmed to `max` characters.
 */
export const safe = (text: string, max = 24): string =>
  text
    .replace(/[^A-Za-z0-9 ._:/@+,-]/g, '')
    .slice(0, max)
    .trim()

/**
 * Retired: scenes show no chat activity any more. Kept only so stations still being rebuilt
 * keep loading; remove once no station imports it.
 */
export const VERB: Readonly<Record<string, string>> = {}

/** Retired with VERB: a number rounded to `digits` places, without trailing zeros. */
export const num = (value: number, digits = 2): string => String(Number(value.toFixed(digits)))

/** Retired with VERB: what a station used to draw from the chat's log. */
export type LogEntry = { family: ToolFamily; target: string; isError: boolean }
export type { ToolFamily }

/** A number with leading zeros: pad(7, 3) is '007'. */
export const pad = (value: number, width: number): string => String(Math.max(0, Math.floor(value))).padStart(width, '0')

/**
 * The layer's shell: the scene's view, transparent, with `css` in its style block.
 * Draw side art inside <g class="L"> / <g class="R">, bands inside .T / .B, exactly as the
 * scene does, and put no transform attribute on those four groups.
 */
export const layer = (body: string, css = ''): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice"><style>${css}</style>${body}</svg>`
