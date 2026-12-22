import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Clarity, Opening, Rpm, ToolFamily } from '../types'
import {
  HOME,
  bandAfter,
  bandLabel,
  bandOf,
  eraOf,
  findBand,
  findTheme,
  isTheme,
  listOf,
  rowPlan,
  shelfOf,
  shelfOptions,
  stepIn,
  surprise,
  themesOn,
} from './catalog.js'
import type { Shelf } from './catalog.js'
import { miniature, refusal } from './drawable.js'
import type { Era } from './era.js'
import { mergeLayer, SKY_MARK } from './fit.js'
import { guideOf } from './guide.js'
import { safeOpacity, safeStyle } from './limits.js'
import type { Live } from './live.js'
import {
  CLARITY,
  CLARITY_OPTIONS,
  OPENING_OPTIONS,
  ROTATE_OPTIONS,
  SOUND_OPTIONS,
  isClarity,
  isOpening,
  isSpeed,
  levelOf,
  minutesOf,
  speedFor,
  volumeStep,
} from './settings.js'
import { souvenirOf } from './souvenir.js'
import type { Session } from './souvenir.js'
import { cityTime } from './zones.js'

const PLUGIN = 'themes-for-claude'
const GALLERY = 'theme-gallery'
const SOUVENIR = 'theme-souvenir'

// ------------------------------------------------------------------ state
const theme = atom({ plugin: 'themes-for-claude', key: 'theme' } as const, '')
const isOff = atom({ plugin: 'themes-for-claude', key: 'isOff' } as const, false)
const favorites = atom({ plugin: 'themes-for-claude', key: 'favorites' } as const, [] as string[])
const wantsFavorites = atom({ plugin: 'themes-for-claude', key: 'wantsFavorites' } as const, false)
const places = atom({ plugin: 'themes-for-claude', key: 'places' } as const, {} as Record<string, string>)
const clarity = atom({ plugin: 'themes-for-claude', key: 'clarity' } as const, 'balanced' as Clarity)
const opening = atom({ plugin: 'themes-for-claude', key: 'opening' } as const, 'last' as Opening)
const drift = atom({ plugin: 'themes-for-claude', key: 'drift' } as const, 0 as Rpm)
const clips = atom({ plugin: 'themes-for-claude', key: 'clips' } as const, true)
const volume = atom({ plugin: 'themes-for-claude', key: 'volume' } as const, 1)
const turns = atom({ plugin: 'themes-for-claude', key: 'turns' } as const, 0)
const tools = atom({ plugin: 'themes-for-claude', key: 'tools' } as const, 0)
const errors = atom({ plugin: 'themes-for-claude', key: 'errors' } as const, 0)
const tick = atom({ plugin: 'themes-for-claude', key: 'tick' } as const, 0)
const NO_CALLS: Record<ToolFamily, number> = { read: 0, shell: 0, edit: 0, web: 0, agent: 0, other: 0 }
const tally = atom({ plugin: 'themes-for-claude', key: 'tally' } as const, NO_CALLS)
const visited = atom({ plugin: 'themes-for-claude', key: 'visited' } as const, [] as string[])

// This load's own: when the theme last changed, when the session started, the clock's timer.
let lastTuneAt = 0
let startedAt = 0
let timer: { cancel: () => void } | undefined
let loading: Promise<void> | undefined

// ------------------------------------------------------------------ what is kept between sessions
// In the mod's own store. A busy or missing store is never an error: the choice holds for
// this session, and the defaults stand for the next.
const kept = async ($: EngineInterface, key: string): Promise<unknown> => {
  try {
    return await $.store.get(key)
  } catch {
    return undefined
  }
}

const keep = async ($: EngineInterface, key: string, value: unknown) => {
  try {
    await $.store.set(key, value as never)
  } catch {
    // Still set for this session.
  }
}

