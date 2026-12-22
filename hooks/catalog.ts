// The themes as lists: categories, favorites, stepping, searching, and which controls the
// picker row has room for. Nothing here touches the session.
import type { Band, Era } from './era.js'
import { ERAS } from './eras/index.js'

/** What the category list can show: a category, or the person's favorites. */
export type Shelf = Band | 'favorites'

const ALL_BANDS: readonly { id: Band; label: string }[] = [
  { id: 'decades', label: 'Decades' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'cities', label: 'Cities' },
  { id: 'world', label: 'World' },
  { id: 'studio', label: 'Other' },
]

/** The theme a first session opens on, and the stand-in for an id that no longer exists. */
export const HOME: Era = ERAS.find(era => era.id === 'e1970') ?? ERAS[0]!

export const isTheme = (id: unknown): id is string => typeof id === 'string' && ERAS.some(era => era.id === id)

/** The theme with this id, or the 1970s when there is none (an old or unknown id). */
export const eraOf = (id: string): Era => ERAS.find(era => era.id === id) ?? HOME

export const bandOf = (era: Era): Band => era.band ?? 'decades'

/** The themes in a category, in order. */
export const themesOn = (band: Band): Era[] => ERAS.filter(era => bandOf(era) === band)

/** The categories that have a theme in them: an empty one is never offered. */
export const BANDS = ALL_BANDS.filter(each => themesOn(each.id).length > 0)

export const bandLabel = (band: Band): string => ALL_BANDS.find(each => each.id === band)?.label ?? 'Decades'

/** The favorites as themes, in the catalog's order; ids that no longer exist are left out. */
export const favoritesOf = (ids: readonly string[]): Era[] => ERAS.filter(era => ids.includes(era.id))

/**
 * The list on show: the favorites while the person browses those and the theme is one of
 * them, otherwise the theme's own category.
 */
export const shelfOf = (era: Era, wantsFavorites: boolean, favorites: readonly string[]): Shelf =>
  wantsFavorites && favorites.includes(era.id) ? 'favorites' : bandOf(era)

export const listOf = (shelf: Shelf, favorites: readonly string[]): Era[] =>
  shelf === 'favorites' ? favoritesOf(favorites) : themesOn(shelf)

/** The category list's options: Favorites leads it once there is one. */
export const shelfOptions = (favorites: readonly string[]): { value: Shelf; label: string }[] => [
  ...(favoritesOf(favorites).length > 0 ? [{ value: 'favorites' as const, label: 'Favorites' }] : []),
  ...BANDS.map(each => ({ value: each.id, label: each.label })),
]

const wrapIn = <T,>(list: readonly T[], index: number): T => list[((index % list.length) + list.length) % list.length]!

/** The theme `by` places along a list, wrapping at its ends: what the arrows do. */
export const stepIn = (list: readonly Era[], era: Era, by: number): Era =>
  list.length === 0 ? era : wrapIn(list, Math.max(0, list.indexOf(era)) + by)

/** The category `by` places after a theme's own. */
export const bandAfter = (era: Era, by: number): Band => wrapIn(BANDS, BANDS.findIndex(each => each.id === bandOf(era)) + by).id

/** Any theme but this one. */
export const surprise = (era: Era | undefined): Era => {
  const others = ERAS.filter(each => each !== era)
  return others[Math.floor(Math.random() * others.length)] ?? HOME
}

const plain = (text: string): string => text.trim().toLowerCase().replace(/\s+/g, ' ')

/** The category these words name, if they name one. */
export const findBand = (words: string): Band | undefined => {
  const w = plain(words)
  return BANDS.find(each => each.id === w || each.label.toLowerCase() === w)?.id
}

/**
 * The theme these words name: a chip ('20s', 'NYC'), a decade or a year ('1984'), a theme's
 * name or place ('new york', 'walnut'), or the start of one.
 */
export const findTheme = (words: string): Era | undefined => {
  const w = plain(words).replace(/^the\s+/, '')
  const names = (era: Era) => [era.short, era.label, era.id, era.name].map(plain)

  const exact = ERAS.find(era => names(era).includes(w))
  if (exact !== undefined) {
    return exact
  }

  const year = /^(?:19|20)?(\d)\d?s?$/.exec(w)
  if (year !== null) {
    const decade = w.startsWith('20') || w === '00s' ? '2000s' : `19${year[1]}0s`
    return ERAS.find(era => era.label === decade)
  }

  return w.length >= 3 ? ERAS.find(era => names(era).some(name => name.startsWith(w) || name.includes(` ${w}`))) : undefined
}

/** Which controls the picker row shows. The theme list and the gallery are always there. */
export type RowPlan = { hasBand: boolean; hasArrows: boolean; hasSound: boolean }

// The widths, in the row's own cells, below which a control leaves it. The chat column is
// about 60 cells wide, and every control together needs about that: so the whole row fits on
// one line at the usual width, and a narrower one gives up controls (all of them are in the
// gallery too) before it would wrap.
const SOUND_FROM = 58
const ARROWS_FROM = 47
const BAND_FROM = 38

export const rowPlan = (columns: number): RowPlan => {
  // A surface that does not say its width gets the whole row; it can still wrap.
  const room = Number.isFinite(columns) && columns > 0 ? columns : SOUND_FROM

  return { hasBand: room >= BAND_FROM, hasArrows: room >= ARROWS_FROM, hasSound: room >= SOUND_FROM }
}
