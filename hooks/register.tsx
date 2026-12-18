import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, ThemeSetArgs } from 'claude-code'

import type { Rpm, ToolFamily } from '../types'
import type { Band, Era } from './era.js'
import { ERAS } from './eras/index.js'
import { miniature, refusal } from './drawable.js'
import { mergeLayer, SKY_MARK } from './fit.js'
import type { Live } from './live.js'
import { guideOf } from './guide.js'
import { safeOpacity, safeStyle } from './limits.js'
import { souvenirOf } from './souvenir.js'
import type { Session } from './souvenir.js'
import { cityTime } from './zones.js'

// ------------------------------------------------------------------ state
const PLUGIN = 'themes-for-claude'
const GUIDE = 'walnut-guide'
const SOUVENIR = 'walnut-souvenir'
// Where the theme is remembered between sessions, in the mod's own store.
const SAVED = 'theme'
const HOME = ERAS.find(era => era.id === 'e1970') ?? ERAS[0]!
// The film pass every theme gets unless it sets its own: a fine grain, a soft lens falloff,
// and the reading lane that calms the scene behind the chat column.
const FILM = { grain: 0.022, vignette: 0.16, lane: 0.8 }
// The mode, for the film pass: a speck at the very middle of the scene, white in light mode and
// black in dark. The pass reads it to keep the reading lane light enough (or dark enough) for
// the words over it, then paints over the speck.
const MODE_MARK =
  '<style>.wsm{fill:#000}@media (prefers-color-scheme:light){.wsm{fill:#fff}}</style><rect class="wsm" x="797" y="497" width="6" height="6"/>'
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

// The theme on screen, by id; '' until the session has picked one.
const theme = atom({ plugin: 'themes-for-claude', key: 'theme' } as const, '')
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

// ------------------------------------------------------------------ the bands
const ALL_BANDS: readonly { id: Band; label: string }[] = [
  { id: 'decades', label: 'Decades' },
  { id: 'cinema', label: 'Cinema' },
  { id: 'cities', label: 'Cities' },
  { id: 'world', label: 'World' },
  { id: 'studio', label: 'Other' },
]

const bandOf = (era: Era): Band => era.band ?? 'decades'
/** The themes on a band, in order. */
const themesOn = (band: Band): Era[] => ERAS.filter(era => bandOf(era) === band)
/** The bands that have a theme on them: an empty one is never offered. */
const BANDS = ALL_BANDS.filter(each => themesOn(each.id).length > 0)
const bandLabel = (band: Band) => ALL_BANDS.find(each => each.id === band)?.label ?? 'Decades'

const BAND_OPTIONS = BANDS.map(each => ({ value: each.id, label: each.label }))
const themeOptions = (band: Band) => themesOn(band).map(era => ({ value: era.id, label: era.label }))

/** The theme with this id, or the 1970s when there is none (an old or unknown id). */
const eraOf = (id: string): Era => ERAS.find(era => era.id === id) ?? HOME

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

const DRIFT_MINUTES: Record<number, number> = { 33: 10, 45: 6, 78: 2 }
const SPEEDS: readonly Rpm[] = [0, 33, 45, 78]
const nextSpeed = (was: Rpm): Rpm => SPEEDS[(SPEEDS.indexOf(was) + 1) % SPEEDS.length] ?? 0
const speedLabel = (speed: Rpm) => (speed === 0 ? 'off' : `every ${DRIFT_MINUTES[speed]} min`)

const wrapIn = <T,>(list: readonly T[], index: number): T => list[((index % list.length) + list.length) % list.length]!

/** The theme `by` places along its own band, wrapping: what the arrows beside the picker do. */
const step = (era: Era, by: number): Era => {
  const on = themesOn(bandOf(era))
  return wrapIn(on, Math.max(0, on.indexOf(era)) + by)
}

/** The first theme of the band `by` bands away. */
const stepBand = (era: Era, by: number): Era => {
  const at = BANDS.findIndex(each => each.id === bandOf(era))
  return themesOn(wrapIn(BANDS, at + by).id)[0] ?? era
}