const loadKept = async ($: EngineInterface) => {
  const sound = await kept($, 'sound')
  if (typeof sound === 'boolean') {
    await update($, clips, () => sound)
  }
  const level = await kept($, 'volume')
  if (typeof level === 'number' && Number.isFinite(level)) {
    await update($, volume, () => volumeStep(level).level)
  }
  const strength = await kept($, 'clarity')
  if (isClarity(strength)) {
    await update($, clarity, () => strength)
  }
  const first = await kept($, 'opening')
  if (isOpening(first)) {
    await update($, opening, () => first)
  }
  const speed = await kept($, 'rotate')
  if (isSpeed(speed)) {
    await update($, drift, () => speed)
  }
  const off = await kept($, 'off')
  if (typeof off === 'boolean') {
    await update($, isOff, () => off)
  }
  const stars = await kept($, 'favorites')
  if (Array.isArray(stars)) {
    await update($, favorites, () => stars.filter(isTheme))
  }

  // This session's theme survives a reload; a new session opens on the last one, or on a
  // surprise where the person asked for that.
  if ((await read($, theme)) === '') {
    const last = await kept($, 'theme')
    const lastEra = isTheme(last) ? eraOf(last) : undefined
    const opens = first === 'surprise' ? surprise(lastEra) : (lastEra ?? HOME)
    await update($, theme, () => opens.id)
  }
}

/** Reads what was kept, once: the picker may be drawn before the session starts. */
const load = ($: EngineInterface): Promise<void> => {
  loading ??= loadKept($).catch(() => undefined)
  return loading
}

// ------------------------------------------------------------------ sound: only when you do something
/** Whether anything that draws themes is attached: a terminal shows none, so it hears none. */
const isThemed = async ($: EngineInterface): Promise<boolean> => {
  try {
    return (await $.session.surfaces()).some(surface => surface === 'desktop' || surface === 'mobile')
  } catch {
    return true
  }
}

const play = async ($: EngineInterface, asset: string, gain = 1) => {
  if ((await read($, isOff)) || !(await read($, clips)) || !(await isThemed($))) {
    return
  }
  const level = await read($, volume)
  $.audio.play({ asset: `sounds/${asset}.wav` }, { gain: gain * level }).catch(() => undefined)
}

/** The mechanical click of a control. */
const click = ($: EngineInterface) => play($, 'switch', 0.7)

/** Sounds on or off: the click is heard on the way off, and again once they are back on. */
const setSound = async ($: EngineInterface, isOn: boolean) => {
  if (!isOn) {
    await click($)
  }
  await update($, clips, () => isOn)
  await keep($, 'sound', isOn)
  if (isOn) {
    await click($)
  }
}

/** The sound list: off, or on at a volume, with a click at the new level so it can be heard. */
const pickSound = async ($: EngineInterface, value: string) => {
  const level = levelOf(value)
  if (level === undefined) {
    await setSound($, false)
    return
  }
  await update($, volume, () => level)
  await keep($, 'volume', level)
  await setSound($, true)
}

// ------------------------------------------------------------------ the look
/** Sends a theme's look; answers whether something is attached that draws it. */
const setLook = async ($: EngineInterface, era: Era): Promise<boolean> => {
  const { blur, opacity } = CLARITY[await read($, clarity)]
  const base: ThemeSetArgs = {
    colors: era.colors,
    // The app's frosted panels over the scene, the same for every theme.
    backdrop: { scene: era.id, glass: { ...era.glass, blur, opacity: safeOpacity(opacity) } },
    // A one-mode theme (an always-night city) holds the app in that mode while it is on.
    ...(era.scheme === undefined ? {} : { overrideColorScheme: era.scheme }),
  }
  // The look with its message styles, then without, for builds that refuse them. Only a look
  // refused both ways is worth a line in the transcript.
  let refused: unknown
  for (const look of [{ ...base, style: safeStyle(era.style) }, base]) {
    try {
      return (await $.theme.set(look)).isDrawn
    } catch (error) {
      refused = error
    }
  }
  $.ui.log(`${PLUGIN}: the ${era.label} look was refused: ${String(refused)}`)

  return false
}

/** The theme on screen, or the one that will be. */
const current = async ($: EngineInterface): Promise<Era> => eraOf(await read($, theme))

/** What the pickers show: the theme, the list it is in, and that list's themes. */
const browsing = async ($: EngineInterface): Promise<{ era: Era; shelf: Shelf; list: Era[]; stars: string[] }> => {
  const era = await current($)
  const stars = await read($, favorites)
  const shelf = shelfOf(era, await read($, wantsFavorites), stars)

  return { era, shelf, list: listOf(shelf, stars), stars }
}

