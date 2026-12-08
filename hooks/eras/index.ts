import type { Era } from '../era.js'
import { fitWide } from '../fit.js'
import { ERA as EE1920 } from './e1920.js'
import { ERA as EE1930 } from './e1930.js'
import { ERA as EE1940 } from './e1940.js'
import { ERA as EE1950 } from './e1950.js'
import { ERA as EE1960 } from './e1960.js'
import { ERA as EE1970 } from './e1970.js'
import { ERA as EE1980 } from './e1980.js'
import { ERA as EE1990 } from './e1990.js'
import { ERA as EE2000 } from './e2000.js'
import { ERA as S_NEON } from './neon.js'
import { ERA as S_WILDS } from './wilds.js'
import { ERA as S_ORBIT } from './orbit.js'
import { ERA as S_HOTEL } from './hotel.js'
import { ERA as S_DUNES } from './dunes.js'
import { ERA as S_TOKYO } from './tokyo.js'
import { ERA as S_NYC } from './nyc.js'
import { ERA as S_MIAMI } from './miami.js'
import { ERA as S_SF } from './sf.js'
import { ERA as S_LONDON } from './london.js'
import { ERA as S_SINGAPORE } from './singapore.js'
import { ERA as S_PARIS } from './paris.js'
import { ERA as S_KYOTO } from './kyoto.js'
import { ERA as S_ANCIENT_ROME } from './ancientrome.js'
import { ERA as S_ROME } from './rome.js'
import { ERA as S_RIVIERA } from './riviera.js'
import { ERA as S_LAB } from './lab.js'
import { ERA as S_MARKET } from './market.js'
import { ERA as S_DEPARTURES } from './departures.js'
import { ERA as S_OBSERVATORY } from './observatory.js'

// A station still being built borrows the 1970s scene; it stays off the list until it has
// a scene of its own, so picking a theme never shows the wrong one.
const isBuilt = (era: Era) => era.id === EE1970.id || era.scene !== EE1970.scene

// The themes, band by band: decades, cinema, cities, world, studio. Every scene gets the
// shared wide-window rules, so its side art fits any window.
export const ERAS: readonly Era[] = [
  EE1920,
  EE1930,
  EE1940,
  EE1950,
  EE1960,
  EE1970,
  EE1980,
  EE1990,
  EE2000,
  S_NEON,
  S_WILDS,
  S_ORBIT,
  S_HOTEL,
  S_DUNES,
  S_TOKYO,
  S_NYC,
  S_MIAMI,
  S_SF,
  S_LONDON,
  S_SINGAPORE,
  S_PARIS,
  S_KYOTO,
  S_ANCIENT_ROME,
  S_ROME,
  S_RIVIERA,
  S_LAB,
  S_MARKET,
  S_DEPARTURES,
  S_OBSERVATORY,
]
  .filter(isBuilt)
  .map(era => ({ ...era, scene: fitWide(era.scene) }))