/** Any theme but this one. */
const surprise = (era: Era): Era => {
  const others = ERAS.filter(each => each !== era)
  return others[Math.floor(Math.random() * others.length)] ?? era
}

// ------------------------------------------------------------------ sound: only when you touch something
let lastTuneAt = 0
let startedAt = 0

// The veil behind the chat and prompt: a light blur, about a third opaque.
const GLASS_BLUR = 12
const GLASS_OPACITY = 0.32

const play = async ($: EngineInterface, asset: string, gain = 1) => {
  if (await read($, clips)) {
    const level = await read($, volume)
    $.audio.play({ asset: `sounds/${asset}.wav` }, { gain: gain * level }).catch(() => undefined)
  }
}

// The volume steps the row and the guide offer, as a gain on every sound.
const VOLUMES: readonly { value: string; label: string; level: number }[] = [
  { value: 'quiet', label: 'Quiet', level: 0.35 },
  { value: 'medium', label: 'Medium', level: 0.6 },
  { value: 'loud', label: 'Loud', level: 0.85 },
  { value: 'full', label: 'Full', level: 1 },
]
const VOLUME_OPTIONS = VOLUMES.map(({ value, label }) => ({ value, label }))
/** The step nearest a level, for a level saved by an older version or out of range. */
const volumeStep = (level: number) =>
  VOLUMES.reduce((best, each) => (Math.abs(each.level - level) < Math.abs(best.level - level) ? each : best), VOLUMES[VOLUMES.length - 1]!)

// Sound and volume are kept between sessions in the mod's own store, as the theme is.
const keep = async ($: EngineInterface, key: string, value: boolean | number) => {
  try {
    await $.store.set(key, value)
  } catch {
    // The store is busy; the choice still holds for this session.
  }
}

/** Sounds on or off: the click is heard on the way off, and again once they are back on. */
const setSound = async ($: EngineInterface, isOn: boolean) => {
  if (!isOn) {
    await play($, 'switch', 0.7)
  }
  await update($, clips, () => isOn)
  await keep($, 'sound', isOn)
  if (isOn) {
    await play($, 'switch', 0.7)
  }
}

/** A volume step, then a click at the new level so it can be heard. */
const setVolume = async ($: EngineInterface, step: string) => {
  const level = (VOLUMES.find(each => each.value === step) ?? volumeStep(1)).level
  await update($, volume, () => level)
  await keep($, 'volume', level)
  await play($, 'switch', 0.7)
}

/** The sound and volume picked last time, from any session. */
const recallSound = async ($: EngineInterface) => {
  try {
    const sound = await $.store.get('sound')
    if (typeof sound === 'boolean') {
      await update($, clips, () => sound)
    }
    const level = await $.store.get('volume')
    if (typeof level === 'number' && Number.isFinite(level)) {
      await update($, volume, () => volumeStep(level).level)
    }
  } catch {
    // Nothing kept, or the store is busy: sounds on at full volume.
  }
}

// A control: flip it with a mechanical click.
const flip = async ($: EngineInterface, work: () => Promise<unknown>) => {
  await play($, 'switch', 0.7)
  await work()
}

// ------------------------------------------------------------------ the look
const setLook = async ($: EngineInterface, era: Era) => {
  const base: ThemeSetArgs = {
    colors: era.colors,
    // A soft, steady veil behind the chat and the prompt: it keeps that area calm and readable
    // even while the app holds the scene's moving pass still (a slow machine, Reduce Motion).
    backdrop: { scene: era.id, glass: { ...era.glass, blur: GLASS_BLUR, opacity: safeOpacity(Math.max(era.glass.opacity ?? 0, GLASS_OPACITY)) } },
    // A one-mode station (an always-night city) holds the app in that mode while it is on.
    ...(era.scheme === undefined ? {} : { overrideColorScheme: era.scheme }),
  }
  // The look with its styles (each number held to the app's range), then without, for
  // builds that refuse them.
  // Only a look refused both ways is worth a line in the transcript.
  let refused: unknown
  for (const look of [{ ...base, style: safeStyle(era.style) }, base]) {
    try {
      await $.theme.set(look)

      return
    } catch (error) {
      refused = error
    }
  }
  $.ui.log(`${PLUGIN}: the ${era.label} look was refused: ${String(refused)}`)
}