// 'person' is someone choosing: the control clicks, the theme's own sound follows and the
// choice is kept. 'drift' (the rotation) changes the look silently.
const tune = async ($: EngineInterface, era: Era, how: 'person' | 'drift'): Promise<boolean> => {
  lastTuneAt = await $.clock.now()
  await update($, theme, () => era.id)
  await update($, visited, ids => (ids.includes(era.id) ? ids : [...ids, era.id]))
  await update($, places, was => ({ ...was, [bandOf(era)]: era.id }))
  if (how === 'person' && (await read($, isOff))) {
    await update($, isOff, () => false)
    await keep($, 'off', false)
  }
  const isDrawn = await setLook($, era)
  await keep($, 'theme', era.id)
  if (how !== 'person') {
    return isDrawn
  }

  if (startedAt === 0) {
    // A new chat's session starts with its first message; the choice is kept and shows then.
    $.ui.toast(`${era.label} will show when you send your first message`)
    return isDrawn
  }

  const tunedAt = lastTuneAt
  // The theme's own sound, unless the person has already moved on.
  $.clock.after(220, () => void (lastTuneAt === tunedAt && play($, `${era.id}-ident`)))

  return isDrawn
}

// Picking from a list: only a different theme changes anything.
const pick = async ($: EngineInterface, id: string) => {
  if (isTheme(id) && (id !== (await read($, theme)) || (await read($, isOff)))) {
    await tune($, eraOf(id), 'person')
  }
}

// A category opens on the theme last used in it, or its first.
const pickShelf = async ($: EngineInterface, value: string) => {
  const { era, shelf, stars } = await browsing($)
  if (value === shelf) {
    return
  }
  await update($, wantsFavorites, () => value === 'favorites')
  if (value === 'favorites') {
    const first = listOf('favorites', stars)[0]
    if (first !== undefined && !stars.includes(era.id)) {
      await tune($, first, 'person')
    }
    return
  }

  const band = findBand(value)
  if (band === undefined || band === bandOf(era)) {
    return
  }
  const last = (await read($, places))[band]
  await tune($, themesOn(band).find(each => each.id === last) ?? themesOn(band)[0]!, 'person')
}

/** The next theme in the list on show, or the one before. */
const stepBy = async ($: EngineInterface, by: number, how: 'person' | 'drift' = 'person') => {
  const { era, list } = await browsing($)
  await tune($, stepIn(list, era, by), how)
}

const toggleFavorite = async ($: EngineInterface): Promise<boolean> => {
  const era = await current($)
  const isStarred = !(await read($, favorites)).includes(era.id)
  await update($, favorites, ids => (isStarred ? [...ids.filter(id => id !== era.id), era.id] : ids.filter(id => id !== era.id)))
  await keep($, 'favorites', await read($, favorites))
  await click($)

  return isStarred
}

/** Back to Claude's own look, until the person picks a theme again. */
const turnOff = async ($: EngineInterface) => {
  await click($)
  await update($, isOff, () => true)
  await keep($, 'off', true)
  await $.theme.clear()
}

const turnOn = async ($: EngineInterface) => {
  await tune($, await current($), 'person')
}

const setClarity = async ($: EngineInterface, value: string) => {
  if (!isClarity(value)) {
    return
  }
  await update($, clarity, () => value)
  await keep($, 'clarity', value)
  await click($)
  if (!(await read($, isOff))) {
    await setLook($, await current($))
  }
}

const setRotation = async ($: EngineInterface, speed: Rpm) => {
  lastTuneAt = await $.clock.now()
  await update($, drift, () => speed)
  await keep($, 'rotate', speed)
  await click($)
}

const setOpening = async ($: EngineInterface, value: string) => {
  if (isOpening(value)) {
    await update($, opening, () => value)
    await keep($, 'opening', value)
    await click($)
  }
}

const openGallery = async ($: EngineInterface) => {
  await click($)
  await $.ui.open({ id: GALLERY, title: 'Themes' })
}

// ------------------------------------------------------------------ the clock
const hhmm = (time: Date) => `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`

// On each minute: move the scene clocks, and change the theme if it is due. The next beat is
// set first, so one that fails never stops the clock.
const beat = async ($: EngineInterface) => {
  const now = await $.clock.now()
  timer?.cancel()
  timer = $.clock.after(60_000 - (now % 60_000) + 50, () => void beat($).catch(() => undefined))
  if (await read($, isOff)) {
    return
  }

  const minute = Math.floor(now / 60_000)
  if ((await read($, tick)) !== minute) {
    await update($, tick, () => minute)
  }
  const minutes = minutesOf(await read($, drift))
  if (minutes > 0 && now - lastTuneAt >= minutes * 60_000 - 5_000) {
    await stepBy($, 1, 'drift')
  }
}

