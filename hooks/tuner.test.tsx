import type { On } from 'claude-code'
import { expect, mock, test } from 'claude-code/testing'

import { rowPlan } from './catalog.js'
import { ERAS } from './eras/index.js'

const inBand = (band: string) => ERAS.filter(each => (each.band ?? 'decades') === band).map(each => each.id)
const CITIES = inBand('cities')

const SITE = { plugin: 'themes-for-claude' } as const
const row = (bodyColumns = 65) =>
  ({
    ...SITE,
    component: 'AbovePrompt',
    requestId: 'band',
    props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 10, bodyColumns, scroll: { offset: 0, bodyRows: 10 }, view: {} },
  }) as const
const pane = (requestId: string) =>
  ({
    ...SITE,
    component: 'Pane',
    requestId,
    props: { title: 'Themes', isFocused: false, bodyColumns: 60, placement: 'dock', scroll: { offset: 0, bodyRows: 30 }, view: {} },
  }) as const
const tune = (args: string) =>
  ({ command: 'tune', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } }) as const
const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

type Seen = { looks: string[]; played: string[]; saved: Record<string, unknown>; toasts: string[]; opened: string[]; cleared: number }

// A desktop session around the mod: what it sets, plays, keeps and says is written down.
const desk = (on: On, kept: Record<string, unknown> = {}, surface = 'desktop', taken?: string): Seen => {
  const seen: Seen = { looks: [], played: [], saved: { ...kept }, toasts: [], opened: [], cleared: 0 }
  on('theme.set', (_, e) => {
    seen.looks.push(JSON.stringify(e))
    return { value: surface === 'desktop' ? { isDrawn: true, requestId: 'look' } : { isDrawn: false, reason: 'no app is attached' } }
  })
  on('theme.clear', () => {
    seen.cleared++
    return { value: { isDrawn: false, reason: 'cleared' } }
  })
  on('audio.play', (_, e) => {
    seen.played.push(JSON.stringify(e))
    return { value: undefined }
  })
  on('store.get', (_, e) => ({ value: seen.saved[e.key] as never }))
  on('store.set', (_, e) => {
    seen.saved[e.key] = e.value
    return { value: undefined }
  })
  on('ui.toast', (_, e) => {
    seen.toasts.push(JSON.stringify(e))
    return { value: undefined }
  })
  on('ui.open', (_, e) => {
    seen.opened.push(JSON.stringify(e))
    return { value: { isPlaced: true } }
  })
  on('session.surfaces', () => ({ value: [surface] as never }))
  on('command.register', (_, e) => {
    if (e.name === taken) throw new Error('another plugin has it')
    return { value: { command: e.name } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  mock.clock(on, { now: 1_000_000 })
  return seen
}
const scene = (seen: Seen) => /"scene":"([^"]+)"/.exec(seen.looks.at(-1) ?? '')?.[1]
const valuesOf = (list: { props: Record<string, unknown> } | undefined) => ((list?.props.options ?? []) as { value: string }[]).map(each => each.value)

test('the picker is one quiet row: arrows, a category, a theme, the gallery and the sound switch', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...row(), surface: 'desktop' })
  expect(await ui.find({ type: 'Text' })).toBeUndefined()
  expect((await ui.find({ type: 'Select', key: 'band' }))?.props.value).toBe('decades')
  expect(valuesOf(await ui.find({ type: 'Select', key: 'band' }))).toEqual(['decades', 'cinema', 'cities', 'world', 'studio'])
  expect((await ui.find({ type: 'Select', key: 'theme' }))?.props.value).toBe('e1970')
  expect(valuesOf(await ui.find({ type: 'Select', key: 'theme' }))).toEqual(inBand('decades'))

  // A category lands on its first theme, and the theme list follows.
  await ui.select({ key: 'band', value: 'cities' })
  expect(scene(seen)).toBe(CITIES[0])
  expect(valuesOf(await ui.find({ type: 'Select', key: 'theme' }))).toEqual(CITIES)

  // The arrows step through the list on show, wrapping at its ends.
  await ui.press({ key: 'theme-prev' })
  expect(scene(seen)).toBe(CITIES.at(-1))
  await ui.press({ key: 'theme-next' })
  expect(scene(seen)).toBe(CITIES[0])

  // Coming back to a category returns to the theme last used in it.
  await ui.select({ key: 'theme', value: 'nyc' })
  await ui.select({ key: 'band', value: 'world' })
  await ui.select({ key: 'band', value: 'cities' })
  expect(scene(seen)).toBe('nyc')

  // Picking the theme already on screen changes nothing.
  const count = seen.looks.length
  await ui.select({ key: 'theme', value: 'nyc' })
  expect(seen.looks.length).toBe(count)
  await ui.unmount()
})

