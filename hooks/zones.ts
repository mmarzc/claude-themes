// City clocks: the time where each real-place station is, worked out from UTC with each
// region's daylight-saving rule, so it needs no time-zone database.

type Rule = 'none' | 'us' | 'eu'

type Zone = {
  /** Standard time's offset from UTC, in hours. */
  offset: number
  /** When clocks go forward an hour. */
  rule: Rule
}

const JAPAN: Zone = { offset: 9, rule: 'none' }
const ITALY: Zone = { offset: 1, rule: 'eu' }
const US_EAST: Zone = { offset: -5, rule: 'us' }

/** The stations that are real places, by id. */
export const ZONES: Readonly<Record<string, Zone>> = {
  tokyo: JAPAN,
  kyoto: JAPAN,
  nyc: US_EAST,
  miami: US_EAST,
  sf: { offset: -8, rule: 'us' },
  london: { offset: 0, rule: 'eu' },
  paris: ITALY,
  ancientrome: ITALY,
  rome: ITALY,
  riviera: ITALY,
  singapore: { offset: 8, rule: 'none' },
}

const HOUR = 3_600_000

/** Midnight UTC of the `n`th Sunday (1-based) of a month; n = -1 is the last. */
const sunday = (year: number, month: number, n: number): number => {
  if (n < 0) {
    const last = new Date(Date.UTC(year, month + 1, 0))
    return Date.UTC(year, month, last.getUTCDate() - last.getUTCDay())
  }

  const first = new Date(Date.UTC(year, month, 1)).getUTCDay()
  return Date.UTC(year, month, 1 + ((7 - first) % 7) + (n - 1) * 7)
}

/** Whether daylight-saving time is on at `utc` under `zone`. */
const summer = (utc: number, zone: Zone): boolean => {
  const year = new Date(utc).getUTCFullYear()
  if (zone.rule === 'eu') {
    // Last Sunday of March to last Sunday of October, at 01:00 UTC.
    return utc >= sunday(year, 2, -1) + HOUR && utc < sunday(year, 9, -1) + HOUR
  }

  if (zone.rule === 'us') {
    // Second Sunday of March to first Sunday of November, at 02:00 local.
    const start = sunday(year, 2, 2) + (2 - zone.offset) * HOUR
    const end = sunday(year, 10, 1) + (1 - zone.offset) * HOUR
    return utc >= start && utc < end
  }

  return false
}

const hhmm = (date: Date): string =>
  `${String(date.getUTCHours()).padStart(2, '0')}:${String(date.getUTCMinutes()).padStart(2, '0')}`

/** The time at a station's city, 'HH:MM', or undefined where it is not a real place. */
export const cityTime = (id: string, utc: number): string | undefined => {
  const zone = ZONES[id]
  if (zone === undefined) {
    return undefined
  }

  const offset = zone.offset + (summer(utc, zone) ? 1 : 0)
  return hhmm(new Date(utc + offset * HOUR))
}