// What the clock layers are drawn from: the time here, and the time in the theme's city.
const liveState = async ($: EngineInterface, id: string): Promise<Live> => {
  await read($, tick)
  const now = await $.clock.now()
  const clock = hhmm(new Date(now))

  return { clock, local: cityTime(id, now) ?? clock }
}

// ------------------------------------------------------------------ the scene
// The film pass every theme gets unless it sets its own: a fine grain, a soft lens falloff,
// and the reading lane that calms the scene behind the chat column.
const FILM = { grain: 0.022, vignette: 0.16, lane: 0.8 }
// The mode, for the film pass: a speck at the very middle of the scene, light in light mode and
// dark in dark. The pass reads it to keep the reading lane light enough (or dark enough) for
// the words over it, then paints over it. Where the app shows the scene without the pass
// (Reduce Motion, no GPU) the speck stays, so it is tiny and close to the wall's own tone.
const MODE_MARK =
  '<style>.wsm{fill:#2a2a2a}@media (prefers-color-scheme:light){.wsm{fill:#d6d6d6}}</style><rect class="wsm" x="798.5" y="498.5" width="3" height="3"/>'
const withModeMark = (source: string): string => {
  const end = source.lastIndexOf('</svg>')
  return end < 0 ? source : source.slice(0, end) + MODE_MARK + source.slice(end)
}

// A scene the app would leave blank gives way to a simpler one: the scene without its sky and
// clock, or else the guide's miniature of it filled edge to edge, so the window never goes bare.
// Each theme's refusal is named once.
const refusedScenes = new Set<string>()
const drawableScene = ($: EngineInterface, era: Era, layered: string): string | undefined => {
  const why = refusal(layered)
  if (why === undefined) {
    return layered
  }
  if (!refusedScenes.has(era.id)) {
    refusedScenes.add(era.id)
    $.ui.log(`${PLUGIN}: the ${era.label} scene would draw blank, as ${why}; a simpler one shows instead.`)
  }

  return [era.scene, era.thumb === undefined ? undefined : miniature(era.thumb)].find(each => each !== undefined && refusal(each) === undefined)
}

// The scene with its sky and clock drawn in, so the film pass treats them as one picture. A
// layer that fails is left out. The last one is kept: a setting changing redraws the backdrop
// with the same picture.
let drawn: { key: string; source: string | undefined } | undefined
const sceneOf = ($: EngineInterface, era: Era, state: Live | undefined): string | undefined => {
  const key = `${era.id} ${state?.clock} ${state?.local}`
  if (drawn?.key === key) {
    return drawn.source
  }

  let source = era.scene
  try {
    source = era.sky === undefined || state === undefined ? source : mergeLayer(source, era.sky(state), 'wsk', SKY_MARK)
  } catch (error) {
    $.ui.log(`${PLUGIN}: the ${era.label} sky failed: ${String(error)}`)
  }
  try {
    source = era.live === undefined || state === undefined ? source : mergeLayer(source, era.live(state))
  } catch (error) {
    $.ui.log(`${PLUGIN}: the ${era.label} clock failed: ${String(error)}`)
  }
  const shown = drawableScene($, era, source)
  drawn = { key, source: shown === undefined ? undefined : withModeMark(shown) }

  return drawn.source
}