test('the row gives up controls as it narrows, and never the theme list or the gallery', async ($, on) => {
  desk(on)
  await $.session.start(START)
  const shown = async (columns: number) => {
    const ui = await $.ui.mount({ ...row(columns), requestId: `band-${columns}`, surface: 'desktop' })
    const keys = []
    for (const key of ['theme-prev', 'theme-next', 'row-gallery', 'row-sound']) {
      if ((await ui.find({ type: 'Button', key })) !== undefined) keys.push(key)
    }
    for (const key of ['band', 'theme']) {
      if ((await ui.find({ type: 'Select', key })) !== undefined) keys.push(key)
    }
    await ui.unmount()
    return keys
  }
  expect(await shown(65)).toEqual(['theme-prev', 'theme-next', 'row-gallery', 'row-sound', 'band', 'theme'])
  expect(await shown(50)).toEqual(['theme-prev', 'theme-next', 'row-gallery', 'band', 'theme'])
  expect(await shown(42)).toEqual(['row-gallery', 'band', 'theme'])
  expect(await shown(24)).toEqual(['row-gallery', 'theme'])
  // A surface that does not say its width gets the whole row.
  expect(rowPlan(0)).toEqual({ hasBand: true, hasArrows: true, hasSound: true })
  expect(rowPlan(Number.NaN)).toEqual({ hasBand: true, hasArrows: true, hasSound: true })
})

test('a terminal gets no picker and hears nothing', async ($, on) => {
  const seen = desk(on, {}, 'terminal')
  on('ui.render', { component: 'AbovePrompt' }, () => ({ type: 'Text', children: ['beneath'] }) as never)
  await $.session.start({ ...START, surface: 'terminal' })
  const ui = await $.ui.mount({ ...row(), surface: 'terminal' })
  expect(await ui.find({ type: 'Select', key: 'theme' })).toBeUndefined()
  await ui.unmount()
  expect(JSON.stringify(await $.command.run(tune('tokyo')))).toContain('shows in the Claude desktop app')
  expect(seen.played).toEqual([])
  expect(seen.toasts).toEqual([])
})

test('a new session opens on the theme used last, and an unknown one falls back', async ($, on) => {
  const seen = desk(on, { theme: 'kyoto' })
  await $.session.start(START)
  expect(scene(seen)).toBe('kyoto')
  await $.command.run(tune('1950s'))
  expect(seen.saved.theme).toBe('e1950')
})

test('a theme id that no longer exists opens the 1970s', async ($, on) => {
  const seen = desk(on, { theme: 'morocco', favorites: ['morocco', 'tokyo', 7], volume: 'loud', rotate: 12, clarity: 'foggy' })
  await $.session.start(START)
  expect(scene(seen)).toBe('e1970')
  // What an old or broken store holds is left out, never shown.
  const ui = await $.ui.mount({ ...pane('theme-gallery'), surface: 'desktop' })
  expect((await ui.find({ type: 'Select', key: 'pane-rotate' }))?.props.value).toBe('0')
  expect((await ui.find({ type: 'Select', key: 'pane-clarity' }))?.props.value).toBe('balanced')
  expect((await ui.find({ type: 'Select', key: 'pane-sound' }))?.props.value).toBe('full')
  await ui.press({ key: 'band-favorites' })
  expect(scene(seen)).toBe('tokyo')
  expect(await ui.find({ type: 'Button', key: 'tune-morocco' })).toBeUndefined()
  await ui.unmount()
})

