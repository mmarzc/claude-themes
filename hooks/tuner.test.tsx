import { expect, mock, test } from 'claude-code/testing'

import { ERAS } from './eras/index.js'

const CITIES = ERAS.filter(each => each.band === 'cities').map(each => each.id)
const lastScene = (looks: string[]) => /"scene":"([^"]+)"/.exec(looks[looks.length - 1] ?? '')?.[1]

const BAND = {
  plugin: 'themes-for-claude',
  component: 'AbovePrompt',
  requestId: 'band',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 140,
    scroll: { offset: 0, bodyRows: 10 },
    view: {},
  },
} as const

const PANE = {
  plugin: 'themes-for-claude',
  component: 'Pane',
  requestId: 'walnut-guide',
  props: {
    title: 'Program guide',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const era = (args: string) =>
  ({ command: 'tune', args, origin: { kind: 'composer' }, presentation: { isFullscreen: false, columns: 100 } }) as const

test('the picker is one quiet row: a band list, then the theme list between its arrows', async ($, on) => {
  const scenes: string[] = []
  const played: string[] = []
  on('theme.set', (_, e) => {
    scenes.push(JSON.stringify(e))

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('audio.play', (_, e) => {
    played.push(JSON.stringify(e))

    return { value: undefined }
  })
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  // Nothing else on the row: no radio, no lamp, no sequencer, no loose band label.
  expect(await ui.find({ type: 'Button', key: 'radio' })).toBeUndefined()
  expect(await ui.find({ type: 'Button', key: 'play-turn' })).toBeUndefined()
  expect(await ui.find({ type: 'Text' })).toBeUndefined()

  const band = await ui.find({ type: 'Select', key: 'band' })
  expect(band?.props.value).toBe('decades')
  // Only bands with a theme on them are offered.
  const bands = (band?.props.options ?? []) as { value: string }[]
  for (const each of bands) {
    expect(ERAS.some(era => (era.band ?? 'decades') === each.value)).toBe(true)
  }

  // The theme list holds only the band's own themes, by their plain names.
  const picker = await ui.find({ type: 'Select', key: 'theme' })
  expect(picker?.props.value).toBe('e1970')
  const options = (picker?.props.options ?? []) as { value: string; label: string }[]
  expect(options.map(option => option.value)).toEqual(ERAS.filter(each => (each.band ?? 'decades') === 'decades').map(each => each.id))
  expect(options.find(option => option.value === 'e1970')?.label).toBe('1970s')

  // Picking a band lands on its first theme, and the theme list follows.
  await ui.select({ key: 'band', value: 'cities' })
  expect(lastScene(scenes)).toBe(CITIES[0])
  const cityList = ((await ui.find({ type: 'Select', key: 'theme' }))?.props.options ?? []) as { value: string }[]
  expect(cityList.map(option => option.value)).toEqual(CITIES)
  // Tuning plays no dial sweep before the theme's own sound.
  expect(played.some(each => each.includes('tune.wav'))).toBe(false)

  await ui.select({ key: 'theme', value: 'nyc' })
  expect(lastScene(scenes)).toBe('nyc')
  // The arrows step through the same list the picker shows, wrapping at its ends.
  await ui.press({ key: 'theme-next' })
  expect(lastScene(scenes)).toBe(CITIES[(CITIES.indexOf('nyc') + 1) % CITIES.length])
  await ui.press({ key: 'theme-prev' })
  await ui.press({ key: 'theme-prev' })
  expect(lastScene(scenes)).toBe(CITIES[(CITIES.indexOf('nyc') - 1 + CITIES.length) % CITIES.length])

  // Picking the theme already on screen changes nothing.
  const count = scenes.length
  await ui.select({ key: 'theme', value: lastScene(scenes)! })
  expect(scenes.length).toBe(count)
  // The looks carry no ambience.
  expect(scenes.some(look => look.includes('"sound"'))).toBe(false)
  await ui.unmount()
})

test('the row carries the sound switch and its volume, and keeps both for next time', async ($, on) => {
  const played: { asset: string; gain: number }[] = []
  const saved: string[] = []
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'look' } }))
  on('audio.play', (_, e) => {
    const text = JSON.stringify(e)
    played.push({ asset: text, gain: Number(/"gain":([0-9.]+)/.exec(text)?.[1] ?? 'NaN') })

    return { value: undefined }
  })
  on('store.set', (_, e) => {
    saved.push(`${e.key}=${String(e.value)}`)

    return { value: undefined }
  })
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  // The guide is a press away, and the sound switch says what it is.
  expect(await ui.find({ type: 'Button', key: 'row-guide' })).toBeDefined()
  expect((await ui.find({ type: 'Button', key: 'row-sound' }))?.text).toContain('Sound: on')
  expect((await ui.find({ type: 'Select', key: 'row-volume' }))?.props.value).toBe('full')

  // A quieter step plays its click at the lower level, and is kept.
  await ui.select({ key: 'row-volume', value: 'quiet' })
  expect(Math.abs((played.at(-1)?.gain ?? 0) - 0.7 * 0.35) < 1e-6).toBe(true)
  expect(saved).toContain('volume=0.35')

  // Off: the volume steps go, nothing more plays, and the choice is kept.
  await ui.press({ key: 'row-sound' })
  expect((await ui.find({ type: 'Button', key: 'row-sound' }))?.text).toContain('Sound: off')
  expect(await ui.find({ type: 'Select', key: 'row-volume' })).toBeUndefined()
  expect(saved).toContain('sound=false')
  const count = played.length
  await ui.press({ key: 'theme-next' })
  expect(played.length).toBe(count)

  // Back on: the volume steps return at the level picked.
  await ui.press({ key: 'row-sound' })
  expect((await ui.find({ type: 'Select', key: 'row-volume' }))?.props.value).toBe('quiet')
  await ui.unmount()
})