/** The theme on screen. */
const current = async ($: EngineInterface): Promise<Era> => eraOf(await read($, theme))

/** The theme picked last time, from any session, if it still exists. */
const recall = async ($: EngineInterface): Promise<string | undefined> => {
  try {
    const saved = await $.store.get(SAVED)
    return typeof saved === 'string' && ERAS.some(era => era.id === saved) ? saved : undefined
  } catch {
    return undefined
  }
}

const remember = async ($: EngineInterface, id: string) => {
  try {
    await $.store.set(SAVED, id)
  } catch {
    // The store is busy; the theme is still on screen and kept for this session.
  }
}

// 'person' is someone pressing a control: the control clicks and the theme's ident follows.
// 'start' and 'drift' change the look silently.
const tune = async ($: EngineInterface, era: Era, how: 'start' | 'person' | 'drift') => {
  lastTuneAt = await $.clock.now()
  await update($, theme, () => era.id)
  await update($, visited, ids => (ids.includes(era.id) ? ids : [...ids, era.id]))
  await setLook($, era)
  if (how === 'start') {
    return
  }

  await remember($, era.id)
  if (how !== 'person') {
    return
  }

  if (startedAt === 0) {
    // A new chat's session starts with its first message; the pick is kept and shows then.
    $.ui.toast(`${era.label} will show when you send your first message`)
    return
  }

  const tunedAt = lastTuneAt
  // The theme's ident follows the click, unless the person has already moved on.
  $.clock.after(220, () => void (lastTuneAt === tunedAt && play($, `${era.id}-ident`)))
}

// Picking from a list: only a different theme changes anything.
const pick = async ($: EngineInterface, id: string) => {
  const era = ERAS.find(each => each.id === id)
  if (era !== undefined && era.id !== (await read($, theme))) {
    await tune($, era, 'person')
  }
}

const pickBand = async ($: EngineInterface, band: string) => {
  const first = ERAS.find(era => bandOf(era) === band)
  if (first !== undefined && bandOf(await current($)) !== band) {
    await tune($, first, 'person')
  }
}

// What `/tune` understands: a band, a chip ('20s', 'NYC'), a decade or year ('1984'), a
// theme's name or place ('new york', 'japanese countryside'), or the start of one.
const findTheme = (words: string): Era | undefined => {
  const w = words.trim().toLowerCase().replace(/^the\s+/, '')
  const names = (era: Era) => [era.short, era.label, era.id, era.name].map(name => name.toLowerCase())

  const exact = ERAS.find(era => names(era).includes(w))
  if (exact !== undefined) {
    return exact
  }

  const band = BANDS.find(each => each.id === w || each.label.toLowerCase() === w)
  if (band !== undefined) {
    return themesOn(band.id)[0]
  }

  const year = /^(?:19|20)?(\d)\d?s?$/.exec(w)
  if (year !== null) {
    const decade = w.startsWith('20') || w === '00s' ? '2000s' : `19${year[1]}0s`
    return ERAS.find(era => era.label === decade)
  }

  return w.length >= 3 ? ERAS.find(era => names(era).some(name => name.startsWith(w) || name.includes(` ${w}`))) : undefined
}

const openGuide = async ($: EngineInterface) => {
  await play($, 'switch', 0.7)
  await $.ui.open({ id: GUIDE, title: 'Program guide' })
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
const hhmm = (time: Date) => `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}`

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
    stations: Math.max(1, (await read($, visited)).length),
  }
}

const openSouvenir = async ($: EngineInterface) => {
  await play($, 'switch', 0.7)
  await $.ui.open({ id: SOUVENIR, title: 'Souvenir' })
}