test('new chats can open on a surprise', async ($, on) => {
  const seen = desk(on, { theme: 'kyoto', opening: 'surprise' })
  await $.session.start(START)
  expect(ERAS.some(era => era.id === scene(seen))).toBe(true)
  expect(scene(seen)).not.toBe('kyoto')
})

test('one command another plugin took never stops the rest of the setup', async ($, on) => {
  const seen = desk(on, {}, 'desktop', 'tune')
  on('ui.log', () => ({ value: undefined }))
  await $.session.start(START)
  expect(scene(seen)).toBe('e1970')
})

test('the first session says hello once', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  expect(seen.toasts.length).toBe(1)
  await $.session.start(START)
  expect(seen.toasts.length).toBe(1)
})

test('favorites are a list of their own, kept for next time', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...row(), surface: 'desktop' })
  expect(valuesOf(await ui.find({ type: 'Select', key: 'band' }))).not.toContain('favorites')
  for (const name of ['tokyo', 'paris', '1950s']) {
    await $.command.run(tune(name))
    await $.command.run(tune('favorite'))
  }
  expect(seen.saved.favorites).toEqual(['tokyo', 'paris', 'e1950'])

  // Browsing them keeps the theme on screen, and the arrows stay inside the list.
  await ui.select({ key: 'band', value: 'favorites' })
  expect(valuesOf(await ui.find({ type: 'Select', key: 'theme' }))).toEqual(['e1950', 'tokyo', 'paris'])
  await ui.press({ key: 'theme-next' })
  expect(scene(seen)).toBe('tokyo')
  await ui.press({ key: 'theme-next' })
  expect(scene(seen)).toBe('paris')

  // Dropping the one on screen goes back to its own category.
  await $.command.run(tune('favorite'))
  expect((await ui.find({ type: 'Select', key: 'band' }))?.props.value).toBe('cities')
  expect(seen.saved.favorites).toEqual(['tokyo', 'e1950'])
  await ui.unmount()
})

test('themes switch off, stay off next time, and come back', async ($, on) => {
  const seen = desk(on, { theme: 'tokyo' })
  await $.session.start(START)
  await $.command.run(tune('off'))
  expect(seen.cleared).toBe(1)
  expect(seen.saved.off).toBe(true)

  const looks = seen.looks.length
  const played = seen.played.length
  await $.session.start(START)
  expect(seen.looks.length).toBe(looks)
  const ui = await $.ui.mount({ ...row(), surface: 'desktop' })
  expect(await ui.find({ type: 'Select', key: 'theme' })).toBeUndefined()
  expect(seen.played.length).toBe(played)

  await ui.press({ key: 'themes-on' })
  expect(scene(seen)).toBe('tokyo')
  expect(seen.saved.off).toBe(false)
  expect(await ui.find({ type: 'Select', key: 'theme' })).toBeDefined()
  await ui.unmount()
})

test('the sound switch and the volume are kept, and off is silent', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...row(), surface: 'desktop' })
  const gallery = await $.ui.mount({ ...pane('theme-gallery'), surface: 'desktop' })
  await gallery.select({ key: 'pane-sound', value: 'quiet' })
  expect(Math.abs(Number(/"gain":([0-9.]+)/.exec(seen.played.at(-1) ?? '')?.[1]) - 0.7 * 0.35) < 1e-6).toBe(true)
  expect(seen.saved.volume).toBe(0.35)

  await ui.press({ key: 'row-sound' })
  expect((await ui.find({ type: 'Button', key: 'row-sound' }))?.text).toContain('Sound off')
  expect((await gallery.find({ type: 'Select', key: 'pane-sound' }))?.props.value).toBe('off')
  expect(seen.saved.sound).toBe(false)
  const count = seen.played.length
  await ui.press({ key: 'theme-next' })
  expect(seen.played.length).toBe(count)

  await ui.press({ key: 'row-sound' })
  expect((await gallery.find({ type: 'Select', key: 'pane-sound' }))?.props.value).toBe('quiet')
  await gallery.unmount()
  await ui.unmount()
})