test('a new session opens on the theme picked last, and an unknown one falls back', async ($, on) => {
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    scenes.push(JSON.stringify(e))

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('audio.play', () => ({ value: undefined }))
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  mock.clock(on, { now: 1_000_000 })
  const saved: string[] = []
  on('store.get', (_, e) => ({ value: e.key === 'theme' ? 'kyoto' : undefined }))
  on('store.set', (_, e) => {
    saved.push(`${e.key}=${String(e.value)}`)

    return { value: undefined }
  })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(lastScene(scenes)).toBe(ERAS.some(each => each.id === 'kyoto') ? 'kyoto' : 'e1970')

  // Picking a theme remembers it for the next session.
  await $.command.run(era('1950s'))
  expect(saved).toContain('theme=e1950')
})

test('a theme id that no longer exists opens the 1970s', async ($, on) => {
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    scenes.push(JSON.stringify(e))

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('command.register', (_, e) => ({ value: { command: e.name } }))
  on('ui.status', () => ({ value: undefined }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  mock.clock(on, { now: 1_000_000 })
  mock.store(on, { theme: 'morocco' })

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  expect(lastScene(scenes)).toBe('e1970')
})

test('/tune switches by name, year and direction', async ($, on) => {
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    scenes.push(JSON.stringify(e))

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('audio.play', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  expect(JSON.stringify(await $.command.run(era('y2k')))).toContain('2000s')
  expect(JSON.stringify(await $.command.run(era('1984')))).toContain('1980s')
  expect(JSON.stringify(await $.command.run(era('next')))).toContain('1990s')
  expect(JSON.stringify(await $.command.run(era('jurassic')))).toContain('No theme')
  expect(JSON.stringify(await $.command.run(era('drift 78')))).toContain('every 2 minutes')
  expect(JSON.stringify(await $.command.run(era('hold')))).toContain('stays put')
  expect(JSON.stringify(await $.command.run(era('rotate 6')))).toContain('every 6 minutes')
  expect(JSON.stringify(await $.command.run(era('rotate off')))).toContain('stays put')
  expect(JSON.stringify(await $.command.run(era('new york')))).toContain('New York')
  expect(JSON.stringify(await $.command.run(era('studio')))).toContain('Laboratory')
  expect(JSON.stringify(await $.command.run(era('band')))).toContain('1920s')
  expect(scenes.some(look => look.includes('"scene":"e2000"'))).toBe(true)
})

test('the program guide has every band with a theme, every theme and the switches', async ($, on) => {
  const scenes: string[] = []
  on('theme.set', (_, e) => {
    scenes.push(JSON.stringify(e))

    return { value: { isDrawn: true, requestId: 'look' } }
  })
  on('audio.play', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  // Every band is a press away; a band press lands on its first station.
  expect((await ui.find({ type: 'Button', key: 'band-cities' }))?.text).toContain('Cities')
  await ui.press({ key: 'band-cities' })
  expect(scenes.some(look => look.includes('"scene":"tokyo"'))).toBe(true)
  expect((await ui.find({ type: 'Button', key: 'tune-nyc' }))?.text).toContain('New York')
  await ui.press({ key: 'band-decades' })

  expect((await ui.find({ type: 'Button', key: 'tune-e1950' }))?.text).toContain('1950s')
  await ui.press({ key: 'tune-e1950' })
  expect(scenes.some(look => look.includes('"scene":"e1950"'))).toBe(true)

  expect((await ui.find({ type: 'Button', key: 'pane-drift' }))?.text).toContain('Rotate: off')
  await ui.press({ key: 'pane-drift' })
  expect((await ui.find({ type: 'Button', key: 'pane-drift' }))?.text).toContain('every 10 min')
  await ui.press({ key: 'pane-sounds' })
  expect((await ui.find({ type: 'Button', key: 'pane-sounds' }))?.text).toContain('off')
  await ui.unmount()

  // The terminal draws the names without the pictures.
  const plain = await $.ui.mount({ ...PANE, surface: 'terminal' })
  expect(await plain.find({ type: 'Svg' })).toBeUndefined()
  expect((await plain.find({ type: 'Button', key: 'pane-surprise' }))?.text).toContain('Surprise')
  await plain.unmount()
})

test('the right-click menu changes theme and opens the guide and the souvenir', async ($, on) => {
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'look' } }))
  on('audio.play', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  const menu = await $.ui.mount({
    plugin: 'themes-for-claude',
    component: 'ContextMenu',
    requestId: 'menu',
    surface: 'desktop',
    props: { selection: { text: 'hello' } },
  } as never)
  expect(await menu.find({ type: 'Button', key: 'on-air' })).toBeUndefined()
  expect(await menu.find({ type: 'Button', key: 'menu-band' })).toBeUndefined()
  expect(JSON.stringify(await menu.find({ type: 'Button', key: 'menu-next' }))).toContain('1980s')
  expect(await menu.find({ type: 'Button', key: 'menu-guide' })).toBeDefined()
  expect(await menu.find({ type: 'Button', key: 'menu-souvenir' })).toBeDefined()
  await menu.unmount()
})

test('the souvenir is a card from the station, and saves as an SVG', async ($, on) => {
  const written: string[] = []
  const opened: string[] = []
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'look' } }))
  on('audio.play', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.open', (_, e) => {
    opened.push(JSON.stringify(e))

    return { value: { isPlaced: true } }
  })
  on('fs.write', (_, e) => {
    written.push(JSON.stringify(e))

    return { value: undefined }
  })

  // /tune souvenir opens the pane.
  const said = await $.command.run(era('souvenir'))
  expect(JSON.stringify(said)).toContain('Souvenir')
  expect(opened.some(each => each.includes('walnut-souvenir'))).toBe(true)

  const pane = await $.ui.mount({ ...PANE, requestId: 'walnut-souvenir', props: { ...PANE.props, title: 'Souvenir' }, surface: 'desktop' })
  const card = String((await pane.find({ type: 'Svg' }))?.props.source ?? '')
  // The decades send a QSL card, printed with the station's name.
  expect(card).toContain('QSL')
  expect(card).toContain('1970s')
  expect(card.includes('&')).toBe(false)

  await pane.press({ key: 'souvenir-save' })
  expect(written.some(each => each.includes('walnut-souvenirs/e1970-') && each.includes('.svg'))).toBe(true)
  await pane.unmount()
})

test('the program guide shows each station on the band, the one on air lit', async ($, on) => {
  on('theme.set', () => ({ value: { isDrawn: true, requestId: 'look' } }))
  on('audio.play', () => ({ value: undefined }))
  on('clock.now', () => ({ value: 1_000_000 }))
  on('clock.after', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  // Every decade has a card, and the station playing carries the ON AIR lamp.
  for (const id of ['e1920', 'e1950', 'e2000']) {
    expect(await ui.find({ type: 'Box', key: `card-${id}` })).toBeDefined()
  }
  expect(JSON.stringify(await ui.find({ type: 'Box', key: 'card-e1970' }))).toContain('ON AIR')
  expect(JSON.stringify(await ui.find({ type: 'Box', key: 'card-e1920' }))).not.toContain('ON AIR')
  await ui.unmount()
})