// ------------------------------------------------------------------ the souvenir
// The souvenir's meter: what kind of work each tool call was.
const FAMILY: Record<string, ToolFamily> = {
  Read: 'read',
  Grep: 'read',
  Glob: 'read',
  LS: 'read',
  NotebookRead: 'read',
  Bash: 'shell',
  BashOutput: 'shell',
  KillShell: 'shell',
  Edit: 'edit',
  Write: 'edit',
  MultiEdit: 'edit',
  NotebookEdit: 'edit',
  WebFetch: 'web',
  WebSearch: 'web',
  Agent: 'agent',
  Task: 'agent',
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

// What the souvenir sums up: this session so far.
const sessionOf = async ($: EngineInterface, era: Era): Promise<Session> => {
  const now = await $.clock.now()
  const today = new Date(now)
  const began = new Date(startedAt > 0 ? startedAt : now)

  return {
    date: `${today.getDate()} ${MONTHS[today.getMonth()]} ${today.getFullYear()}`,
    from: hhmm(began),
    to: hhmm(today),
    local: cityTime(era.id, now),
    minutes: startedAt > 0 ? Math.floor((now - startedAt) / 60_000) : 0,
    turns: await read($, turns),
    tools: await read($, tools),
    errors: await read($, errors),
    tally: { ...NO_CALLS, ...(await read($, tally)) },
    themes: Math.max(1, (await read($, visited)).length),
  }
}

const openSouvenir = async ($: EngineInterface) => {
  await click($)
  await $.ui.open({ id: SOUVENIR, title: 'Souvenir' })
}

// Saves the card as an SVG in the project, under theme-souvenirs/.
const saveSouvenir = async ($: EngineInterface) => {
  const era = await current($)
  const now = new Date(await $.clock.now())
  const two = (value: number) => String(value).padStart(2, '0')
  const stamp = `${now.getFullYear()}${two(now.getMonth() + 1)}${two(now.getDate())}-${two(now.getHours())}${two(now.getMinutes())}`
  const path = `theme-souvenirs/${era.id}-${stamp}.svg`
  try {
    await $.fs.write(path, souvenirOf(era, bandLabel(bandOf(era)), await sessionOf($, era)))
  } catch {
    $.ui.toast('Could not save the souvenir')
    return
  }
  await click($)
  $.ui.toast(`Saved ${path}`)
}

// ------------------------------------------------------------------ /tune
const rotateCommand = async ($: EngineInterface, words: string): Promise<string> => {
  const asked = /\d+/.exec(words)?.[0]
  if (words.endsWith('off') || asked === '0') {
    await setRotation($, 0)
    return 'The theme stays put.'
  }
  const speed = asked === undefined ? speedFor(10) : speedFor(Number(asked))
  if (speed === undefined) {
    return 'Themes can rotate every 10, 6 or 2 minutes: /tune rotate 10, or /tune rotate off.'
  }
  await setRotation($, speed)

  return `The theme changes every ${minutesOf(speed)} minutes, within the list you are browsing.`
}

const tuneCommand = async ($: EngineInterface, args: string): Promise<string> => {
  const words = args.trim().toLowerCase()
  const era = await current($)
  let isDrawn = true

  switch (words) {
    case 'gallery':
    case 'guide':
    case 'list':
      await openGallery($)
      return 'The theme gallery is open.'
    case 'souvenir':
      await openSouvenir($)
      return 'Your session souvenir is open.'
    case 'off':
      await turnOff($)
      return 'Themes are off. /tune on brings them back.'
    case 'favorite':
      return (await toggleFavorite($)) ? `${era.label} is a favorite.` : `${era.label} is no longer a favorite.`
    case 'mute':
    case 'sound': {
      const isOn = !(await read($, clips))
      await setSound($, isOn)
      return isOn ? 'Sounds on.' : 'Sounds off.'
    }
    case 'vivid':
    case 'balanced':
    case 'calm':
      await setClarity($, words)
      return `Scene strength: ${CLARITY[words].label}.`
    case 'favorites':
      if ((await read($, favorites)).length === 0) {
        return 'No favorites yet. /tune favorite adds the theme on screen.'
      }
      await pickShelf($, 'favorites')
      break
    case 'on':
      isDrawn = await tune($, era, 'person')
      break
    case '':
    case 'next':
      await stepBy($, 1)
      break
    case 'prev':
    case 'previous':
    case 'back':
      await stepBy($, -1)
      break
    case 'category':
      await pickShelf($, bandAfter(era, 1))
      break
    case 'surprise':
    case 'random':
      isDrawn = await tune($, surprise(era), 'person')
      break
    default: {
      if (/^rotate\b/.test(words)) {
        return rotateCommand($, words)
      }
      const band = findBand(words)
      const found = findTheme(words)
      if (found !== undefined) {
        isDrawn = await tune($, found, 'person')
      } else if (band !== undefined) {
        await pickShelf($, band)
      } else {
        return `No theme called "${args.trim()}". Try a name such as Tokyo, a year such as 1984, or /themes to see them all.`
      }
    }
  }

  const now = await current($)

  return `Theme: ${now.label}, ${now.name}.${isDrawn ? '' : ' It shows in the Claude desktop app.'}`
}

// ------------------------------------------------------------------ hooks
// How a turn ends, as a sound: the theme's phrase for an answer, the phrase winding down like
// a tape when the person stopped it, and low and muffled when it failed.
const ENDINGS: Partial<Record<string, [cue: string, gain: number]>> = {
  answer: ['reply', 0.75],
  aborted: ['stop', 0.6],
  error: ['error', 0.65],
}

const cue = async ($: EngineInterface, name: string, gain: number) => {
  await play($, `${(await current($)).id}-${name}`, gain)
}

export const register: Register = on => {
  // Side effects run beside the event, so they never hold up the chat or break it.
  const aside = (work: () => Promise<unknown>) => {
    work().catch(() => undefined)
  }

  // Each step stands alone: one that fails (a command another plugin took, a busy store)
  // never keeps the rest, or the session, from starting.
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'tune',
        description: 'Switch the Claude Themes theme',
        argumentHint: '[tokyo | 1984 | next | surprise | favorite | favorites | calm | rotate 10 | mute | off]',
        immediate: true,
      })
    } catch (error) {
      $.ui.log(`${PLUGIN}: /tune is not available: ${String(error)}`)
    }
    try {
      await $.command.register({ name: 'themes', description: 'Browse every theme as a picture', immediate: true })
    } catch (error) {
      $.ui.log(`${PLUGIN}: /themes is not available: ${String(error)}`)
    }
    try {
      startedAt = await $.clock.now()
      lastTuneAt = startedAt
      loading = undefined
      await load($)
      const era = await current($)
      await update($, visited, ids => (ids.includes(era.id) ? ids : [...ids, era.id]))
      if (!(await read($, isOff))) {
        const isDrawn = await setLook($, era)
        if (isDrawn && (await kept($, 'welcomed')) !== true) {
          await keep($, 'welcomed', true)
          $.ui.toast('Claude Themes is on. Pick a theme above the prompt, or type /themes to see them all.')
        }
      }
      await beat($)
    } catch (error) {
      $.ui.log(`${PLUGIN}: setup failed: ${String(error)}`)
    }

    return next(e)
  })

  on('session.end', ($, e, next) => {
    if (e.reason !== 'clear') {
      timer?.cancel()
      timer = undefined
    }

    return next(e)
  })

  // ---------------------------------------------------------------- the chat: sounds, and the souvenir's counts
  // Every hook here passes its event on unchanged, exactly once, and reads nothing it says.
  on('prompt.submit', ($, e, next) => {
    aside(() => update($, turns, count => count + 1))
    aside(() => cue($, 'send', 0.8))

    return next(e)
  })

  // The main conversation's turns only: a subagent finishing, or a refusal, stays quiet.
  on('turn.complete', ($, e, next) => {
    const ending = e.agentId === undefined ? ENDINGS[e.reason] : undefined
    if (ending !== undefined) {
      aside(() => cue($, ending[0], ending[1]))
    }

    return next(e)
  })

  on('tool.call', async ($, e, next) => {
    const family = FAMILY[e.tool] ?? 'other'
    // Claude stopping to ask something lilts upward, so it is noticed from another window.
    if ((e.tool === 'AskUserQuestion' || e.tool === 'ExitPlanMode') && e.agentId === undefined) {
      aside(() => cue($, 'ask', 0.8))
    }
    aside(async () => {
      await update($, tools, count => count + 1)
      await update($, tally, was => ({ ...NO_CALLS, ...was, [family]: (was[family] ?? 0) + 1 }))
    })

    // An error from the tool is the engine's to report, never a reason to run it again.
    const ran = await next(e)
    if (typeof ran === 'object' && ran !== null && 'isError' in ran && ran.isError === true) {
      aside(() => update($, errors, count => count + 1))
    }

    return ran
  })

  // ---------------------------------------------------------------- commands
  on('command.run', { command: 'themes' }, async $ => {
    await openGallery($)

    return { text: 'The theme gallery is open.' }
  })

  on('command.run', { command: 'tune' }, async ($, e) => ({ text: await tuneCommand($, e.args) }))

  // ---------------------------------------------------------------- the backdrop: the scene through the film pass
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.plugin !== PLUGIN || !isTheme(e.props.scene)) {
      return next(e)
    }

    const era = eraOf(e.props.scene)
    const { lane } = CLARITY[await read($, clarity)]
    const state = era.live === undefined && era.sky === undefined ? undefined : await liveState($, era.id)
    const source = sceneOf($, era, state)
    if (source === undefined) {
      return next(e)
    }
    const { Shader, Svg } = $.ui.resolve(e)

    return (
      <Shader
        module="./film.ts"
        values={{ grain: era.film?.grain ?? FILM.grain, vignette: era.film?.vignette ?? FILM.vignette, lane: lane(era.film?.lane ?? FILM.lane) }}
      >
        <Svg source={source} alt={era.alt} />
      </Shader>
    )
  })

  // ---------------------------------------------------------------- the picker above the prompt
  // One line with no frame. The arrows come first, so they stay put under the pointer however
  // long the next theme's name is. What does not fit leaves the row whole (rowPlan) rather
  // than wrapping; all of it is in the gallery too. A terminal or an editor draws no theme,
  // so it gets no picker.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || (e.surface !== 'desktop' && e.surface !== 'mobile')) {
      return next(e)
    }
    if (loading === undefined) {
      aside(() => load($))
    }

    const { Box, Button, Select } = $.ui.resolve(e)
    if (await read($, isOff)) {
      return (
        <Box key="themes-row" flexDirection="row" alignItems="center">
          <Button key="themes-on" label="Turn themes on" plain dimColor onPress={() => turnOn($)} />
        </Box>
      )
    }

    const { era, shelf, list, stars } = await browsing($)
    const hasSound = await read($, clips)
    const plan = rowPlan(e.props.bodyColumns)

    return (
      <Box key="themes-row" flexDirection="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" columnGap="sm" rowGap="xs">
        <Box key="themes-pick" flexDirection="row" flexShrink={0} gap="xs" alignItems="center">
          {plan.hasArrows ? <Button key="theme-prev" label="‹" plain onPress={() => stepBy($, -1)} /> : null}
          {plan.hasArrows ? <Button key="theme-next" label="›" plain onPress={() => stepBy($, 1)} /> : null}
          {plan.hasBand ? (
            <Select key="band" options={shelfOptions(stars)} value={shelf} onSelect={value => void pickShelf($, value)} />
          ) : null}
          <Select key="theme" options={list.map(each => ({ value: each.id, label: each.label }))} value={era.id} onSelect={id => void pick($, id)} />
        </Box>
        <Box key="themes-tools" flexDirection="row" flexShrink={0} gap="xs" alignItems="center">
          <Button key="row-gallery" label="Gallery" plain onPress={() => openGallery($)} />
          {plan.hasSound ? (
            <Button key="row-sound" label={hasSound ? 'Sound on' : 'Sound off'} plain dimColor={!hasSound} onPress={() => setSound($, !hasSound)} />
          ) : null}
        </Box>
      </Box>
    )
  })

  // ---------------------------------------------------------------- the gallery: every theme as a picture, and the settings
  on('ui.render', { component: 'Pane', requestId: GALLERY }, async ($, e) => {
    const { era, shelf, list, stars } = await browsing($)
    const off = await read($, isOff)
    const isFavorite = stars.includes(era.id)
    const sound = (await read($, clips)) ? volumeStep(await read($, volume)).value : 'off'
    const { Box, Button, Select, Text } = $.ui.resolve(e)
    const pictures = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e) : undefined

    return (
      <Box flexDirection="column" gap="md">
        <Box key="now" flexDirection="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" columnGap="md" rowGap="xs">
          <Box flexDirection="column">
            <Text bold>{off ? 'Themes are off' : era.label}</Text>
            <Text dimColor>{off ? 'Pick one to turn them on' : era.name}</Text>
          </Box>
          <Box flexDirection="row" gap="xs">
            <Button key="pane-favorite" label={isFavorite ? 'Remove favorite' : 'Add favorite'} onPress={() => toggleFavorite($)} />
            <Button key="pane-surprise" label="Surprise me" onPress={() => tune($, surprise(era), 'person')} />
          </Box>
        </Box>

        <Box key="shelves" flexDirection="row" gap="xs" flexWrap="wrap">
          {shelfOptions(stars).map(each => (
            <Button
              key={`band-${each.value}`}
              label={each.label}
              variant={each.value === shelf ? 'primary' : 'secondary'}
              onPress={() => pickShelf($, each.value)}
            />
          ))}
        </Box>

        <Box key="cards" flexDirection="row" gap="sm" flexWrap="wrap">
          {list.map(each =>
            pictures === undefined ? (
              <Button key={`tune-${each.id}`} label={each.label} variant={each === era ? 'primary' : 'secondary'} onPress={() => pick($, each.id)} />
            ) : (
              // The whole card is the button: its picture and its name.
              <Button key={`tune-${each.id}`} label={each.label} plain onPress={() => pick($, each.id)}>
                <Box flexDirection="column" gap="xs">
                  <pictures.Svg
                    source={guideOf(each, bandLabel(bandOf(each)), each === era && !off)}
                    alt={`${each.label}: ${each.name}${each === era && !off ? ', on screen now' : ''}`}
                    width={168}
                    height={105}
                  />
                  <Text bold={each === era} dimColor={each !== era}>
                    {each.label}
                  </Text>
                </Box>
              </Button>
            ),
          )}
        </Box>

        <Box key="settings" flexDirection="column" gap="sm">
          <Text bold>Settings</Text>
          <Box flexDirection="row" columnGap="md" rowGap="sm" flexWrap="wrap">
            <Select key="pane-clarity" label="Scene" options={CLARITY_OPTIONS} value={await read($, clarity)} onSelect={value => void setClarity($, value)} />
            <Select key="pane-sound" label="Sound" options={SOUND_OPTIONS} value={sound} onSelect={value => void pickSound($, value)} />
            <Select
              key="pane-rotate"
              label="Rotate"
              options={ROTATE_OPTIONS}
              value={String(await read($, drift))}
              onSelect={value => void (isSpeed(Number(value)) && setRotation($, Number(value) as Rpm))}
            />
            <Select key="pane-opening" label="New chats open with" options={OPENING_OPTIONS} value={await read($, opening)} onSelect={value => void setOpening($, value)} />
          </Box>
          <Text dimColor>Calm hides more of the scene behind the words. Rotate moves through the list above on its own.</Text>
        </Box>

        <Box key="more" flexDirection="row" gap="xs" flexWrap="wrap">
          <Button key="pane-souvenir" label="Session souvenir" onPress={() => openSouvenir($)} />
          {off ? (
            <Button key="pane-on" label="Turn themes on" onPress={() => turnOn($)} />
          ) : (
            <Button key="pane-off" label="Turn themes off" onPress={() => turnOff($)} />
          )}
        </Box>
      </Box>
    )
  })

  // ---------------------------------------------------------------- the souvenir: this session as a card from the theme
  on('ui.render', { component: 'Pane', requestId: SOUVENIR }, async ($, e) => {
    await read($, tick)
    const era = await current($)
    const session = await sessionOf($, era)
    const { Box, Button, Text } = $.ui.resolve(e)
    const pictures = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e) : undefined

    return (
      <Box flexDirection="column" gap="md">
        {pictures !== undefined ? (
          <pictures.Svg
            source={souvenirOf(era, bandLabel(bandOf(era)), session)}
            alt={`A souvenir from ${era.label}: ${session.turns} prompts, ${session.tools} tool calls, ${session.errors} failed, over ${session.minutes} minutes.`}
            width={360}
            height={225}
          />
        ) : (
          <Text>{`${era.label} · ${session.date} · ${session.turns} prompts · ${session.tools} tool calls · ${session.errors} failed · ${session.minutes} min`}</Text>
        )}
        <Box flexDirection="row" gap="xs">
          <Button key="souvenir-save" label="Save as SVG" onPress={() => saveSouvenir($)} />
        </Box>
        <Text dimColor>The card follows the theme you're on. Saving writes it to theme-souvenirs/ in this project.</Text>
      </Box>
    )
  })

  // ---------------------------------------------------------------- right-click
  // A right-click on a link is about the link, so the themes stay out of it.
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    if (e.surface !== 'desktop' || e.props.link !== undefined) {
      return next(e)
    }

    const { Box, Button, Text } = $.ui.resolve(e)
    if (await read($, isOff)) {
      return next(e)
    }
    const { era, list, stars } = await browsing($)

    return (
      <Box flexDirection="column">
        <Button key="menu-next" onPress={() => stepBy($, 1)}>
          Next theme <Text dimColor>{stepIn(list, era, 1).label}</Text>
        </Button>
        <Button key="menu-prev" onPress={() => stepBy($, -1)}>
          Previous theme <Text dimColor>{stepIn(list, era, -1).label}</Text>
        </Button>
        <Button key="menu-favorite" onPress={() => toggleFavorite($)}>
          {stars.includes(era.id) ? 'Remove from favorites' : 'Add to favorites'} <Text dimColor>{era.label}</Text>
        </Button>
        <Button key="menu-gallery" onPress={() => openGallery($)}>
          Theme gallery
        </Button>
      </Box>
    )
  })
}
