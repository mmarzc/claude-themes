import { expect, test } from 'claude-code/testing'

import { cityTime } from './zones.js'

const at = (iso: string) => Date.parse(iso)

test("city clocks keep each city's time, daylight saving included", () => {
  // Winter: 12:00 UTC on 15 January.
  const winter = at('2026-01-15T12:00:00Z')
  expect(cityTime('tokyo', winter)).toBe('21:00')
  expect(cityTime('nyc', winter)).toBe('07:00')
  expect(cityTime('sf', winter)).toBe('04:00')
  expect(cityTime('london', winter)).toBe('12:00')
  expect(cityTime('paris', winter)).toBe('13:00')
  expect(cityTime('singapore', winter)).toBe('20:00')

  // Summer: 12:00 UTC on 15 July.
  const summer = at('2026-07-15T12:00:00Z')
  expect(cityTime('nyc', summer)).toBe('08:00')
  expect(cityTime('miami', summer)).toBe('08:00')
  expect(cityTime('sf', summer)).toBe('05:00')
  expect(cityTime('london', summer)).toBe('13:00')
  expect(cityTime('rome', summer)).toBe('14:00')
  expect(cityTime('kyoto', summer)).toBe('21:00')

  // The changeovers: Europe on 29 March 2026 at 01:00 UTC, the US on 8 March at 07:00 UTC in New York.
  expect(cityTime('london', at('2026-03-29T00:59:00Z'))).toBe('00:59')
  expect(cityTime('london', at('2026-03-29T01:00:00Z'))).toBe('02:00')
  expect(cityTime('nyc', at('2026-03-08T06:59:00Z'))).toBe('01:59')
  expect(cityTime('nyc', at('2026-03-08T07:00:00Z'))).toBe('03:00')

  // Stations that are not real places have no city clock.
  expect(cityTime('e1970', winter)).toBeUndefined()
  expect(cityTime('departures', winter)).toBeUndefined()
})