// Saves the card as an SVG in the project, under walnut-souvenirs/.
const saveSouvenir = async ($: EngineInterface) => {
  const era = await current($)
  const now = new Date(await $.clock.now())
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${hhmm(now).replace(':', '')}`
  const path = `walnut-souvenirs/${era.id}-${stamp}.svg`
  try {
    await $.fs.write(path, souvenirOf(era, bandLabel(bandOf(era)), await sessionOf($, era)))
  } catch {
    $.ui.toast('Could not save the souvenir')
    return
  }
  await play($, 'switch', 0.7)
  $.ui.toast(`Saved ${path}`)
}

// What the clock layers are drawn from: the time here, and the time in the theme's city.
const liveState = async ($: EngineInterface, id: string): Promise<Live> => {
  await read($, tick)
  const now = await $.clock.now()
  const clock = hhmm(new Date(now))

  return { clock, local: cityTime(id, now) ?? clock }
}

// What `/tune` does with its words.
const tuneCommand = async ($: EngineInterface, args: string) => {
  const words = args.trim().toLowerCase()
  const era = await current($)

  if (words === '' || words === 'next') {
    await tune($, step(era, 1), 'person')
  } else if (words === 'prev' || words === 'back') {
    await tune($, step(era, -1), 'person')
  } else if (words === 'category' || words === 'next category' || words === 'band' || words === 'next band') {
    await tune($, stepBand(era, 1), 'person')
  } else if (words === 'surprise' || words === 'random') {
    await tune($, surprise(era), 'person')
  } else if (words.startsWith('rotate') || words.startsWith('drift') || words.startsWith('rpm') || words === 'hold') {
    const asked = Number(words.replace(/\D/g, ''))
    const byMinutes = SPEEDS.find(speed => DRIFT_MINUTES[speed] === asked)
    const isOff = words === 'hold' || words.endsWith('off')
    const speed: Rpm = isOff ? 0 : (byMinutes ?? (SPEEDS.includes(asked as Rpm) ? (asked as Rpm) : 45))
    await update($, drift, () => speed)

    return {
      text: speed === 0 ? 'The theme stays put.' : `The theme changes every ${DRIFT_MINUTES[speed]} minutes, within this category.`,
    }
  } else if (words === 'guide' || words === 'list') {
    await openGuide($)

    return { text: 'The program guide is open.' }
  } else if (words === 'souvenir' || words === 'card') {
    await openSouvenir($)

    return { text: 'Your session souvenir is in the Souvenir pane.' }
  } else if (words === 'mute' || words === 'sound') {
    const isOn = !(await read($, clips))
    await setSound($, isOn)

    return { text: isOn ? 'Sounds on.' : 'Sounds off.' }
  } else {
    const found = findTheme(words)
    if (found === undefined) {
      return { text: `No theme called "${args.trim()}". Bands: ${BANDS.map(each => each.label).join(', ')}.` }
    }

    await tune($, found, 'person')
  }

  const now = await current($)

  return { text: `Theme: ${now.label}, ${now.name}` }
}

// ------------------------------------------------------------------ hooks
let timer: { cancel: () => void } | undefined

export const register: Register = on => {
  // Side effects run beside the event, so a redraw never holds up the chat.
  const aside = (work: () => Promise<void>) => {
    work().catch(() => undefined)
  }

  // A failing setup step must never keep the session from starting.
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'tune',
        description: 'Switch the Claude Themes theme',
        argumentHint: '[tokyo | 1984 | next | prev | category | surprise | guide | souvenir | rotate 10 | mute]',
        immediate: true,
      })
      await $.command.register({ name: 'guide', description: 'Browse every Claude Themes theme as a picture', immediate: true })

      $.ui.status(undefined)
      startedAt = await $.clock.now()
      await recallSound($)
      // This session's theme survives a reload; a new session opens on the theme picked last.
      const picked = (await read($, theme)) || (await recall($)) || HOME.id
      await tune($, eraOf(picked), 'start')

      // Twice a minute: move the scene clocks, and rotate the theme if it is due, silently.
      timer?.cancel()
      timer = $.clock.every(30_000, () => {
        aside(async () => {
          const now = await $.clock.now()
          const minute = Math.floor(now / 60_000)
          if ((await read($, tick)) !== minute) {
            await update($, tick, () => minute)
          }

          const minutes = DRIFT_MINUTES[await read($, drift)]
          if (minutes !== undefined && now - lastTuneAt >= minutes * 60_000) {
            await tune($, step(await current($), 1), 'drift')
          }
        })
      })
    } catch (error) {
      $.ui.log(`${PLUGIN}: setup failed: ${String(error)}`)
    }

    return next(e)
  })

  // ---------------------------------------------------------------- sending: the theme's send sound, and the souvenir's counts
  on('prompt.submit', ($, e, next) => {
    aside(async () => {
      const era = await current($)
      await update($, turns, count => count + 1)
      await play($, `${era.id}-send`, 0.8)
    })

    return next(e)
  })

  // ---------------------------------------------------------------- replies: the station's phrase
  // When the main conversation's turn ends, a cue in the station's voice: its phrase for an
  // answer, the phrase winding down like a tape when the person stopped it, and the phrase low
  // and muffled when it failed. A subagent finishing, or a refusal, stays quiet.
  const ENDING: Partial<Record<string, [cue: string, gain: number]>> = {
    answer: ['reply', 0.75],
    aborted: ['stop', 0.6],
    error: ['error', 0.65],
  }
  on('turn.complete', ($, e, next) => {
    const ending = e.agentId === undefined ? ENDING[e.reason] : undefined
    if (ending !== undefined) {
      aside(async () => {
        const era = await current($)
        await play($, `${era.id}-${ending[0]}`, ending[1])
      })
    }

    return next(e)
  })

  // ---------------------------------------------------------------- tool calls
  // Counted, for the souvenir; nothing on screen follows them. When Claude stops to ask the
  // person something (a question, a plan to approve), the station's phrase lilts upward, so it
  // is noticed from another window.
  on('tool.call', async ($, e, next) => {
    const family = FAMILY[e.tool] ?? 'other'
    if ((e.tool === 'AskUserQuestion' || e.tool === 'ExitPlanMode') && e.agentId === undefined) {
      aside(async () => {
        const era = await current($)
        await play($, `${era.id}-ask`, 0.8)
      })
    }
    aside(async () => {
      await update($, tools, count => count + 1)
      await update($, tally, was => ({ ...NO_CALLS, ...was, [family]: (was[family] ?? 0) + 1 }))
    })

    // next runs once: an error from the tool itself is the engine's to report, never a reason to run it again
    const ran = await next(e)
    if (typeof ran === 'object' && ran !== null && 'isError' in ran && ran.isError === true) {
      aside(async () => {
        await update($, errors, count => count + 1)
      })
    }

    return ran
  })

  // ---------------------------------------------------------------- /tune and /guide
  on('command.run', { command: 'guide' }, async $ => {
    await openGuide($)

    return { text: 'The program guide is open.' }
  })

  on('command.run', { command: 'tune' }, ($, e) => tuneCommand($, e.args))

  // ---------------------------------------------------------------- the backdrop: the scene and its clock, through the film pass
  on('ui.render', { component: 'Backdrop' }, async ($, e, next) => {
    if (e.surface !== 'desktop' && e.surface !== 'mobile') {
      return next(e)
    }

    const era = ERAS.find(each => each.id === e.props.scene)
    if (era === undefined || e.props.plugin !== PLUGIN) {
      return next(e)
    }

    // The scene's clock, drawn into the scene itself, so the film pass and the reading lane
    // treat the clock and its housing alike.
    // A sky layer goes in behind the art, so the light follows the time of day there.
    let source = era.scene
    const state = era.live !== undefined || era.sky !== undefined ? await liveState($, era.id) : undefined
    if (era.sky !== undefined && state !== undefined) {
      try {
        source = mergeLayer(source, era.sky(state), 'wsk', SKY_MARK)
      } catch (error) {
        $.ui.log(`${PLUGIN}: the ${era.label} sky failed: ${String(error)}`)
      }
    }
    if (era.live !== undefined && state !== undefined) {
      try {
        source = mergeLayer(source, era.live(state))
      } catch (error) {
        $.ui.log(`${PLUGIN}: the ${era.label} clock failed: ${String(error)}`)
      }
    }

    const shown = drawableScene($, era, source)
    if (shown === undefined) {
      return next(e)
    }
    source = withModeMark(shown)
    const { Shader, Svg } = $.ui.resolve(e)

    return (
      <Shader
        module="./film.ts"
        values={{ grain: era.film?.grain ?? FILM.grain, vignette: era.film?.vignette ?? FILM.vignette, lane: era.film?.lane ?? FILM.lane }}
      >
        <Svg source={source} alt={era.alt} />
      </Shader>
    )
  })

  // ---------------------------------------------------------------- the picker above the prompt: a framed row
  // Two lists: the band, then the theme on it. The arrows either side of the theme step
  // through that same list, so what they do is what the list shows. Then the program guide,
  // and the sound switch with its volume. In the app the row sits on the theme's own panel
  // color inside an accent border, so it reads clearly over any scene.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) {
      return next(e)
    }

    const era = await current($)
    const band = bandOf(era)
    const hasSteps = themesOn(band).length > 1
    const hasClips = await read($, clips)
    const level = await read($, volume)
    const { Box, Button, Select } = $.ui.resolve(e)
    // One clean line with no frame: the theme controls on the left, the guide and sound on the
    // right. The two groups wrap as wholes, so a narrow window stacks them instead of cutting
    // either off. Nothing is filled or outlined; the app's own controls carry the look.
    return (
      <Box key="themes-row" flexDirection="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" columnGap="md" rowGap="xs">
        <Box key="themes-pick" flexDirection="row" gap="xs" alignItems="center">
          <Select key="band" options={BAND_OPTIONS} value={band} onSelect={id => void pickBand($, id)} />
          {hasSteps ? <Button key="theme-prev" label="‹" plain onPress={() => tune($, step(era, -1), 'person')} /> : null}
          <Select key="theme" options={themeOptions(band)} value={era.id} onSelect={id => void pick($, id)} />
          {hasSteps ? <Button key="theme-next" label="›" plain onPress={() => tune($, step(era, 1), 'person')} /> : null}
        </Box>
        <Box key="themes-tools" flexDirection="row" gap="xs" alignItems="center">
          <Button key="row-guide" label="All themes" plain onPress={() => openGuide($)} />
          <Button key="row-sound" label={hasClips ? 'Sound on' : 'Sound off'} plain onPress={() => setSound($, !hasClips)} />
          {hasClips ? (
            <Select key="row-volume" options={VOLUME_OPTIONS} value={volumeStep(level).value} onSelect={value => void setVolume($, value)} />
          ) : null}
        </Box>
      </Box>
    )
  })

  // ---------------------------------------------------------------- the program guide: every theme as a picture
  on('ui.render', { component: 'Pane', requestId: GUIDE }, async ($, e) => {
    const era = await current($)
    const band = bandOf(era)
    const onBand = themesOn(band)
    const speed = await read($, drift)
    const hasClips = await read($, clips)
    const level = await read($, volume)
    const { Box, Button, Select, Text } = $.ui.resolve(e)
    const drawn = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e) : undefined

    return (
      <Box flexDirection="column" gap={1}>
        <Box flexDirection="row" gap={1} flexWrap="wrap">
          {BANDS.map(each => (
            <Button
              key={`band-${each.id}`}
              label={each.label}
              variant={each.id === band ? 'primary' : undefined}
              dimColor={each.id !== band}
              onPress={() => pickBand($, each.id)}
            />
          ))}
        </Box>
        {drawn !== undefined ? (
          // Each theme's picture with its name under it; the name switches to it.
          <Box flexDirection="row" gap={1} flexWrap="wrap">
            {onBand.map(each => (
              <Box key={`card-${each.id}`} flexDirection="column" width={168}>
                <drawn.Svg
                  source={guideOf(each, bandLabel(band), each === era)}
                  alt={`${each.label}: ${each.name}${each === era ? ', on screen now' : ''}`}
                  width={168}
                  height={105}
                />
                <Button
                  key={`tune-${each.id}`}
                  label={each.label}
                  variant={each === era ? 'primary' : undefined}
                  dimColor={each !== era}
                  onPress={() => pick($, each.id)}
                />
              </Box>
            ))}
          </Box>
        ) : (
          <Box flexDirection="row" gap={1} flexWrap="wrap">
            {onBand.map(each => (
              <Button
                key={`tune-${each.id}`}
                label={each.label}
                variant={each === era ? 'primary' : undefined}
                dimColor={each !== era}
                onPress={() => pick($, each.id)}
              />
            ))}
          </Box>
        )}
        <Box flexDirection="row" gap={1} flexWrap="wrap">
          <Button key="pane-surprise" label="Surprise me" onPress={() => tune($, surprise(era), 'person')} />
          <Button key="pane-drift" label={`Rotate: ${speedLabel(speed)}`} onPress={() => flip($, () => update($, drift, nextSpeed))} />
          <Button key="pane-sounds" label={hasClips ? 'Sounds: on' : 'Sounds: off'} onPress={() => setSound($, !hasClips)} />
          {hasClips ? (
            <Select key="pane-volume" label="Volume" options={VOLUME_OPTIONS} value={volumeStep(level).value} onSelect={value => void setVolume($, value)} />
          ) : null}
          <Button key="pane-souvenir" label="Souvenir" onPress={() => openSouvenir($)} />
        </Box>
        <Text dimColor>{`${ERAS.length} themes in ${BANDS.length} categories. Rotate moves to the next theme in the category on its own.`}</Text>
      </Box>
    )
  })

  // ---------------------------------------------------------------- the souvenir: this session as a card from the theme
  on('ui.render', { component: 'Pane', requestId: SOUVENIR }, async ($, e) => {
    const era = await current($)
    const band = bandLabel(bandOf(era))
    const session = await sessionOf($, era)
    await read($, turns)
    await read($, tools)
    await read($, tick)
    const { Box, Button, Text } = $.ui.resolve(e)
    const drawn = e.surface === 'desktop' || e.surface === 'mobile' ? $.ui.resolve(e) : undefined

    return (
      <Box flexDirection="column" gap={1}>
        {drawn !== undefined ? (
          <drawn.Svg
            source={souvenirOf(era, band, session)}
            alt={`A souvenir from ${era.label}: ${session.turns} prompts, ${session.tools} tool calls, ${session.errors} failed, over ${session.minutes} minutes.`}
            width={360}
            height={225}
          />
        ) : (
          <Text>{`${era.label} · ${session.date} · ${session.turns} prompts · ${session.tools} tool calls · ${session.errors} failed · ${session.minutes} min`}</Text>
        )}
        <Box flexDirection="row" gap={1} flexWrap="wrap">
          <Button key="souvenir-save" label="Save as SVG" onPress={() => saveSouvenir($)} />
        </Box>
        <Text dimColor>The card follows the theme you're on. Saving writes it to walnut-souvenirs/ in this project.</Text>
      </Box>
    )
  })

  // ---------------------------------------------------------------- right-click: the next or previous theme, the guide, the souvenir
  on('ui.render', { component: 'ContextMenu' }, async ($, e, next) => {
    if (e.surface !== 'desktop') {
      return next(e)
    }

    const era = await current($)
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        <Button key="menu-next" onPress={() => tune($, step(era, 1), 'person')}>
          Next theme <Text dimColor>{step(era, 1).label}</Text>
        </Button>
        <Button key="menu-prev" onPress={() => tune($, step(era, -1), 'person')}>
          Previous theme <Text dimColor>{step(era, -1).label}</Text>
        </Button>
        <Button key="menu-guide" onPress={() => openGuide($)}>
          Program guide
        </Button>
        <Button key="menu-souvenir" onPress={() => openSouvenir($)}>
          Session souvenir
        </Button>
      </Box>
    )
  })
}