test('/tune switches by name, year, category and direction, and explains itself', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const say = async (words: string) => JSON.stringify(await $.command.run(tune(words)))
  expect(await say('y2k')).toContain('2000s')
  expect(await say('1984')).toContain('1980s')
  expect(await say('next')).toContain('1990s')
  expect(await say('prev')).toContain('1980s')
  expect(await say('new york')).toContain('New York')
  expect(await say('other')).toContain('Laboratory')
  // The next category round is the decades again, at the one used last.
  expect(await say('category')).toContain('1980s')
  expect(await say('jurassic')).toContain('No theme called')
  expect(await say('rotate')).toContain('every 10 minutes')
  expect(await say('rotate 6')).toContain('every 6 minutes')
  expect(await say('rotate 7')).toContain('10, 6 or 2')
  expect(await say('rotate off')).toContain('stays put')
  expect(await say('favorites')).toContain('No favorites yet')
  expect(await say('calm')).toContain('Calm')
  expect(seen.saved.clarity).toBe('calm')
  expect(/"opacity":([0-9.]+)/.exec(seen.looks.at(-1) ?? '')?.[1]).toBe('0.56')
})

test('the gallery shows a category as pictures, with every setting', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const ui = await $.ui.mount({ ...pane('theme-gallery'), surface: 'desktop' })
  await ui.press({ key: 'band-cities' })
  expect(scene(seen)).toBe('tokyo')
  expect((await ui.find({ type: 'Button', key: 'tune-nyc' }))?.text).toContain('New York')
  // The picture is part of the button, so a click anywhere on the card picks it.
  expect(JSON.stringify(await ui.find({ type: 'Button', key: 'tune-nyc' }))).toContain('<svg')
  await ui.press({ key: 'tune-nyc' })
  expect(scene(seen)).toBe('nyc')
  await ui.select({ key: 'pane-rotate', value: '45' })
  expect(seen.saved.rotate).toBe(45)
  await ui.select({ key: 'pane-opening', value: 'surprise' })
  expect(seen.saved.opening).toBe('surprise')
  await ui.press({ key: 'pane-off' })
  expect(await ui.find({ type: 'Button', key: 'pane-on' })).toBeDefined()
  await ui.unmount()

  // An editor or a terminal gets the names without the pictures.
  const plain = await $.ui.mount({ ...pane('theme-gallery'), surface: 'terminal' })
  expect(await plain.find({ type: 'Svg' })).toBeUndefined()
  expect(await plain.find({ type: 'Button', key: 'tune-nyc' })).toBeDefined()
  await plain.unmount()
})

test('the right-click menu steps, stars and opens the gallery, and leaves links alone', async ($, on) => {
  const seen = desk(on)
  await $.session.start(START)
  const site = { ...SITE, component: 'ContextMenu', requestId: 'menu', surface: 'desktop' } as const
  const menu = await $.ui.mount({ ...site, props: { selection: { text: 'hello' } } } as never)
  expect(JSON.stringify(await menu.find({ type: 'Button', key: 'menu-next' }))).toContain('1980s')
  await menu.press({ key: 'menu-favorite' })
  expect(seen.saved.favorites).toEqual(['e1970'])
  await menu.press({ key: 'menu-gallery' })
  expect(seen.opened.some(each => each.includes('theme-gallery'))).toBe(true)
  await menu.unmount()
})

test('the souvenir is a card from the theme, and saves as an SVG', async ($, on) => {
  const seen = desk(on)
  const written: string[] = []
  on('fs.write', (_, e) => {
    written.push(JSON.stringify(e))
    return { value: undefined }
  })
  await $.session.start(START)
  expect(JSON.stringify(await $.command.run(tune('souvenir')))).toContain('souvenir')
  expect(seen.opened.some(each => each.includes('theme-souvenir'))).toBe(true)
  const ui = await $.ui.mount({ ...pane('theme-souvenir'), surface: 'desktop' })
  const card = String((await ui.find({ type: 'Svg' }))?.props.source ?? '')
  expect(card).toContain('1970s')
  expect(card.includes('&')).toBe(false)
  await ui.press({ key: 'souvenir-save' })
  expect(written.some(each => each.includes('theme-souvenirs/e1970-') && each.includes('.svg'))).toBe(true)
  await ui.unmount()
})
